import { useState } from "react";
import { searchCourse } from "../hooks/useContentSearch";
import type { ScormCourse, ScormLesson, ScormBlock } from "../types/course.types";
export default function ContentSearch({ course, canNavigate, canOpenBlock, onSelect, disabled }: {
    course: ScormCourse;
    canNavigate: (l: ScormLesson) => boolean;
    canOpenBlock: (l: ScormLesson, b: ScormBlock) => boolean;
    onSelect: (id: string, blockId: string | null) => void | Promise<unknown>;
    disabled: boolean;
}) { const [q, setQ] = useState(""); return <div className="space-y-2"><input className="w-full rounded border p-2" placeholder="Search lesson content" value={q} onChange={e => setQ(e.target.value)}/>{q.trim() && searchCourse(course, q, canNavigate, canOpenBlock).map((r, i) => <button key={i} disabled={disabled} className="block text-left" onClick={() => void onSelect(r.lessonId, r.blockId)}>{r.title}<small className="block">{r.preview}</small></button>)}</div>; }
