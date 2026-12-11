import type { AxiosInstance, AxiosResponse } from "axios";
import { resolveScormBasePath, ScormApiResponseError } from "../../../services/scormRuntimeApi";

export type AssetType = "image" | "video" | "audio" | "document" | "font";
export type AssetStatus = "pending" | "processing" | "ready" | "rejected" | "archived";
export interface AssetMetadata { display_name?: string; description?: string | null; alt_text?: string | null; tags?: string[]; }
export interface AssetRecord {
    asset_id: string; company_id: string | null; uploaded_by: number;
    original_filename: string; asset_type: AssetType; mime_type: string;
    file_size_bytes: number | string; checksum: string | null; status: AssetStatus;
    metadata: Record<string, unknown> & { authoring?: AssetMetadata };
    created_at: string; updated_at: string; archived_at?: string | null;
    rejection_reason?: string | null; company_name?: string | null; uploaded_by_name?: string | null;
    block_reference_count?: number | string | null; cover_reference_count?: number | string | null;
}
export interface AssetDetail extends AssetRecord { view_url: string | null; expires_in: number | null; }
export interface AssetListQuery { search?: string; asset_type?: AssetType; company_id?: string; status?: AssetStatus | "all"; page?: number; limit?: number; }
export interface AssetListResponse { success: true; message: string; count: number; total: number; page: number; limit: number; total_pages: number; data: AssetRecord[]; }
export interface FileUploadFields { original_filename: string; mime_type: string; file_size_bytes: number; checksum_sha256: string; }
export interface CreateAssetUploadPayload extends FileUploadFields { asset_type: AssetType; company_id?: string | null; }
export interface UploadInstructions { upload_url: string; upload_method: "PUT"; expires_in: number; upload_headers: Record<string, string>; }
export interface AssetUploadResponse extends UploadInstructions { asset: AssetRecord; }
export interface AssetReplacementResponse extends AssetUploadResponse { operation: "replace_file"; replacement_token: string; confirmation_expires_at: string; }
export interface AssetMetadataResponse { operation: "update_metadata"; asset: AssetRecord; }
export interface AssetCancelResponse { operation: "cancel_replacement"; asset: AssetRecord; }
export type AssetUpdatePayload = ({ operation: "update_metadata" } & AssetMetadata) | ({ operation: "replace_file" } & FileUploadFields) | { operation: "cancel_replacement"; replacement_token: string };
export type AssetUpdateResponse = AssetReplacementResponse | AssetMetadataResponse | AssetCancelResponse;
type Envelope<T> = { success: boolean; message: string; data?: T };
function check<T>(response: AxiosResponse<T>): T {
    const body = response.data as unknown as Record<string, unknown> | null;
    if (response.status < 200 || response.status >= 300 || !body || body.success !== true) {
        throw new ScormApiResponseError(response, typeof body?.message === "string" ? body.message : "Invalid SCORM asset response.");
    }
    return response.data;
}
function unwrap<T>(response: AxiosResponse<Envelope<T>>): T {
    const data = check(response).data;
    if (data == null) throw new ScormApiResponseError(response, "SCORM asset response is missing data.");
    return data;
}
function id(value: string) {
    if (typeof value !== "string" || !value.trim() || value === "." || value === "..") throw new Error("Asset ID is required.");
    return encodeURIComponent(value);
}
function fileFields(value: FileUploadFields): FileUploadFields {
    return { original_filename: value.original_filename, mime_type: value.mime_type, file_size_bytes: value.file_size_bytes, checksum_sha256: value.checksum_sha256 };
}
const assetRules: Record<AssetType, { maxMiB: number; mime: readonly string[] }> = {
    image: { maxMiB: 20, mime: ["image/jpeg", "image/png", "image/webp", "image/gif"] },
    video: { maxMiB: 250, mime: ["video/mp4", "video/webm"] },
    audio: { maxMiB: 50, mime: ["audio/mpeg", "audio/mp4", "audio/wav", "audio/x-wav", "audio/ogg"] },
    document: { maxMiB: 30, mime: ["application/pdf"] },
    font: { maxMiB: 10, mime: ["font/woff", "font/woff2", "font/ttf", "font/otf"] }
};
/** Client-side checks are only for UX. The server validates and verifies the uploaded object. */
export function validateAssetFile(file: File, assetType: AssetType): void {
    const rules = assetRules[assetType];
    if (!rules) throw new Error("Unsupported asset type.");
    if (!file.name.trim() || file.name.length > 500 || /[\\/\x00-\x1f\x7f]/.test(file.name) || file.name === "." || file.name === "..") throw new Error("Invalid filename.");
    if (!rules.mime.includes(file.type.toLowerCase())) throw new Error("Unsupported MIME type for the selected asset type.");
    if (!Number.isSafeInteger(file.size) || file.size <= 0 || file.size > rules.maxMiB * 1024 * 1024) throw new Error(`File must be nonempty and at most ${rules.maxMiB} MiB.`);
}
/** Web Crypto requires HTTPS or localhost; digest is Base64, not hex. Reads entire file into memory. */
export async function prepareAssetFile(file: File, assetType: AssetType): Promise<CreateAssetUploadPayload> {
    validateAssetFile(file, assetType);
    if (!globalThis.crypto?.subtle) throw new Error("SHA-256 requires HTTPS or localhost.");
    const hash = await globalThis.crypto.subtle.digest("SHA-256", await file.arrayBuffer());
    return { original_filename: file.name, asset_type: assetType, mime_type: file.type.toLowerCase(), file_size_bytes: file.size, checksum_sha256: btoa(String.fromCharCode(...new Uint8Array(hash))) };
}
/** Direct S3 upload. Never use the authenticated LMS Axios instance for a signed URL. */
export async function uploadAssetBytes(file: File, instructions: UploadInstructions, signal?: AbortSignal): Promise<void> {
    const url = new URL(instructions.upload_url);
    if (url.protocol !== "https:" || url.username || url.password || instructions.upload_method !== "PUT") throw new Error("Invalid signed upload instructions.");
    const headers = new Headers();
    const required = new Set(["content-type", "content-length", "if-none-match", "x-amz-checksum-sha256"]);
    for (const [name, value] of Object.entries(instructions.upload_headers)) {
        const key = name.toLowerCase();
        if (!required.has(key)) throw new Error(`Unexpected upload header: ${name}`);
        required.delete(key);
        // Content-Length is a forbidden browser request header. The browser sets it from the File body.
        if (key === "content-length") {
            if (Number(value) !== file.size) throw new Error("File size differs from signed upload.");
            continue;
        }
        headers.set(name, value);
    }
    if (required.size || headers.get("content-type") !== file.type.toLowerCase() || headers.get("if-none-match") !== "*" || !headers.get("x-amz-checksum-sha256")) throw new Error("Invalid or incomplete signed upload headers.");
    const response = await fetch(url.toString(), { method: "PUT", body: file, headers, credentials: "omit", redirect: "error", signal });
    if (!response.ok) throw new Error(`S3 upload failed (HTTP ${response.status}). Check upload status before retrying.`);
}
export function createScormAssetApi(api: AxiosInstance, options: { basePath?: string } = {}) {
    const base = resolveScormBasePath(api, options.basePath);
    const url = (path: string) => `${base}${path}`;
    const resource = (assetId: string) => `/assets/${id(assetId)}`;
    const update = async <T extends AssetUpdateResponse>(assetId: string, payload: AssetUpdatePayload): Promise<T> => unwrap(await api.patch<Envelope<T>>(url(resource(assetId)), payload));
    return {
        // 17 — Three distinct PATCH operations; the asset ID never changes on replacement.
        updateAsset(assetId: string, payload: AssetUpdatePayload): Promise<AssetUpdateResponse> {
            switch (payload.operation) {
                case "replace_file": return update(assetId, { operation: "replace_file", ...fileFields(payload) });
                case "update_metadata": return update(assetId, { operation: "update_metadata", display_name: payload.display_name, description: payload.description, alt_text: payload.alt_text, tags: payload.tags });
                case "cancel_replacement": return update(assetId, { operation: "cancel_replacement", replacement_token: payload.replacement_token });
            }
        },
        updateAssetMetadata(assetId: string, payload: AssetMetadata): Promise<AssetMetadataResponse> {
            return update(assetId, { operation: "update_metadata", display_name: payload.display_name, description: payload.description, alt_text: payload.alt_text, tags: payload.tags });
        },
        replaceAssetFile(assetId: string, payload: FileUploadFields): Promise<AssetReplacementResponse> {
            return update(assetId, { operation: "replace_file", ...fileFields(payload) });
        },
        cancelReplacement(assetId: string, token: string): Promise<AssetCancelResponse> {
            return update(assetId, { operation: "cancel_replacement", replacement_token: token });
        },
        // 18 — Create pending record and get signed S3 instructions.
        async createUploadUrl(payload: CreateAssetUploadPayload): Promise<AssetUploadResponse> {
            return unwrap(await api.post<Envelope<AssetUploadResponse>>(url("/assets/upload-url"), { ...fileFields(payload), asset_type: payload.asset_type, company_id: payload.company_id }));
        },
        // 19 — Confirm only after PUT succeeds; replacement requires the token returned by API 17.
        async confirmUpload(assetId: string, replacementToken?: string): Promise<AssetRecord> {
            return unwrap(await api.post<Envelope<AssetRecord>>(url(`${resource(assetId)}/confirm`), replacementToken === undefined ? {} : { replacement_token: replacementToken }));
        },
        // 20 — Pagination is on the outer response envelope.
        async getAssets(query: AssetListQuery = {}, signal?: AbortSignal): Promise<AssetListResponse> {
            const response = await api.get<AssetListResponse>(url("/assets"), { params: query, signal });
            const page = check(response);
            if (!Array.isArray(page.data) || !Number.isInteger(page.total) || page.total < 0) throw new ScormApiResponseError(response, "Invalid asset pagination response.");
            return page;
        },
        // 21 — Fetch current signed view URL (expires; do not persist it).
        async getAssetById(assetId: string, signal?: AbortSignal): Promise<AssetDetail> {
            return unwrap(await api.get<Envelope<AssetDetail>>(url(resource(assetId)), { signal }));
        },
        // 22 — Archive unused asset only. This is not course deletion.
        async deleteAsset(assetId: string): Promise<AssetRecord> {
            return unwrap(await api.delete<Envelope<AssetRecord>>(url(resource(assetId))));
        }
    };
}
export type ScormAssetApi = ReturnType<typeof createScormAssetApi>;

import api from "../../../../../config/axios";
export const assetApi = createScormAssetApi(api);
export async function saveImage(file: File, companyId: string | null): Promise<string> {
 const request = await prepareAssetFile(file,"image");
 const upload = await assetApi.createUploadUrl({...request, company_id: companyId});
 await uploadAssetBytes(file,upload);
 const result = await assetApi.confirmUpload(upload.asset.asset_id);
 if(result.status !== "ready") throw new Error("Image is not ready.");
 return result.asset_id;
}
