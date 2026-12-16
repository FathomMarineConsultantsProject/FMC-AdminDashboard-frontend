import { useMemo } from 'react';
import DOMPurify from 'dompurify';

interface CourseDescriptionProps {
    description?: string | null;
}


// ============================================================
// DECODE HTML
// ============================================================

const decodeHTML = (html: string): string => {

    // If the description already contains HTML markup,
    // preserve it without decoding its internal entities.

    if (/<\/?[a-z][^>]*>/i.test(html)) {
        return html;
    }

    const txt = document.createElement('textarea');

    txt.innerHTML = html;

    return txt.value;
};


// ============================================================
// ALLOWED INLINE CSS PROPERTIES
// ============================================================

const allowedStyles = [

    'color',
    'background-color',

    'font-size',
    'font-weight',
    'font-style',
    'font-family',

    'text-align',
    'text-decoration',
    'text-transform',
    'text-indent',

    'line-height',
    'letter-spacing',
    'white-space',

    'margin-left',
    'margin-right',
    'margin-top',
    'margin-bottom',

    'padding-left',
    'padding-right',
    'padding-top',
    'padding-bottom',

    'vertical-align'
];


// ============================================================
// SANITIZE HTML WHILE PRESERVING FORMATTING
// ============================================================

const sanitizeDescription = (html: string): string => {

    const decodedHTML = decodeHTML(html);

    // Create a separate sanitizer instance so that
    // these rules do not affect other LMS components.

    const purifier = DOMPurify(window);


    // Preserve permitted inline formatting only.

    purifier.addHook(
        'uponSanitizeAttribute',
        (_node, data) => {

            if (data.attrName !== 'style') {
                return;
            }

            const original = document.createElement('span');

            original.style.cssText = data.attrValue;

            const safe = document.createElement('span');

            allowedStyles.forEach(property => {

                const value =
                    original.style.getPropertyValue(property);

                if (
                    value &&
                    !/url\s*\(|var\s*\(|attr\s*\(|expression\s*\(/i.test(value)
                ) {

                    safe.style.setProperty(property, value);
                }
            });

            data.attrValue = safe.style.cssText;

            if (!data.attrValue) {
                data.keepAttr = false;
            }
        }
    );


    return purifier.sanitize(decodedHTML, {

        ALLOWED_TAGS: [

            'p',
            'div',
            'span',
            'br',
            'hr',

            'strong',
            'b',
            'em',
            'i',
            'u',
            's',
            'del',
            'sub',
            'sup',

            'h1',
            'h2',
            'h3',
            'h4',
            'h5',
            'h6',

            'ul',
            'ol',
            'li',

            'blockquote',
            'pre',
            'code',

            'table',
            'thead',
            'tbody',
            'tfoot',
            'tr',
            'th',
            'td',

            'a'
        ],

        ALLOWED_ATTR: [

            'style',
            'href',
            'title',
            'colspan',
            'rowspan',
            'start',
            'dir'
        ],

        ALLOW_DATA_ATTR: false,

        FORBID_TAGS: [

            'script',
            'style',
            'iframe',
            'object',
            'embed',
            'form',
            'input',
            'svg',
            'math'
        ]
    });
};


// ============================================================
// COURSE DESCRIPTION COMPONENT
// ============================================================

const CourseDescription = ({
    description
}: CourseDescriptionProps) => {


    // Decode and sanitize only when description changes.

    const formattedDescription = useMemo(() => {

        if (!description?.trim()) {
            return '';
        }

        return sanitizeDescription(description);

    }, [description]);


    // ========================================================
    // EMPTY DESCRIPTION
    // ========================================================

    if (!formattedDescription.trim()) {

        return (

            <div className="
                rounded-xl
                border border-dashed border-slate-200
                py-10
                text-center
            ">

                <h3 className="
                    text-sm
                    font-semibold
                    text-slate-700
                ">
                    No course description available
                </h3>

                <p className="mt-1 text-sm text-slate-400">
                    A description has not been added
                    to this training.
                </p>

            </div>
        );
    }


    // ========================================================
    // DESCRIPTION UI
    // ========================================================

    return (

        <section className="w-full">

            <div className="
                rounded-lg
                border border-blue-100
                bg-[#f7f9ff]
                p-4
                md:p-5
            ">

                {/* DESCRIPTION HEADER */}

                <h2 className="
                    mb-3
                    flex
                    items-center
                    gap-2
                    text-base
                    font-bold
                    text-slate-900
                ">

                    <svg
                        className="h-5 w-5 shrink-0 text-blue-600"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        aria-hidden="true"
                    >
                        <circle cx="12" cy="12" r="10" />

                        <path d="M12 16v-4M12 8h.01" />
                    </svg>

                    <span>Course Description</span>

                </h2>


                {/* FORMATTED HTML DESCRIPTION */}

                <div
                    className="
                        w-full
                        overflow-x-auto
                        break-words
                        whitespace-normal
                        text-sm
                        leading-6
                        text-slate-700

                        [&_p]:mb-3

                        [&_ul]:list-disc
                        [&_ul]:pl-6
                        [&_ul]:mb-3

                        [&_ol]:list-decimal
                        [&_ol]:pl-6
                        [&_ol]:mb-3

                        [&_li]:mb-1

                        [&_strong]:font-bold
                        [&_b]:font-bold

                        [&_em]:italic
                        [&_i]:italic

                        [&_u]:underline
                        [&_s]:line-through
                        [&_del]:line-through

                        [&_h1]:text-2xl
                        [&_h1]:font-bold
                        [&_h1]:mb-3

                        [&_h2]:text-xl
                        [&_h2]:font-bold
                        [&_h2]:mb-3

                        [&_h3]:text-lg
                        [&_h3]:font-semibold
                        [&_h3]:mb-2

                        [&_h4]:text-base
                        [&_h4]:font-semibold

                        [&_h5]:font-semibold
                        [&_h6]:font-semibold

                        [&_blockquote]:border-l-4
                        [&_blockquote]:border-blue-200
                        [&_blockquote]:pl-4

                        [&_pre]:overflow-x-auto
                        [&_pre]:rounded-lg
                        [&_pre]:bg-slate-100
                        [&_pre]:p-3

                        [&_table]:w-full
                        [&_table]:border-collapse
                        [&_table]:mb-4

                        [&_th]:border
                        [&_th]:border-slate-300
                        [&_th]:bg-slate-100
                        [&_th]:p-2

                        [&_td]:border
                        [&_td]:border-slate-300
                        [&_td]:p-2

                        [&_a]:text-blue-700
                        [&_a]:underline

                        [&_hr]:my-4
                        [&_hr]:border-slate-300
                    "

                    dangerouslySetInnerHTML={{
                        __html: formattedDescription
                    }}
                />

            </div>

        </section>
    );
};

export default CourseDescription;