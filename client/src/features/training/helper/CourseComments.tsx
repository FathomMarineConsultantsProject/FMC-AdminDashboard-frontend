import { useState } from 'react';
import { getEngagementError } from './CourseRating';

// ============================================================
// TYPES
// ============================================================

export interface CourseCommentRecord {
    comment_id: string;
    course_id: string;
    user_id: number;
    company_id?: string | null;
    parent_comment_id: string | null;
    comment_text: string;
    full_name: string;
    created_at: string;
    updated_at: string;
    reply_count?: number;
    can_edit: boolean;
    can_delete: boolean;
}

export interface CreateCommentPayload {
    comment_text: string;
    parent_comment_id?: string;
}

interface CourseCommentsProps {
    comments: CourseCommentRecord[];

    repliesByComment: Record<string, CourseCommentRecord[]>;

    isLoading?: boolean;

    onCreate: (payload: CreateCommentPayload) => Promise<void>;

    onLoadReplies: (commentId: string) => Promise<void>;

    onUpdate: (
        commentId: string,
        commentText: string
    ) => Promise<void>;

    onDelete: (commentId: string) => Promise<void>;
}


// ============================================================
// HELPER FUNCTIONS
// ============================================================

function getInitials(name: string) {

    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(word => word.charAt(0).toUpperCase())
        .join('') || 'U';
}


function formatDate(value: string) {

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return '';

    return date.toLocaleString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}


// ============================================================
// COURSE COMMENTS COMPONENT
// ============================================================

