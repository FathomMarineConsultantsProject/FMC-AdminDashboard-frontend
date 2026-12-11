import { useEffect, useState } from "react";
import { courseApi } from "../api/courseApi";
import { mapCourseToForm } from "../utils/mapCourseToForm";
import { useWizard } from "../../wizard/WizardContext";
import { errorText } from "../components/ErrorMessage";
export function useLoadCourse(id?: string) { const { load } = useWizard(); const [loading, setLoading] = useState(!!id); const [error, setError] = useState<string | null>(null); useEffect(() => { if (!id)
    return; const c = new AbortController(); setLoading(true); setError(null); courseApi.get(id, c.signal).then(d => { if (!c.signal.aborted)
    load(mapCourseToForm(d)); }).catch(e => { if (!c.signal.aborted)
    setError(errorText(e)); }).finally(() => { if (!c.signal.aborted)
    setLoading(false); }); return () => c.abort(); }, [id]); return { loading, error }; }
