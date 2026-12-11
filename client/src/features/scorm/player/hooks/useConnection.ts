import {
    useCallback,
    useEffect,
    useRef,
    useState
} from "react";

import type {
    RuntimeAdapter
} from "../types/adapter.types";

import {
    normalizeRuntimeError,
    type NormalizedRuntimeError
} from "../core/runtimeErrors";


export type ConnectionState =
    | "connected"
    | "reconnecting"
    | "offline"
    | "expired"
    | "error"
    | "preview"
    | "review"
    | "standalone";


interface ConnectionOptions {

    runtime: RuntimeAdapter;

    enabled: boolean;

    onReconnect: () => Promise<void>;

    onError?: (error: unknown) => void;
}


// =====================================================
// DETERMINE CONNECTION STATUS
// =====================================================

function getBaseStatus(
    runtime: RuntimeAdapter
): ConnectionState {

    if (runtime.readOnly) {

        return "review";
    }

    if (runtime.mode === "preview") {

        return "preview";
    }

    if (
        runtime.mode === "scorm12" ||
        runtime.mode === "standalone"
    ) {

        return "standalone";
    }

    return "connected";
}


// =====================================================
// CONNECTION HOOK
// =====================================================

export function useConnection({

    runtime,

    enabled,

    onReconnect,

    onError

}: ConnectionOptions) {

    const [status, setStatus] =
        useState<ConnectionState>(
            () => getBaseStatus(runtime)
        );

    const [error, setError] =
        useState<NormalizedRuntimeError | null>(
            null
        );

    const pending = useRef(false);


    // =============================================
    // REPORT CONNECTION OR RUNTIME ERROR
    // =============================================

    const reportError = useCallback(
        (err: unknown) => {

            const value =
                normalizeRuntimeError(err);

            setError(value);

            setStatus(

                value.type === "session_expired"

                    ? "expired"

                    : value.type === "network"

                        ? "offline"

                        : "error"
            );

            onError?.(err);

        },
        [onError]
    );


    // =============================================
    // RECONNECT RUNTIME
    // =============================================

    const reconnect = useCallback(
        async () => {

            if (pending.current) {

                return;
            }

            pending.current = true;

            setStatus("reconnecting");

            setError(null);

            try {

                await onReconnect();

                setStatus(
                    getBaseStatus(runtime)
                );

            } catch (err) {

                reportError(err);

                throw err;

            } finally {

                pending.current = false;
            }

        },
        [
            onReconnect,
            runtime,
            reportError
        ]
    );


    // =============================================
    // MONITOR NETWORK FOR ONLINE TRAINING ONLY
    // =============================================

    useEffect(() => {

        if (
            !enabled ||
            runtime.mode !== "online" ||
            runtime.readOnly
        ) {

            return;
        }

        function offline() {

            const err = new Error(
                "Connection lost"
            );

            reportError(err);
        }

        if (!navigator.onLine) {

            offline();
        }

        window.addEventListener(
            "offline",
            offline
        );

        return () => {

            window.removeEventListener(
                "offline",
                offline
            );
        };

    }, [
        enabled,
        runtime,
        reportError
    ]);


    // =============================================
    // CONFIRM RUNTIME CONNECTION
    // =============================================

    const confirmConnected = useCallback(
        () => {

            setError(null);

            setStatus(
                getBaseStatus(runtime)
            );

        },
        [runtime]
    );


    // =============================================
    // RETURN CONNECTION STATE
    // =============================================

    return {

        status,

        error,

        reconnect,

        reportError,

        confirmConnected,

        connectionUnavailable:

            status === "offline" ||

            status === "expired" ||

            status === "error" ||

            status === "reconnecting"
    };
}