const CourseComments = ({
    comments,
    repliesByComment,
    isLoading = false,
    onCreate,
    onLoadReplies,
    onUpdate,
    onDelete
}: CourseCommentsProps) => {

    const [commentText, setCommentText] = useState('');

    const [replyTo, setReplyTo] =
        useState<string | null>(null);

    const [replyText, setReplyText] = useState('');

    const [editingId, setEditingId] =
        useState<string | null>(null);

    const [editText, setEditText] = useState('');

    const [expandedComments, setExpandedComments] =
        useState<string[]>([]);

    const [isSubmitting, setIsSubmitting] = useState(false);

    const [error, setError] = useState('');

    const [success, setSuccess] = useState('');


    // ========================================================
    // COMMON ACTION HANDLER
    // ========================================================

    const runAction = async (
        action: () => Promise<void>,
        successMessage = ''
    ) => {

        if (isSubmitting) return;

        setIsSubmitting(true);
        setError('');
        setSuccess('');

        try {

            await action();

            setSuccess(successMessage);

        } catch (error: unknown) {

            setError(
                getEngagementError(
                    error,
                    'Something went wrong. Please try again.'
                )
            );

        } finally {

            setIsSubmitting(false);
        }
    };


    // ========================================================
    // CREATE COMMENT
    // ========================================================

    const handleCreateComment = async () => {

        const text = commentText.trim();

        if (!text || text.length > 2000) return;

        await runAction(async () => {

            await onCreate({
                comment_text: text
            });

            setCommentText('');

        }, 'Comment added successfully.');
    };


    // ========================================================
    // CREATE REPLY
    // ========================================================

    const handleCreateReply = async (
        parentCommentId: string
    ) => {

        const text = replyText.trim();

        if (!text || text.length > 2000) return;

        await runAction(async () => {

            await onCreate({
                comment_text: text,
                parent_comment_id: parentCommentId
            });

            setReplyText('');
            setReplyTo(null);

            // Load updated replies

            await onLoadReplies(parentCommentId);

            setExpandedComments(previous =>
                previous.includes(parentCommentId)
                    ? previous
                    : [...previous, parentCommentId]
            );

        }, 'Reply added successfully.');
    };


    // ========================================================
    // VIEW / HIDE REPLIES
    // ========================================================

    const handleToggleReplies = async (
        commentId: string
    ) => {

        if (expandedComments.includes(commentId)) {

            setExpandedComments(previous =>
                previous.filter(id => id !== commentId)
            );

            return;
        }

        await runAction(async () => {

            await onLoadReplies(commentId);

            setExpandedComments(previous =>

                previous.includes(commentId)
                    ? previous
                    : [...previous, commentId]
            );
        });
    };


    // ========================================================
    // START EDITING
    // ========================================================

    const handleStartEdit = (
        comment: CourseCommentRecord
    ) => {

        setEditingId(comment.comment_id);
        setEditText(comment.comment_text);

        setReplyTo(null);
        setReplyText('');
        setError('');
    };


    // ========================================================
    // UPDATE COMMENT OR REPLY
    // ========================================================

    const handleUpdateComment = async (
        commentId: string
    ) => {

        const text = editText.trim();

        if (!text || text.length > 2000) return;

        await runAction(async () => {

            await onUpdate(commentId, text);

            setEditingId(null);
            setEditText('');

        }, 'Comment updated successfully.');
    };


    // ========================================================
    // DELETE COMMENT OR REPLY
    // ========================================================

    const handleDeleteComment = async (
        comment: CourseCommentRecord
    ) => {

        const message =
            comment.parent_comment_id === null
                ? 'Delete this comment and all its replies?'
                : 'Delete this reply?';

        if (!window.confirm(message)) return;

        await runAction(async () => {

            await onDelete(comment.comment_id);

            setExpandedComments(previous =>
                previous.filter(
                    id => id !== comment.comment_id
                )
            );

            if (editingId === comment.comment_id) {

                setEditingId(null);
                setEditText('');
            }

            if (replyTo === comment.comment_id) {

                setReplyTo(null);
                setReplyText('');
            }

        }, 'Comment deleted successfully.');
    };


    // ========================================================
    // RENDER INDIVIDUAL COMMENT / REPLY
    // ========================================================

    const renderComment = (
        comment: CourseCommentRecord,
        isReply = false
    ) => {

        const isEditing =
            editingId === comment.comment_id;

        const isExpanded =
            expandedComments.includes(comment.comment_id);

        const replies =
            repliesByComment[comment.comment_id] ?? [];

        return (

            <div
                key={comment.comment_id}
                className="flex items-start gap-3"
            >

                {/* USER AVATAR */}

                <div className={`
                    flex shrink-0 items-center justify-center
                    rounded-full bg-blue-100
                    font-semibold text-blue-700
                    ${isReply
                        ? 'h-8 w-8 text-xs'
                        : 'h-10 w-10 text-sm'}
                `}>

                    {getInitials(comment.full_name)}

                </div>


                <div className="min-w-0 flex-1 space-y-2">

                    {/* USER DETAILS */}

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">

                        <span className="text-sm font-semibold text-slate-900">
                            {comment.full_name}
                        </span>

                        <span className="text-xs text-slate-400">
                            {formatDate(comment.created_at)}
                        </span>

                        {comment.updated_at &&
                            comment.updated_at !== comment.created_at && (

                                <span className="text-xs text-slate-400">
                                    (edited)
                                </span>
                            )}

                    </div>


                    {/* COMMENT EDIT FORM */}

                    {isEditing ? (

                        <div className="space-y-2">

                            <textarea
                                value={editText}
                                onChange={event =>
                                    setEditText(event.target.value)
                                }
                                aria-label="Edit comment"
                                maxLength={2000}
                                rows={3}
                                className="w-full resize-y rounded-lg border border-slate-300 p-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />

                            <div className="flex items-center justify-between gap-2">

                                <span className="text-xs text-slate-400">
                                    {editText.length}/2000
                                </span>

                                <div className="flex gap-2">

                                    <button
                                        type="button"
                                        disabled={isSubmitting}
                                        onClick={() => {
                                            setEditingId(null);
                                            setEditText('');
                                        }}
                                        className="rounded-lg px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100"
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="button"
                                        disabled={
                                            !editText.trim() ||
                                            isSubmitting
                                        }
                                        onClick={() =>
                                            handleUpdateComment(
                                                comment.comment_id
                                            )
                                        }
                                        className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
                                    >
                                        Save
                                    </button>

                                </div>

                            </div>

                        </div>

                    ) : (

                        <p className="whitespace-pre-wrap break-words text-sm leading-6 text-slate-700">
                            {comment.comment_text}
                        </p>
                    )}


                    {/* COMMENT ACTIONS */}

                    {!isEditing && (

                        <div className="flex flex-wrap items-center gap-4">

                            {!isReply && (

                                <button
                                    type="button"
                                    disabled={isSubmitting}
                                    onClick={() => {

                                        setReplyTo(
                                            replyTo === comment.comment_id
                                                ? null
                                                : comment.comment_id
                                        );

                                        setReplyText('');
                                        setEditingId(null);
                                    }}
                                    className="text-xs font-semibold text-blue-700 hover:underline"
                                >
                                    Reply
                                </button>
                            )}

                            {comment.can_edit && (

                                <button
                                    type="button"
                                    disabled={isSubmitting}
                                    onClick={() =>
                                        handleStartEdit(comment)
                                    }
                                    className="text-xs font-medium text-slate-500 hover:text-blue-700"
                                >
                                    Edit
                                </button>
                            )}

                            {comment.can_delete && (

                                <button
                                    type="button"
                                    disabled={isSubmitting}
                                    onClick={() =>
                                        handleDeleteComment(comment)
                                    }
                                    className="text-xs font-medium text-red-500 hover:text-red-700"
                                >
                                    Delete
                                </button>
                            )}

                            {!isReply && (
                                (comment.reply_count ?? 0) > 0 ||
                                isExpanded
                            ) && (

                                <button
                                    type="button"
                                    disabled={isSubmitting}
                                    onClick={() =>
                                        handleToggleReplies(
                                            comment.comment_id
                                        )
                                    }
                                    className="text-xs font-semibold text-blue-700 hover:underline"
                                >
                                    {isExpanded
                                        ? 'Hide replies'
                                        : `View ${comment.reply_count ?? 0} replies`}
                                </button>
                            )}

                        </div>
                    )}


                    {/* REPLY FORM */}

                    {!isReply &&
                        replyTo === comment.comment_id && (

                        <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3">

                            <textarea
                                value={replyText}
                                onChange={event =>
                                    setReplyText(event.target.value)
                                }
                                aria-label="Write a reply"
                                placeholder="Write a reply..."
                                maxLength={2000}
                                rows={2}
                                className="w-full resize-y rounded-lg border border-slate-300 bg-white p-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />

                            <div className="flex items-center justify-between">

                                <span className="text-xs text-slate-400">
                                    {replyText.length}/2000
                                </span>

                                <div className="flex gap-2">

                                    <button
                                        type="button"
                                        disabled={isSubmitting}
                                        onClick={() => {
                                            setReplyTo(null);
                                            setReplyText('');
                                        }}
                                        className="rounded-lg px-3 py-2 text-xs font-medium text-slate-600"
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="button"
                                        disabled={
                                            !replyText.trim() ||
                                            isSubmitting
                                        }
                                        onClick={() =>
                                            handleCreateReply(
                                                comment.comment_id
                                            )
                                        }
                                        className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
                                    >
                                        Reply
                                    </button>

                                </div>

                            </div>

                        </div>
                    )}


                    {/* DISPLAY REPLIES */}

                    {!isReply && isExpanded && (

                        <div className="mt-4 space-y-5 border-l-2 border-slate-200 pl-4">

                            {replies.length === 0 ? (

                                <p className="py-2 text-xs text-slate-400">
                                    No replies yet.
                                </p>

                            ) : (

                                replies.map(reply =>
                                    renderComment(reply, true)
                                )
                            )}

                        </div>
                    )}

                </div>

            </div>
        );
    };


    // ========================================================
    // COMPONENT UI
    // ========================================================

    return (

        <section className="w-full space-y-5">

            {/* SECTION HEADER */}

            <div>

                <h2 className="text-base font-bold text-slate-900">
                    Comments ({comments.length})
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                    Ask questions and share your thoughts with other learners.
                </p>

            </div>


            {/* NEW COMMENT FORM */}

            <div className="rounded-xl border border-blue-100 bg-[#f7f9ff] p-4">

                <textarea
                    value={commentText}
                    onChange={event =>
                        setCommentText(event.target.value)
                    }
                    aria-label="Add a comment"
                    placeholder="Add a comment..."
                    maxLength={2000}
                    rows={3}
                    className="w-full resize-y rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

                <div className="mt-3 flex items-center justify-between">

                    <span className="text-xs text-slate-400">
                        {commentText.length}/2000
                    </span>

                    <button
                        type="button"
                        onClick={handleCreateComment}
                        disabled={
                            !commentText.trim() ||
                            isSubmitting ||
                            isLoading
                        }
                        className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Comment
                    </button>

                </div>

            </div>


            {/* ERROR MESSAGE */}

            {error && (
                <p
                    role="alert"
                    className="rounded-lg border border-red-100 bg-red-50 p-3 text-sm text-red-700"
                >
                    {error}
                </p>
            )}


            {/* SUCCESS MESSAGE */}

            {success && (
                <p
                    role="status"
                    className="rounded-lg border border-emerald-100 bg-emerald-50 p-3 text-sm text-emerald-700"
                >
                    {success}
                </p>
            )}


            {/* LOADING STATE */}

            {isLoading ? (

                <div className="flex items-center justify-center py-10">

                    <div className="h-7 w-7 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600" />

                    <span className="ml-3 text-sm text-slate-500">
                        Loading comments...
                    </span>

                </div>

            ) : comments.length === 0 ? (

                /* EMPTY STATE */

                <div className="rounded-xl border border-dashed border-slate-200 py-10 text-center">

                    <div className="mb-3 text-3xl">
                        💬
                    </div>

                    <h3 className="text-sm font-semibold text-slate-700">
                        No comments yet
                    </h3>

                    <p className="mt-1 text-sm text-slate-400">
                        Be the first to start a conversation.
                    </p>

                </div>

            ) : (

                /* COMMENTS LIST */

                <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">

                    {comments.map(comment => (

                        <div
                            key={comment.comment_id}
                            className="p-4 md:p-5"
                        >
                            {renderComment(comment)}
                        </div>
                    ))}

                </div>
            )}

        </section>
    );
};

export default CourseComments;