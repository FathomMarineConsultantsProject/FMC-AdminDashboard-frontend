import { useState } from 'react';

// ============================================================
// TYPES
// ============================================================

export interface CourseReviewRecord {
    review_id: string;
    course_id: string;
    user_id: number;
    company_id?: string | null;
    rating: number;
    review_text: string | null;
    full_name?: string;
    created_at?: string;
    updated_at?: string;
    can_edit?: boolean;
    can_delete?: boolean;
}

export interface CourseRatingSummary {
    course_id: string;
    average_rating: number | null;
    total_ratings: number;
    total_reviews: number;
    rating_distribution: Record<'1' | '2' | '3' | '4' | '5', number>;
}

export interface SaveCourseReviewPayload {
    rating: number;
    review_text: string | null;
}

interface CourseRatingProps {
    summary: CourseRatingSummary | null;
    myReview: CourseReviewRecord | null;
    canReview: boolean;
    isLoading?: boolean;
    onSave: (payload: SaveCourseReviewPayload) => Promise<void>;
    onDelete?: () => Promise<void>;
}


// ============================================================
// SHARED UI HELPERS
// ============================================================

export function getEngagementError(
    error: unknown,
    fallback: string
): string {

    const apiError = error as {
        response?: {
            data?: {
                message?: string;
            };
        };
        message?: string;
    } | null;

    return (
        apiError?.response?.data?.message ||
        apiError?.message ||
        fallback
    );
}


export function RatingStars({
    rating,
    onChange,
    disabled = false,
    large = false
}: {
    rating: number;
    onChange?: (rating: number) => void;
    disabled?: boolean;
    large?: boolean;
}) {

    return (
        <div
            className="flex items-center gap-1"
            aria-label={`${rating} out of 5 stars`}
        >
            {[1, 2, 3, 4, 5].map(star => {

                const filled = rating >= star;

                const className = `
                    ${large ? 'text-4xl' : 'text-xl'}
                    leading-none
                    ${filled ? 'text-amber-400' : 'text-slate-300'}
                `;

                return onChange ? (

                    <button
                        key={star}
                        type="button"
                        disabled={disabled}
                        aria-label={`Rate ${star} out of 5 stars`}
                        aria-pressed={rating === star}
                        onClick={() => onChange(star)}
                        className={`
                            ${className}
                            transition-transform
                            hover:scale-110
                            focus-visible:outline-blue-600
                            disabled:cursor-not-allowed
                            disabled:opacity-60
                        `}
                    >
                        {filled ? '★' : '☆'}
                    </button>

                ) : (

                    <span
                        key={star}
                        className={className}
                        aria-hidden="true"
                    >
                        {filled ? '★' : '☆'}
                    </span>
                );
            })}
        </div>
    );
}


// ============================================================
// COURSE RATING COMPONENT
// ============================================================

