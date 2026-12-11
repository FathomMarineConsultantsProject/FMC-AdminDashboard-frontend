import type {

    AvailableCourseRecord,

    EModuleCatalogueItem

} from "./eModuleCatalogue.types";

// =====================================================
// ROLE TYPE
// =====================================================

type Role = string | number | null;

// =====================================================
// NORMALIZE ROLE
// =====================================================

function normalizeRole(
    role: Role
): string {

    return String(role ?? "")

        .trim()

        .toLowerCase()

        .replace(/[\s-]+/g, "_");
}

// =====================================================
// CHECK SUPERADMIN
// =====================================================

export function isSuperadmin(
    role: Role
): boolean {

    return [

        "1",

        "super_admin",

        "superadmin"

    ].includes(
        normalizeRole(role)
    );
}

// =====================================================
// CHECK AUTHORING PERMISSION
// =====================================================

export function isAuthor(
    role: Role
): boolean {

    return (

        isSuperadmin(role) ||

        [
            "2",
            "admin"
        ].includes(
            normalizeRole(role)
        )
    );
}

// =====================================================
// GET EXISTING STORED ROLE
// =====================================================

export function getStoredScormRole():
    string | null {

    if (typeof window === "undefined") {

        return null;
    }

    try {

        return (

            localStorage.getItem("role") ??

            localStorage.getItem("role_id")
        );

    } catch {

        return null;
    }
}

// =====================================================
// CHECK COURSE AUTHORING SCOPE
// =====================================================

export function canAuthorCourse(

    role: Role,

    item: AvailableCourseRecord

): boolean {

    if (
        !isAuthor(role) ||
        item.can_edit === false
    ) {

        return false;
    }

    // Superadmin can manage all visible courses.

    if (isSuperadmin(role)) {

        return true;
    }

    // Admin cannot modify global courses.

    if (
        item.company_id === null ||
        item.course_scope === "global"
    ) {

        return false;
    }

    // Use explicit backend permission when provided.

    if (item.can_edit === true) {

        return true;
    }

    // Current catalogue only returns own-company
    // private courses to non-superadmin users.

    return (

        typeof item.company_id === "string" &&

        item.company_id.length > 0 &&

        item.can_start === true
    );
}

// =====================================================
// E-MODULE PERMISSIONS
// =====================================================

export function eModulePermissions(

    role: Role,

    item: EModuleCatalogueItem

) {

    const edit =
        canAuthorCourse(
            role,
            item
        );

    const notKnownInvalid =

        item.validity_known === false ||

        item.valid !== false;

    return {

        // Superadmin and Admin only.

        create:
            isAuthor(role),

        // Course ownership applies.

        edit,

        delete:
            edit,

        duplicate:
            edit,

        // Package generation is author-only.
        // Backend validates before generation.

        download:

            edit &&

            item.can_download === true &&

            notKnownInvalid,

        // Learning access is independent
        // of authoring permission.

        start:

            item.can_start === true &&

            notKnownInvalid
    };
}