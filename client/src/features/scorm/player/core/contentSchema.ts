import type { ScormAsset, ScormBlock, ScormCourse } from '../types/course.types';

export function asRecord(value: unknown): Record<string, unknown> {
    return value !== null && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};
}
export const asText = (value: unknown, fallback = ''): string => typeof value === 'string' ? value : fallback;
export const asArray = (value: unknown): unknown[] => Array.isArray(value) ? value : [];

export function resolveAsset(course: ScormCourse, id: unknown): (ScormAsset & { url: string }) | null {
    if (typeof id !== 'string') return null;
    const asset = course.assets.find(a => a.asset_id === id);
    const url = asset?.view_url ?? asset?.path;
    if (!asset || !url) return null;
    try {
        const base = typeof document === 'undefined' ? 'https://local.invalid/' : document.baseURI;
        if (!['http:', 'https:', 'file:', 'blob:'].includes(new URL(url, base).protocol)) return null;
    } catch { return null; }
    return { ...asset, url };
}
export function getAssetUrl(course: ScormCourse, id: string): string | null {
    return resolveAsset(course, id)?.url ?? null;
}
export function getLinkedAssets(block: ScormBlock, course: ScormCourse, assetType?: string) {
    return [...(block.assets ?? [])].sort((a,b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
        .flatMap(relation => {
            const asset = resolveAsset(course, relation.asset_id);
            return asset && (!assetType || asset.asset_type === assetType) ? [asset] : [];
        });
}
export const blockKey = (block: ScormBlock) => `${block.block_type}:${block.block_variant}`;
export const SUPPORTED_BLOCK_KEYS = new Set([
    'text:heading','text:paragraph','text:heading_paragraph','image:banner','image:hero','image:gallery',
    'list:numbered','list:bulleted','divider:continue','interactive:flashcard','interactive:accordion',
    'interactive:tabs','interactive:timeline','interactive:hotspot','knowledge_check:mcq_single',
    'knowledge_check:mcq_multiple','knowledge_check:true_false','media:video','media:audio','media:document'
]);
