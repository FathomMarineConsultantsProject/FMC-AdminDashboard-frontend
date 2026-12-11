import type { BlockChoice } from "./blockRegistry";
import { newKey, type BlockForm } from "../../shared/types/wizard.types";
export function makeOptions() { return ["a", "b", "c", "d"].map(id => ({ id, text: "" })); }
export function newBlock(choice: BlockChoice): BlockForm { let content: Record<string, unknown> = {}; switch (choice.type) {
    case "text":
        content = { heading: "", paragraph: "" };
        break;
    case "list":
        content = { items: [""] };
        break;
    case "interactive":
        content = choice.variant === "flashcard" ? { cards: [{ front: "", back: "" }] } : { items: [{ title: "", text: "", description: "" }] };
        break;
    case "knowledge_check":
        content = { question: "", options: makeOptions(), correct_answer: [] };
        break;
} return { key: newKey(), block_type: choice.type, block_variant: choice.variant, content, settings: {}, styles: {}, is_mandatory: false, assets: [], ...(choice.type === "image" ? { image: { assetId: null } } : {}) }; }
