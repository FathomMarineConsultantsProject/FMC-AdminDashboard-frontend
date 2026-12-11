import { useRef, useState } from "react";
import { scormPackageApi } from "./scormPackageApi";
import { errorText } from "../builder/shared/components/ErrorMessage";
export default function DownloadEModule({ courseId, disabled = false }: {
    courseId: string;
    disabled?: boolean;
}) { const [busy, setBusy] = useState(false), [error, setError] = useState(""); const lock = useRef(false); async function download() { if (lock.current || disabled)
    return; lock.current = true; setBusy(true); setError(""); try {
    const r = await scormPackageApi.generate(courseId);
    const url = new URL(r.download_url);
    if (url.protocol !== "https:")
        throw new Error("Invalid package URL.");
    const a = document.createElement("a");
    a.href = url.href;
    a.rel = "noopener noreferrer";
    a.download = r.package_filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
}
catch (e) {
    setError(errorText(e));
}
finally {
    lock.current = false;
    setBusy(false);
} } return <span><button disabled={disabled || busy} className="rounded border px-3 py-2" onClick={() => void download()}>{busy ? "Generating…" : "Download"}</button>{error && <small role="alert" className="block text-red-700">{error}</small>}</span>; }
