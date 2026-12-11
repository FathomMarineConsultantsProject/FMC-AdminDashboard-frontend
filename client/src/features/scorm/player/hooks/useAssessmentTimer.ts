import { useEffect,useState } from 'react';
export function useAssessmentCountdown(deadlineAt: string | null) {
    const [now,setNow] = useState(() => Date.now());
    const deadline = deadlineAt ? Date.parse(deadlineAt) : NaN;
    useEffect(() => {
        if (!deadlineAt) return;
        const update = () => setNow(Date.now());
        update(); const interval = window.setInterval(update,1000);
        document.addEventListener('visibilitychange',update);
        return () => { window.clearInterval(interval); document.removeEventListener('visibilitychange',update); };
    },[deadlineAt]);
    const validDeadline = deadlineAt === null || Number.isFinite(deadline);
    const remainingSeconds = deadlineAt !== null && validDeadline ? Math.max(0,Math.ceil((deadline - Math.max(now,Date.now()))/1000)) : null;
    return { remainingSeconds, expired:validDeadline && remainingSeconds === 0,validDeadline };
}
export function formatAssessmentTime(seconds: number | null) {
    if (seconds === null || !Number.isFinite(seconds)) return '--:--';
    const n=Math.max(0,Math.floor(seconds));
    return [Math.floor(n/3600),Math.floor(n/60)%60,n%60].slice(n>=3600?0:1).map(v=>String(v).padStart(2,'0')).join(':');
}
export function useAssessmentTimer(deadline: string | null) {
    const result = useAssessmentCountdown(deadline);
    return {...result,remaining:result.remainingSeconds ?? 0,formatted:formatAssessmentTime(result.remainingSeconds)};
}
