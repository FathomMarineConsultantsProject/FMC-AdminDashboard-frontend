import { useState } from 'react';

import {
    RatingStars,
    getEngagementError
} from './CourseRating';

import type {
    CourseReviewRecord,
    SaveCourseReviewPayload
} from './CourseRating';


// ============================================================
// TYPES
// ============================================================

type ReviewSort =
    | 'latest'
    | 'oldest'
    | 'highest'
    | 'lowest';

interface CourseReviewsProps {

    reviews: CourseReviewRecord[];

    myReview: CourseReviewRecord | null;

    canReview: boolean;

    isLoading?: boolean;

    onSave: (
        payload: SaveCourseReviewPayload
    ) => Promise<void>;

    onModerateReview?: (
        reviewId: string
    ) => Promise<void>;

    onOpenRating?: () => void;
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


function formatDate(value?: string) {

    if (!value) return '';

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return '';

    return date.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    });
}


// ============================================================
// COURSE REVIEWS COMPONENT
// ============================================================

const CourseReviews = ({
    reviews,
    myReview,
    canReview,
    isLoading = false,
    onSave,
    onModerateReview,
    onOpenRating
}: CourseReviewsProps) => {

    const [draftReview, setDraftReview] =
        useState<string | null>(null);

    const [isEditing, setIsEditing] = useState(false);

    const [ratingFilter, setRatingFilter] =
        useState('all');

    const [sort, setSort] =
        useState<ReviewSort>('latest');

    const [isSubmitting, setIsSubmitting] =
        useState(false);

    const [error, setError] = useState('');

    const [success, setSuccess] = useState('');

    const reviewText =
        draftReview ?? myReview?.review_text ?? '';

    const hasWrittenReview =
        Boolean(myReview?.review_text?.trim());


    // ========================================================
    // CREATE OR UPDATE WRITTEN REVIEW
    // ========================================================

    const handleSaveReview = async () => {

        const text = reviewText.trim();

        if (
            !canReview ||
            !myReview ||
            !text ||
            text.length > 2000 ||
            isSubmitting
        ) {
            return;
        }

        setIsSubmitting(true);
        setError('');
        setSuccess('');

        try {

            await onSave({

                // Preserve user's existing rating

                rating: myReview.rating,

                review_text: text
            });

            setDraftReview(null);
            setIsEditing(false);

            setSuccess(
                hasWrittenReview
                    ? 'Review updated successfully.'
                    : 'Review submitted successfully.'
            );

        } catch (error: unknown) {

            setError(
                getEngagementError(
                    error,
                    'Failed to save review.'
                )
            );

        } finally {

            setIsSubmitting(false);
        }
    };


    // ========================================================
    // REMOVE WRITTEN REVIEW ONLY
    // ========================================================

    const handleRemoveReview = async () => {

        if (
            !myReview ||
            !canReview ||
            !hasWrittenReview ||
            isSubmitting
        ) {
            return;
        }

        const confirmed = window.confirm(
            'Remove your written review? Your star rating will be retained.'
        );

        if (!confirmed) return;

        setIsSubmitting(true);
        setError('');
        setSuccess('');

        try {

            // Clear written review without deleting rating

            await onSave({
                rating: myReview.rating,
                review_text: null
            });

            setDraftReview(null);
            setIsEditing(false);

            setSuccess(
                'Written review removed. Your rating has been retained.'
            );

        } catch (error: unknown) {

            setError(
                getEngagementError(
                    error,
                    'Failed to remove written review.'
                )
            );

        } finally {

            setIsSubmitting(false);
        }
    };


    // ========================================================
    // ADMIN REVIEW MODERATION
    // ========================================================

    const handleModerateReview = async (
        review: CourseReviewRecord
    ) => {

        if (
            !onModerateReview ||
            !review.can_delete ||
            review.can_edit ||
            isSubmitting
        ) {
            return;
        }

        const confirmed = window.confirm(
            'Remove this user’s rating and written review?'
        );

        if (!confirmed) return;

        setIsSubmitting(true);
        setError('');
        setSuccess('');

        try {

            await onModerateReview(
                review.review_id
            );

            setSuccess('Review removed successfully.');

        } catch (error: unknown) {

            setError(
                getEngagementError(
                    error,
                    'Failed to moderate review.'
                )
            );

        } finally {

            setIsSubmitting(false);
        }
    };


    // ========================================================
    // FILTER AND SORT REVIEWS
    // ========================================================

    const getTimestamp = (review: CourseReviewRecord) => {

        const timestamp = new Date(
            review.created_at ?? ''
        ).getTime();

        return Number.isNaN(timestamp)
            ? 0
            : timestamp;
    };


    const filteredReviews = reviews

        // Exclude rating-only records

        .filter(review =>
            Boolean(review.review_text?.trim())
        )

        // Apply rating filter

        .filter(review =>
            ratingFilter === 'all' ||
            review.rating === Number(ratingFilter)
        )

        // Apply sorting

        .sort((a, b) => {

            const latestFirst =
                getTimestamp(b) - getTimestamp(a);

            switch (sort) {

                case 'oldest':
                    return getTimestamp(a) - getTimestamp(b);

                case 'highest':
                    return b.rating - a.rating || latestFirst;

                case 'lowest':
                    return a.rating - b.rating || latestFirst;

                case 'latest':
                default:
                    return latestFirst;
            }
        });


    const totalWrittenReviews = reviews.filter(
        review => Boolean(review.review_text?.trim())
    ).length;


    // ========================================================
    // LOADING STATE
    // ========================================================

    if (isLoading) {

        return (

            <div className="flex items-center justify-center py-12">

                <div className="h-7 w-7 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600" />

                <span className="ml-3 text-sm text-slate-500">
                    Loading reviews...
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
                    Course Reviews
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                    Share your learning experience and read feedback
                    from other learners.
                </p>

            </div>


            {/* MY REVIEW SECTION */}

            <div className="rounded-xl border border-blue-100 bg-[#f7f9ff] p-5">

                <h3 className="text-sm font-bold">
                    {hasWrittenReview
                        ? 'Your Review'
                        : 'Write a Review'}
                </h3>


                {/* EXISTING RATING */}

                {myReview && (

                    <div className="mt-3 flex flex-wrap items-center gap-3">

                        <RatingStars rating={myReview.rating} />

                        <span className="text-sm font-medium text-slate-600">
                            Your rating: {myReview.rating}/5
                        </span>

                    </div>
                )}


                {/* TRAINING NOT COMPLETED */}

                {!canReview && (

                    <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3">

                        <p className="text-sm text-amber-800">
                            Complete an eligible training before
                            submitting or updating a review.
                        </p>

                    </div>
                )}


                {/* USER HAS NOT RATED COURSE */}

                {canReview && !myReview && (

                    <div className="mt-4 space-y-3 rounded-lg border border-blue-100 bg-white p-4">

                        <p className="text-sm text-slate-600">
                            Please rate this training before writing
                            a review.
                        </p>

                        {onOpenRating && (

                            <button
                                type="button"
                                onClick={onOpenRating}
                                className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
                            >
                                Rate Training
                            </button>
                        )}

                    </div>
                )}


                {/* EXISTING REVIEW - READ MODE */}

                {myReview &&
                    hasWrittenReview &&
                    !isEditing && (

                    <div className="mt-4 space-y-4">

                        <div className="rounded-lg border border-slate-200 bg-white p-4">

                            <p className="whitespace-pre-wrap break-words text-sm leading-6 text-slate-700">
                                {myReview.review_text}
                            </p>

                            <p className="mt-3 text-xs text-slate-400">
                                {formatDate(myReview.created_at)}
                            </p>

                        </div>

                        <div className="flex flex-wrap justify-end gap-3">

                            <button
                                type="button"
                                disabled={!canReview || isSubmitting}
                                onClick={handleRemoveReview}
                                className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                            >
                                Remove Review
                            </button>

                            <button
                                type="button"
                                disabled={!canReview || isSubmitting}
                                onClick={() => {

                                    setDraftReview(
                                        myReview.review_text ?? ''
                                    );

                                    setIsEditing(true);
                                    setError('');
                                    setSuccess('');
                                }}
                                className="rounded-lg border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50 disabled:opacity-50"
                            >
                                Edit Review
                            </button>

                        </div>

                    </div>
                )}


                {/* CREATE / EDIT REVIEW FORM */}

                {canReview &&
                    myReview &&
                    (!hasWrittenReview || isEditing) && (

                    <div className="mt-4 space-y-3">

                        <textarea
                            value={reviewText}
                            onChange={event =>
                                setDraftReview(event.target.value)
                            }
                            aria-label="Write your course review"
                            placeholder="What did you like about this training? What could be improved?"
                            maxLength={2000}
                            rows={4}
                            className="w-full resize-y rounded-lg border border-slate-300 bg-white p-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />

                        <div className="flex flex-wrap items-center justify-between gap-3">

                            <span className="text-xs text-slate-400">
                                {reviewText.length}/2000
                            </span>

                            <div className="flex gap-3">

                                {isEditing && (

                                    <button
                                        type="button"
                                        disabled={isSubmitting}
                                        onClick={() => {

                                            setDraftReview(null);
                                            setIsEditing(false);
                                        }}
                                        className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
                                    >
                                        Cancel
                                    </button>
                                )}

                                <button
                                    type="button"
                                    onClick={handleSaveReview}
                                    disabled={
                                        !reviewText.trim() ||
                                        isSubmitting ||
                                        (
                                            hasWrittenReview &&
                                            reviewText.trim() ===
                                                myReview.review_text?.trim()
                                        )
                                    }
                                    className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {isSubmitting
                                        ? 'Saving...'
                                        : isEditing
                                            ? 'Update Review'
                                            : 'Submit Review'}
                                </button>

                            </div>

                        </div>

                    </div>
                )}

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


            {/* ALL REVIEWS HEADER */}

            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">

                <div>

                    <h3 className="text-sm font-bold">
                        Learner Reviews ({totalWrittenReviews})
                    </h3>

                    <p className="mt-1 text-xs text-slate-400">
                        Showing {filteredReviews.length} reviews
                    </p>

                </div>


                {/* FILTER AND SORT CONTROLS */}

                <div className="flex flex-wrap gap-2">

                    <select
                        aria-label="Filter reviews by rating"
                        value={ratingFilter}
                        onChange={event =>
                            setRatingFilter(event.target.value)
                        }
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 outline-none focus:border-blue-500"
                    >
                        <option value="all">
                            All Ratings
                        </option>

                        <option value="5">5 Stars</option>
                        <option value="4">4 Stars</option>
                        <option value="3">3 Stars</option>
                        <option value="2">2 Stars</option>
                        <option value="1">1 Star</option>

                    </select>

                    <select
                        aria-label="Sort reviews"
                        value={sort}
                        onChange={event =>
                            setSort(
                                event.target.value as ReviewSort
                            )
                        }
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 outline-none focus:border-blue-500"
                    >
                        <option value="latest">
                            Latest
                        </option>

                        <option value="oldest">
                            Oldest
                        </option>

                        <option value="highest">
                            Highest Rated
                        </option>

                        <option value="lowest">
                            Lowest Rated
                        </option>

                    </select>

                </div>

            </div>


            {/* REVIEWS LIST */}

            {filteredReviews.length === 0 ? (

                <div className="rounded-xl border border-dashed border-slate-200 py-10 text-center">

                    <div className="mb-3 text-3xl">
                        ⭐
                    </div>

                    <h3 className="text-sm font-semibold text-slate-700">
                        No reviews found
                    </h3>

                    <p className="mt-1 text-sm text-slate-400">

                        {ratingFilter === 'all'
                            ? 'No written reviews have been submitted yet.'
                            : 'No reviews match the selected rating.'}

                    </p>

                </div>

            ) : (

                <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">

                    {filteredReviews.map(review => (

                        <div
                            key={review.review_id}
                            className="p-4 md:p-5"
                        >

                            <div className="flex items-start gap-3">

                                {/* REVIEWER AVATAR */}

                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700">

                                    {getInitials(
                                        review.full_name ?? 'User'
                                    )}

                                </div>


                                <div className="min-w-0 flex-1 space-y-2">

                                    {/* REVIEWER DETAILS */}

                                    <div className="flex flex-wrap items-center gap-2">

                                        <span className="text-sm font-semibold">
                                            {review.full_name ?? 'Learner'}
                                        </span>

                                        {review.can_edit && (

                                            <span className="rounded-md bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700">
                                                Your review
                                            </span>
                                        )}

                                        <span className="text-xs text-slate-400">
                                            {formatDate(review.created_at)}
                                        </span>

                                    </div>


                                    {/* RATING */}

                                    <div className="flex items-center gap-2">

                                        <RatingStars
                                            rating={review.rating}
                                        />

                                        <span className="text-xs font-medium text-slate-500">
                                            {review.rating}/5
                                        </span>

                                    </div>


                                    {/* REVIEW TEXT */}

                                    <p className="whitespace-pre-wrap break-words text-sm leading-6 text-slate-700">
                                        {review.review_text}
                                    </p>


                                    {/* ADMIN MODERATION */}

                                    {review.can_delete &&
                                        !review.can_edit &&
                                        onModerateReview && (

                                            <button
                                                type="button"
                                                disabled={isSubmitting}
                                                onClick={() =>
                                                    handleModerateReview(
                                                        review
                                                    )
                                                }
                                                className="text-xs font-medium text-red-600 hover:underline disabled:opacity-50"
                                            >
                                                Remove Review
                                            </button>
                                        )}

                                </div>

                            </div>

                        </div>
                    ))}

                </div>
            )}

        </section>
    );
};

export default CourseReviews;