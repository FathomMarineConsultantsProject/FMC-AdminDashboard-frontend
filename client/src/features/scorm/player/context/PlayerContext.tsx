import {
    createContext,
    useContext,
    useMemo,
    useState,
    type Dispatch,
    type ReactNode,
    type SetStateAction
} from "react";

import type { RuntimeAdapter } from "../types/adapter.types";
import type { ScormCourse, UUID } from "../types/course.types";
import type {
    ScormAttempt,
    ScormProgress,
    ScormSession
} from "../types/runtime.types";

// Player lifecycle states shared by the hooks and screens.
export type PlayerStatus =
    | "cover"
    | "loading"
    | "learning"
    | "assessment"
    | "reconnecting"
    | "session_expired"
    | "completed"
    | "review"
    | "error";

export interface PlayerState {
    status: PlayerStatus;
    course: ScormCourse | null;
    attempt: ScormAttempt | null;
    session: ScormSession | null;
    progress: ScormProgress | null;
    currentLessonId: UUID | null;
    currentBlockId: UUID | null;
    saving: boolean;
    error: string | null;
}

export interface PlayerContextValue {
    runtime: RuntimeAdapter;
    state: PlayerState;
    setState: Dispatch<SetStateAction<PlayerState>>;
}

export interface PlayerProviderProps {
    runtime: RuntimeAdapter;
    children: ReactNode;
    initialCourse?: ScormCourse | null;
}

export function createInitialPlayerState(
    course: ScormCourse | null = null
): PlayerState {
    return {
        status: "cover",
        course,
        attempt: null,
        session: null,
        progress: null,
        currentLessonId: null,
        currentBlockId: null,
        saving: false,
        error: null
    };
}

const PlayerContext = createContext<PlayerContextValue | undefined>(
    undefined
);

export function PlayerProvider({
    runtime,
    children,
    initialCourse = null
}: PlayerProviderProps) {
    const [state, setState] = useState<PlayerState>(
        () => createInitialPlayerState(initialCourse)
    );

    const value = useMemo<PlayerContextValue>(
        () => ({ runtime, state, setState }),
        [runtime, state, setState]
    );

    return (
        <PlayerContext.Provider value={value}>
            {children}
        </PlayerContext.Provider>
    );
}

export function usePlayerContext(): PlayerContextValue {
    const context = useContext(PlayerContext);

    if (context === undefined) {
        throw new Error(
            "usePlayerContext must be used inside a PlayerProvider."
        );
    }

    return context;
}

export default PlayerProvider;
