import type { BlockType } from "./block.types";
export const blockRegistry: readonly {
    type: BlockType;
    variant: string;
    label: string;
}[] = [{ type: "text", variant: "heading", label: "Heading" }, { type: "text", variant: "paragraph", label: "Paragraph" }, { type: "text", variant: "heading_paragraph", label: "Heading + Paragraph" }, { type: "image", variant: "banner", label: "Image" }, { type: "list", variant: "numbered", label: "Numbered List" }, { type: "list", variant: "bulleted", label: "Bulleted List" }, { type: "interactive", variant: "flashcard", label: "Flashcards" }, { type: "interactive", variant: "accordion", label: "Accordion" }, { type: "interactive", variant: "timeline", label: "Timeline" }, { type: "knowledge_check", variant: "mcq_single", label: "Quiz" }];
export type BlockChoice = typeof blockRegistry[number];
