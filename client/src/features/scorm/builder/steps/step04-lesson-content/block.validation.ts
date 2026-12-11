import type { BlockForm } from "./block.types";
import { blockRegistry } from "./blockRegistry";
import type { QuestionOption } from "../../shared/api/builderApi.types";
export function validOptions(options: unknown, answer: unknown) { if (!Array.isArray(options) || options.length !== 4 || options.some(o => !o || typeof o.id !== "string" || typeof o.text !== "string" || !o.text.trim()) || new Set(options.map(o => o.id)).size !== 4 || new Set(options.map(o => o.text.trim().toLowerCase())).size !== 4 || !Array.isArray(answer) || answer.length !== 1 || !options.some((o: QuestionOption) => o.id === answer[0]))
    throw new Error("Provide four distinct options and exactly one correct answer."); }
const text = (v: unknown) => typeof v === "string" && !!v.trim();
export function validateBlock(b: BlockForm) { const c = b.content; if (!blockRegistry.some(x => x.type === b.block_type && x.variant === b.block_variant)) {
    if (b.id)
        return;
    throw new Error("Unsupported new content type.");
} switch (b.block_type) {
    case "text":
        if (b.block_variant !== "paragraph" && !text(c.heading) && !text(c.text))
            throw new Error("Enter heading.");
        if (b.block_variant !== "heading" && !text(c.paragraph) && !text(c.text))
            throw new Error("Enter paragraph.");
        break;
    case "image":
        if (!b.image?.file && !b.image?.assetId)
            throw new Error("Select an image or remove the empty block.");
        break;
    case "list":
        if (!Array.isArray(c.items) || !c.items.length || c.items.some(x => !text(x)))
            throw new Error("Enter every list item.");
        break;
    case "interactive": {
        const items = b.block_variant === "flashcard" ? c.cards : c.items;
        if (!Array.isArray(items) || !items.length || items.some(x => !x || (b.block_variant === "flashcard" ? !(text(x.front) || x.front_asset_id) || !(text(x.back) || x.back_asset_id) : !text(x.title) || !(text(x.description) || text(x.text) || text(x.content)))))
            throw new Error("Complete every interactive entry.");
        break;
    }
    case "knowledge_check":
        if (!text(c.question))
            throw new Error("Enter quiz question.");
        validOptions(c.options, c.correct_answer);
        break;
} }
