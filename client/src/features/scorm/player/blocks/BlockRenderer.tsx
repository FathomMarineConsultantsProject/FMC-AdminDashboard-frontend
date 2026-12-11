import { useState, useRef } from "react";
import type { BlockProps } from "../types/block.types";
import { asArray, asRecord, asText, getLinkedAssets, resolveAsset } from "./blockSupport";

function Flashcards({ cards, course }: {
    cards: unknown[];
    course: BlockProps["course"];
}) {
    const [flipped, setFlipped] = useState<number[]>([]);

    return (
        <div className="grid min-w-0 gap-4 sm:grid-cols-2">
            {cards.map((v, i) => {
                const c = asRecord(v), back = flipped.includes(i), asset = resolveAsset(course, back ? c.back_asset_id : c.front_asset_id);

                return (
                    <button
                        className={`group flex min-h-[220px] min-w-0 flex-col items-center justify-between gap-4 rounded-2xl border p-6 text-center shadow-sm transition-all duration-200 hover:shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-500/20 ${back ? "border-sky-200 bg-gradient-to-br from-sky-50 via-white to-blue-50" : "border-teal-200 bg-gradient-to-br from-emerald-50 via-white to-teal-50"}`}
                        key={i}
                        onClick={() => setFlipped(a => a.includes(i) ? a.filter(x => x !== i) : [...a, i])}
                    >
                        <small className="rounded-full border border-slate-200 bg-white/90 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-teal-800">
                            {back ? "Back" : "Front"}
                        </small>
                        {asset && <img src={asset.url} alt="" className="mx-auto max-h-40 max-w-full rounded-lg object-contain" />}
                        <p className="w-full whitespace-pre-wrap break-words text-base font-medium leading-7 text-slate-800">
                            {asText(back ? c.back : c.front)}
                        </p>
                        <small className="rounded-lg border border-teal-100 bg-white/80 px-3 py-2 text-xs font-medium text-teal-700 group-hover:bg-teal-50">
                            Click to flip
                        </small>
                    </button>
                );
            })}
        </div>
    );
}

function Quiz({ block, readOnly, disabled, onKnowledgeCheck }: BlockProps) {
    const [selected, setSelected] = useState<string[]>([]);
    const [feedback, setFeedback] = useState<{
        correct: boolean;
        feedback: string;
    } | null>(null);
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);
    const lock = useRef(false);
    const options = asArray(block.content.options).map(asRecord);

    return (
        <div className="min-w-0 space-y-5 rounded-2xl border border-teal-100 bg-gradient-to-br from-emerald-50/60 via-white to-sky-50/40 p-5 sm:p-7">
            <strong className="block whitespace-pre-wrap break-words text-lg font-semibold leading-relaxed text-slate-900 sm:text-xl">
                {asText(block.content.question)}
            </strong>

            {options.map(o => (
                <label
                    className={`flex min-w-0 items-start gap-3 rounded-xl border px-4 py-3.5 text-base leading-7 transition focus-within:ring-2 focus-within:ring-teal-500/20 ${selected.includes(asText(o.id)) ? "border-teal-400 bg-teal-50 text-teal-900" : "border-slate-200 bg-white text-slate-700 hover:border-teal-200"} ${readOnly || disabled || busy || !!feedback ? "cursor-default" : "cursor-pointer"}`}
                    key={asText(o.id)}
                >
                    <input
                        className="mt-1 h-5 w-5 shrink-0 accent-teal-600 focus-visible:ring-2 focus-visible:ring-teal-500 disabled:cursor-not-allowed"
                        type={block.block_variant === "mcq_multiple" ? "checkbox" : "radio"}
                        name={block.block_id}
                        disabled={readOnly || disabled || busy || !!feedback}
                        checked={selected.includes(asText(o.id))}
                        onChange={() => {
                            const id = asText(o.id);
                            setSelected(a => block.block_variant === "mcq_multiple" ? (a.includes(id) ? a.filter(x => x !== id) : [...a, id]) : [id]);
                        }}
                    />
                    <span className="min-w-0 flex-1 whitespace-pre-wrap break-words">{asText(o.text)}</span>
                </label>
            ))}

            {!readOnly && (
                <button
                    className="inline-flex min-h-12 items-center justify-center rounded-lg bg-gradient-to-r from-teal-600 to-teal-800 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:from-teal-700 hover:to-teal-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                    disabled={busy || disabled || !selected.length || !!feedback}
                    onClick={async () => {
                        if (lock.current) return;
                        lock.current = true;
                        setBusy(true);
                        setError("");
                        try {
                            setFeedback(await onKnowledgeCheck(selected));
                        } catch (e) {
                            setError((e as Error).message);
                        } finally {
                            lock.current = false;
                            setBusy(false);
                        }
                    }}
                >
                    Check answer
                </button>
            )}

            {feedback && (
                <p
                    role="status"
                    className={`whitespace-pre-wrap break-words rounded-xl border border-l-4 px-4 py-4 text-sm font-medium leading-7 ${feedback.correct
                            ? "border-emerald-200 border-l-emerald-500 bg-emerald-50 text-emerald-800"
                            : "border-red-200 border-l-red-500 bg-red-50 text-red-800"
                        }`}
                >
                    {feedback.correct ? "Correct" : "Incorrect"}.

                    {" "}

                    {Array.from(
                        new Set(
                            feedback.feedback
                                .split("·")
                                .map(text => text.trim())
                                .filter(Boolean)
                        )
                    ).join(" · ")}
                </p>
            )}
            {error && <p role="alert" className="break-words rounded-lg border border-red-200 bg-red-50 p-4 text-sm leading-relaxed text-red-800">{error}</p>}
        </div>
    );
}

