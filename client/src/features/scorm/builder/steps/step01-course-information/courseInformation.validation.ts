import type { CourseFields } from "./courseInformation.types";

export function validateCourseInformation(c: CourseFields) {

    // COURSE TITLE

    if (!c.title.trim()) {
        throw new Error("Enter a course title.");
    }

    if (c.title.trim().length > 255) {
        throw new Error(
            "Course title cannot exceed 255 characters."
        );
    }

    // DEPARTMENT

    if (!c.category?.trim()) {
        throw new Error("Select a department.");
    }

    if (c.category.trim().length > 150) {
        throw new Error(
            "Department cannot exceed 150 characters."
        );
    }

    // TARGET RANKS

    if (
        !Array.isArray(c.target_audience) ||
        !c.target_audience.every(
            rank => typeof rank === "string"
        )
    ) {
        throw new Error("Invalid target ranks.");
    }

    // TARGET SHIP TYPES

    if (
        !Array.isArray(c.ship_types) ||
        !c.ship_types.every(
            ship => typeof ship === "string"
        )
    ) {
        throw new Error("Invalid target ship types.");
    }
}