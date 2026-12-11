import type { AxiosInstance } from "axios";
import { useNavigate } from "react-router-dom";

import type {
    ScormCourse
} from "../player/types/course.types";

import SimplifiedScormPlayer
    from "./SimplifiedScormPlayer";


// =====================================================
// COMPONENT PROPS
// =====================================================

export interface OnlineScormPlayerProps {
    api: AxiosInstance;
    assignmentId: string;
    initialCourse?: ScormCourse | null;
    onExit: () => void | Promise<void>;
}


// =====================================================
// ONLINE SCORM PLAYER
// =====================================================

export default function OnlineScormPlayer({
    api,
    assignmentId,
    onExit
}: OnlineScormPlayerProps) {

    const navigate = useNavigate();

    return (
        <SimplifiedScormPlayer
            key={assignmentId}
            api={api}
            assignmentId={assignmentId}
            onExit={onExit}
            onComplete={() =>
                navigate(
                    "/training?tab=e-modules",
                    { replace: true }
                )
            }
        />
    );
}