export default function BlockRenderer(p: BlockProps) {
    const { block: b, course } = p, c = b.content;
    const assets = getLinkedAssets(b, course);

    switch (b.block_type) {
        case "text":
            return (
                <div className="min-w-0 space-y-4 whitespace-pre-wrap break-words">
                    {b.block_variant !== "paragraph" && (
                        <h3 className="border-l-4 border-teal-500 pl-4 text-xl font-semibold leading-snug tracking-tight text-slate-900 sm:text-2xl">
                            {asText(c.heading ?? c.text)}
                        </h3>
                    )}
                    {b.block_variant !== "heading" && (
                        <p className="text-base leading-8 text-slate-700 sm:text-[17px]">{asText(c.paragraph ?? c.text)}</p>
                    )}
                </div>
            );

        case "image":
            return (
                <div className="min-w-0 space-y-3 rounded-2xl border border-slate-100 bg-slate-50/50 p-3 sm:p-5">
                    {assets.filter(a => a.asset_type === "image").map(a => (
                        <img
                            className="mx-auto block h-auto max-h-[70vh] max-w-full rounded-xl object-contain"
                            key={a.asset_id}
                            src={a.url}
                            alt={a.authoring?.alt_text ?? "Lesson image"}
                        />
                    ))}
                    {asText(c.caption) && <p className="whitespace-pre-wrap break-words text-center text-sm leading-relaxed text-slate-500">{asText(c.caption)}</p>}
                </div>
            );

        case "list": {
            const Tag = b.block_variant === "numbered" ? "ol" : "ul";
            return (
                <Tag className={b.block_variant === "numbered" ? "list-decimal space-y-3 pl-7 text-base leading-8 text-slate-700 marker:font-semibold marker:text-teal-700" : "list-disc space-y-3 pl-7 text-base leading-8 text-slate-700 marker:text-teal-600"}>
                    {asArray(c.items).map((item, i) => (
                        <li key={i} className="whitespace-pre-wrap break-words pl-1">
                            {typeof item === "string" ? item : asText(asRecord(item).text)}
                        </li>
                    ))}
                </Tag>
            );
        }

        case "interactive":
            if (b.block_variant === "flashcard")
                return <Flashcards cards={asArray(c.cards)} course={course} />;

            return (
                <div className="min-w-0 space-y-4">
                    {asArray(c.items ?? c.hotspots).map((v, i) => {
                        const a = asRecord(v), title = asText(a.title ?? a.label ?? a.heading, `Item ${i + 1}`), body = asText(a.text ?? a.description ?? a.content ?? a.body);
                        return b.block_variant === "timeline" ? (
                            <div key={i} className="rounded-r-xl border border-slate-100 border-l-4 border-l-teal-500 bg-gradient-to-r from-emerald-50/70 to-white px-5 py-4">
                                <strong className="block break-words text-base font-semibold leading-7 text-teal-900">{i + 1}. {title}</strong>
                                <p className="mt-2 whitespace-pre-wrap break-words text-base leading-8 text-slate-700">{body}</p>
                            </div>
                        ) : (
                            <details key={i} className="group overflow-hidden rounded-xl border border-slate-200 bg-white open:border-teal-200 open:shadow-sm">
                                <summary className="cursor-pointer break-words bg-gradient-to-r from-emerald-50/80 to-sky-50/50 px-5 py-4 text-base font-semibold leading-relaxed text-slate-800 marker:text-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-500">
                                    {title}
                                </summary>
                                <p className="whitespace-pre-wrap break-words border-t border-teal-100 px-5 py-5 text-base leading-8 text-slate-700">{body}</p>
                            </details>
                        );
                    })}
                </div>
            );

        case "knowledge_check":
            return <Quiz {...p} />;

        case "divider":
            return (
                <button
                    disabled={p.readOnly || p.disabled || p.completed}
                    className="w-full rounded-xl border border-teal-200 bg-gradient-to-r from-emerald-50 to-sky-50 px-5 py-3 text-sm font-semibold text-teal-800 transition hover:border-teal-400 hover:bg-teal-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 disabled:cursor-not-allowed disabled:opacity-50"
                    onClick={() => void p.onComplete().catch(() => undefined)}
                >
                    Continue
                </button>
            );

        case "media":
            return (
                <div className="min-w-0 space-y-4">
                    {assets.map(a => a.asset_type === "video" ? (
                        <video key={a.asset_id} controls src={a.url} className="mx-auto block max-h-[70vh] w-full rounded-xl bg-slate-900 object-contain" />
                    ) : a.asset_type === "audio" ? (
                        <audio key={a.asset_id} controls src={a.url} className="block w-full max-w-full" />
                    ) : (
                        <a key={a.asset_id} href={a.url} target="_blank" rel="noreferrer" className="block break-all rounded-lg border border-teal-100 bg-teal-50/50 px-4 py-3 text-sm font-medium text-teal-800 underline decoration-teal-300 underline-offset-4 hover:bg-teal-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500">
                            {a.original_filename}
                        </a>
                    ))}
                </div>
            );

        default:
            return <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">Unsupported legacy block.</p>;
    }
}
