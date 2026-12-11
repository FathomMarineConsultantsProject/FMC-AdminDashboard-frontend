import type { AxiosInstance } from "axios";

import SimplifiedScormPlayer
    from "./SimplifiedScormPlayer";


// =====================================================
// COMPONENT PROPS
// =====================================================

export interface ScormReviewPlayerProps {

    api: AxiosInstance;

    assignmentId: string;

    attemptId: string;

    onExit: () => void | Promise<void>;
}


// =====================================================
// READ-ONLY SCORM REVIEW PLAYER
// =====================================================

export default function ScormReviewPlayer({
    api,
    assignmentId,
    attemptId,
    onExit
}: ScormReviewPlayerProps) {

    return (

        <SimplifiedScormPlayer

            key={`${assignmentId}:${attemptId}`}

            api={api}

            assignmentId={assignmentId}

            reviewAttemptId={attemptId}

            onExit={onExit}

        />

    );
}