const CourseRating = ({
    summary,
    myReview,
    canReview,
    isLoading = false,
    onSave,
    onDelete
}: CourseRatingProps) => {

    const [draftRating, setDraftRating] =
        useState<number | null>(null);

    const [isSubmitting, setIsSubmitting] = useState(false);

    const [error, setError] = useState('');

    const [success, setSuccess] = useState('');

    const selectedRating =
        draftRating ?? myReview?.rating ?? 0;

    const averageRating = summary?.average_rating ?? null;

    const totalRatings = summary?.total_ratings ?? 0;

    const ratingLabels = [
        'Select your rating',
        'Poor',
        'Fair',
        'Good',
        'Very Good',
        'Excellent'
    ];


    // ========================================================
    // SUBMIT OR UPDATE RATING
    // ========================================================

    const handleSubmitRating = async () => {

        if (
            !canReview ||
            isSubmitting ||
            selectedRating < 1 ||
            selectedRating > 5
        ) {
            return;
        }

        setIsSubmitting(true);
        setError('');
        setSuccess('');

        try {

            await onSave({
                rating: selectedRating,

                // Preserve the user's existing written review
                review_text: myReview?.review_text ?? null
            });

            setDraftRating(null);

            setSuccess(
                myReview
                    ? 'Rating updated successfully.'
                    : 'Thank you for rating this training.'
            );

        } catch (error: unknown) {

            setError(
                getEngagementError(
                    error,
                    'Failed to save rating.'
                )
            );

        } finally {

            setIsSubmitting(false);
        }
    };


    // ========================================================
    // DELETE RATING AND REVIEW
    // ========================================================

    const handleDeleteRating = async () => {

        if (!onDelete || !myReview || isSubmitting) return;

        const confirmed = window.confirm(
            'Deleting your rating will also remove your written review. Continue?'
        );

        if (!confirmed) return;

        setIsSubmitting(true);
        setError('');
        setSuccess('');

        try {

            await onDelete();

            setDraftRating(null);

            setSuccess('Rating deleted successfully.');

        } catch (error: unknown) {

            setError(
                getEngagementError(
                    error,
                    'Failed to delete rating.'
                )
            );

        } finally {

            setIsSubmitting(false);
        }
    };


    // ========================================================
    // LOADING STATE
    // ========================================================

    if (isLoading) {

        return (
            <div className="flex items-center justify-center py-12">
                <div className="h-7 w-7 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600" />

                <span className="ml-3 text-sm text-slate-500">
                    Loading ratings...
                </span>
            </div>
        );
    }


    // ========================================================
    // COMPONENT UI
    // ========================================================

    return (

        <section className="w-full space-y-5 text-slate-900">

            {/* SECTION HEADER */}

            <div>
                <h2 className="text-base font-bold">
                    Course Rating
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                    See how other learners rated this training.
                </p>
            </div>


            {/* RATING SUMMARY */}

            <div className="rounded-xl border border-blue-100 bg-[#f7f9ff] p-5">

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-[160px_minmax(0,1fr)]">

                    {/* AVERAGE RATING */}

                    <div className="flex flex-col items-center justify-center">

                        <span className="text-5xl font-bold tracking-tight">
                            {averageRating === null
                                ? '—'
                                : averageRating.toFixed(1)}
                        </span>

                        <span className="mt-1 text-sm text-slate-500">
                            out of 5
                        </span>

                        <div className="mt-3">
                            <RatingStars
                                rating={Math.round(averageRating ?? 0)}
                            />
                        </div>

                        <span className="mt-2 text-sm text-slate-500">
                            {totalRatings} ratings
                        </span>

                        <span className="text-xs text-slate-400">
                            {summary?.total_reviews ?? 0} written reviews
                        </span>

                    </div>


                    {/* RATING DISTRIBUTION */}

                    <div className="flex flex-col justify-center gap-3">

                        {[5, 4, 3, 2, 1].map(star => {

                            const key = String(star) as
                                '1' | '2' | '3' | '4' | '5';

                            const count =
                                summary?.rating_distribution?.[key] ?? 0;

                            const percentage =
                                totalRatings > 0
                                    ? (count / totalRatings) * 100
                                    : 0;

                            return (

                                <div
                                    key={star}
                                    className="flex items-center gap-3"
                                >

                                    <div className="flex w-9 shrink-0 items-center gap-1 text-sm font-medium">

                                        {star}

                                        <span className="text-amber-400">
                                            ★
                                        </span>

                                    </div>

                                    <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-200">

                                        <div
                                            className="h-full rounded-full bg-amber-400 transition-all duration-300"
                                            style={{
                                                width: `${percentage}%`
                                            }}
                                        />

                                    </div>

                                    <span className="w-10 text-right text-xs text-slate-500">
                                        {count}
                                    </span>

                                </div>
                            );
                        })}

                    </div>

                </div>

            </div>


            {/* USER RATING SECTION */}

            <div className="rounded-xl border border-slate-200 bg-white p-5">

                <h3 className="text-sm font-bold">
                    {myReview ? 'Your Rating' : 'Rate This Training'}
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                    {myReview
                        ? 'You have already rated this training. You can update your rating.'
                        : 'Share your experience by selecting a rating.'}
                </p>


                {/* TRAINING COMPLETION REQUIREMENT */}

                {!canReview && (

                    <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">

                        <p className="text-sm text-amber-800">
                            Complete an eligible training to submit
                            or update your rating.
                        </p>

                    </div>
                )}


                {/* STAR INPUT */}

                <div className="my-5 flex flex-col items-center gap-3">

                    <RatingStars
                        rating={selectedRating}
                        onChange={setDraftRating}
                        disabled={!canReview || isSubmitting}
                        large
                    />

                    <p className="text-sm font-medium text-slate-600">
                        {ratingLabels[selectedRating]}
                    </p>

                </div>


                {/* EXISTING RATING */}

                {myReview && (

                    <div className="mb-4 rounded-lg border border-blue-100 bg-blue-50 px-4 py-3">

                        <p className="text-sm text-blue-700">
                            Your current rating is{' '}
                            <strong>{myReview.rating}/5</strong>.
                        </p>

                    </div>
                )}


                {/* ERROR MESSAGE */}

                {error && (
                    <p
                        role="alert"
                        className="mb-4 rounded-lg border border-red-100 bg-red-50 p-3 text-sm text-red-700"
                    >
                        {error}
                    </p>
                )}


                {/* SUCCESS MESSAGE */}

                {success && (
                    <p
                        role="status"
                        className="mb-4 rounded-lg border border-emerald-100 bg-emerald-50 p-3 text-sm text-emerald-700"
                    >
                        {success}
                    </p>
                )}


                {/* ACTION BUTTONS */}

                <div className="flex flex-wrap items-center justify-end gap-3">

                    {myReview && onDelete && (

                        <button
                            type="button"
                            disabled={isSubmitting}
                            onClick={handleDeleteRating}
                            className="rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                        >
                            Delete Rating
                        </button>
                    )}

                    <button
                        type="button"
                        onClick={handleSubmitRating}
                        disabled={
                            !canReview ||
                            isSubmitting ||
                            selectedRating === 0 ||
                            selectedRating === myReview?.rating
                        }
                        className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {isSubmitting
                            ? 'Saving...'
                            : myReview
                                ? 'Update Rating'
                                : 'Submit Rating'}
                    </button>

                </div>

            </div>

        </section>
    );
};

export default CourseRating;