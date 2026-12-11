import { useEffect, useRef } from 'react';
import type { RuntimeAdapter } from '../types/adapter.types';
interface SessionHookProps { runtime: RuntimeAdapter; sessionId: string | null; enabled: boolean; intervalSeconds?: number; onError: (error: unknown) => void; onSuccess?: () => void }
export function usePlayerSession({ runtime, sessionId, enabled, intervalSeconds = 30, onError, onSuccess }: SessionHookProps) {
    const callbacks = useRef({ onError, onSuccess });
    useEffect(() => { callbacks.current = { onError, onSuccess }; }, [onError, onSuccess]);
    const inFlight = useRef(false);
    useEffect(() => {
        if (
            !enabled ||
            runtime.readOnly ||
            runtime.mode === "preview" ||
            runtime.mode === "standalone" ||
            (runtime.mode === "online" && !sessionId)
        ) {
            return;
        }
        let disposed = false, failed = false;
        async function tick() {
            if (disposed || failed || inFlight.current || runtime.readOnly || document.visibilityState !== 'visible') return;
            inFlight.current = true;
            try { await runtime.heartbeat(); if (!disposed) callbacks.current.onSuccess?.(); }
            catch (error) { if (!disposed) { failed = true; callbacks.current.onError(error); } }
            finally { inFlight.current = false; }
        }
        const interval = window.setInterval(() => void tick(), Math.max(1, intervalSeconds) * 1000);
        const visible = () => { if (document.visibilityState === 'visible') void tick(); };
        document.addEventListener('visibilitychange', visible);
        void tick();
        return () => { disposed = true; window.clearInterval(interval); document.removeEventListener('visibilitychange', visible); };
    }, [runtime, sessionId, enabled, intervalSeconds]);
}
