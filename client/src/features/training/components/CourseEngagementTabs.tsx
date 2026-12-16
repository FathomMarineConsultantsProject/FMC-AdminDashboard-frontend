import {
    useState,
    useEffect,
    useCallback,
    useRef
} from 'react';


// ============================================================
// COMPONENT IMPORTS
// ============================================================

import CourseDescription from '../helper/CourseDescription';
import CourseRating from '../helper/CourseRating';
import CourseComments from '../helper/CourseComments';
import CourseReviews from '../helper/CourseReviews';

import { getEngagementError } from '../helper/CourseRating';


// ============================================================
// TYPE IMPORTS
// ============================================================

import type {
    CourseCommentRecord,
    CreateCommentPayload
} from '../helper/CourseComments';

import type {
    SaveCourseReviewPayload
} from '../helper/CourseRating';


// ============================================================
// API IMPORTS
// ============================================================

import {

    // COMMENTS

    createCourseComment,
    fetchCourseComments,
    fetchCourseCommentReplies,
    updateCourseComment,
    deleteCourseComment,

    // RATINGS AND REVIEWS

    upsertCourseReview,
    fetchMyCourseReview,
    fetchCourseReviews,
    deleteMyCourseReview,
    fetchCourseRatingSummary,
    moderateCourseReview

} from '../api';


// ============================================================
// TYPES
// ============================================================

type EngagementTab =
    | 'description'
    | 'rating'
    | 'comments'
    | 'reviews';


interface CourseEngagementTabsProps {
    courseId: string;
    description?: string | null;
    isCompleted: boolean;
}


interface ResourceState<T> {
    data?: T;
    loading: boolean;
    error: string;
}


interface ResourceCache<T> {
    data?: T;
    pending?: Promise<T>;
    version: number;
}


// ============================================================
// REUSABLE DATA FETCHING HOOK
// ============================================================

function useEngagementResource<T>(
    fetcher: () => Promise<T>
) {

    const [state, setState] = useState<ResourceState<T>>({
        loading: false,
        error: ''
    });

    const cache = useRef<ResourceCache<T>>({
        version: 0
    });


    // ========================================================
    // FETCH OR RETURN CACHED DATA
    // ========================================================

    const load = useCallback(
        (force = false): Promise<T> => {

            // Reuse cached data or an ongoing request

            if (!force) {

                if (cache.current.pending) {
                    return cache.current.pending;
                }

                if (cache.current.data !== undefined) {
                    return Promise.resolve(cache.current.data);
                }
            }

            const version = ++cache.current.version;

            cache.current.data = undefined;

            setState({
                loading: true,
                error: ''
            });

            const request = Promise.resolve()
                .then(fetcher)
                .then(data => {

                    // Ignore outdated responses

                    if (cache.current.version === version) {

                        cache.current.data = data;
                        cache.current.pending = undefined;

                        setState({
                            data,
                            loading: false,
                            error: ''
                        });
                    }

                    return data;
                })
                .catch((error: unknown) => {

                    if (cache.current.version === version) {

                        cache.current.pending = undefined;

                        setState({
                            loading: false,
                            error: getEngagementError(
                                error,
                                'Failed to load data.'
                            )
                        });
                    }

                    throw error;
                });

            cache.current.pending = request;

            return request;
        },
        [fetcher]
    );


    // ========================================================
    // INVALIDATE CACHED DATA
    // ========================================================

    const invalidate = useCallback(() => {

        cache.current.version += 1;

        cache.current.data = undefined;
        cache.current.pending = undefined;

        setState({
            loading: false,
            error: ''
        });

    }, []);


    return {
        ...state,
        load,
        invalidate
    };
}


// ============================================================
// TAB CONFIGURATION
// ============================================================

const tabs: {
    id: EngagementTab;
    label: string;
}[] = [

    {
        id: 'description',
        label: 'Course Description'
    },

    {
        id: 'rating',
        label: 'Rating'
    },

    {
        id: 'comments',
        label: 'Comments'
    },

    {
        id: 'reviews',
        label: 'Reviews'
    }
];


// ============================================================
// MAIN COMPONENT
// ============================================================

const CourseEngagementTabs = ({
    courseId,
    description,
    isCompleted
}: CourseEngagementTabsProps) => {


    // ========================================================
    // TAB STATE
    // ========================================================

    const [activeTab, setActiveTab] =
        useState<EngagementTab>('description');


    // ========================================================
    // COMMENT REPLIES STATE
    // ========================================================

    const [repliesByComment, setRepliesByComment] =
        useState<Record<string, CourseCommentRecord[]>>({});

    const [replyError, setReplyError] = useState<{
        commentId: string;
        message: string;
    } | null>(null);


    // ========================================================
    // MUTATION STATE
    // ========================================================

    const [isMutating, setIsMutating] = useState(false);

    const mutationLock = useRef(false);

    const previousCompletion = useRef(isCompleted);


    // ========================================================
    // STABLE API FETCHERS
    // ========================================================

    const getRatingSummary = useCallback(
        () => fetchCourseRatingSummary(courseId),
        [courseId]
    );

    const getMyReview = useCallback(
        () => fetchMyCourseReview(courseId),
        [courseId]
    );

    const getReviews = useCallback(
        () => fetchCourseReviews(courseId),
        [courseId]
    );

    const getComments = useCallback(
        () => fetchCourseComments(courseId),
        [courseId]
    );


    // ========================================================
    // RESOURCE STATE AND CACHE
    // ========================================================

    const ratingResource =
        useEngagementResource(getRatingSummary);

    const myReviewResource =
        useEngagementResource(getMyReview);

    const reviewsResource =
        useEngagementResource(getReviews);

    const commentsResource =
        useEngagementResource(getComments);


    const {
        load: loadRating,
        invalidate: invalidateRating
    } = ratingResource;

    const {
        load: loadMyReview,
        invalidate: invalidateMyReview
    } = myReviewResource;

    const {
        load: loadReviews,
        invalidate: invalidateReviews
    } = reviewsResource;

    const {
        load: loadComments
    } = commentsResource;


    // ========================================================
    // DERIVED STATE
    // ========================================================

    const ratingSummary =
        ratingResource.data?.data ?? null;

    const myReview =
        myReviewResource.data?.review ?? null;

    const canReview =
        myReviewResource.data?.can_review ?? false;

    const reviews =
        reviewsResource.data?.reviews ?? [];

    const comments =
        commentsResource.data?.comments ?? [];


    // ========================================================
    // LAZY FETCHING BASED ON ACTIVE TAB
    // ========================================================

    const loadActiveTab = useCallback(
        async (tab: EngagementTab) => {

            switch (tab) {

                case 'rating':

                    await Promise.allSettled([
                        loadRating(),
                        loadMyReview()
                    ]);

                    break;


                case 'comments':

                    await Promise.allSettled([
                        loadComments()
                    ]);

                    break;


                case 'reviews':

                    await Promise.allSettled([
                        loadReviews(),
                        loadMyReview()
                    ]);

                    break;


                case 'description':
                default:

                    // Description is already available.
                    // No API call is required.

                    break;
            }
        },
        [
            loadRating,
            loadMyReview,
            loadComments,
            loadReviews
        ]
    );


    // ========================================================
    // FETCH DATA WHEN TAB OR COMPLETION STATUS CHANGES
    // ========================================================

    useEffect(() => {

        // Refresh review eligibility after course completion

        if (previousCompletion.current !== isCompleted) {

            previousCompletion.current = isCompleted;

            invalidateMyReview();
        }

        void loadActiveTab(activeTab);

    }, [
        activeTab,
        isCompleted,
        loadActiveTab,
        invalidateMyReview
    ]);


    // ========================================================
    // COMMON MUTATION HANDLER
    // ========================================================

    const runMutation = async (
        operation: () => Promise<void>
    ) => {

        if (mutationLock.current) {

            throw new Error(
                'Another operation is currently in progress.'
            );
        }

        mutationLock.current = true;

        setIsMutating(true);

        try {

            await operation();

        } finally {

            mutationLock.current = false;

            setIsMutating(false);
        }
    };


    // ========================================================
    // LOAD COMMENT REPLIES
    // ========================================================

    const handleLoadReplies = async (
        commentId: string
    ) => {

        setReplyError(null);

        try {

            const response = await fetchCourseCommentReplies(
                courseId,
                commentId
            );

            setRepliesByComment(previous => ({

                ...previous,

                [commentId]: response.replies
            }));

        } catch (error: unknown) {

            setReplyError({

                commentId,

                message: getEngagementError(
                    error,
                    'Failed to load comment replies.'
                )
            });

            throw error;
        }
    };


    // ========================================================
    // FIND PARENT COMMENT OF A REPLY
    // ========================================================

    const findParentCommentId = (
        commentId: string
    ): string | undefined => {

        return Object.entries(repliesByComment)
            .find(([, replies]) =>

                replies.some(reply =>
                    reply.comment_id === commentId
                )

            )?.[0];
    };


    // ========================================================
    // REFRESH COMMENTS AFTER MUTATION
    // ========================================================

    const refreshComments = async (
        parentCommentId?: string
    ) => {

        const requests: Promise<unknown>[] = [
            loadComments(true)
        ];

        if (parentCommentId) {

            requests.push(
                handleLoadReplies(parentCommentId)
            );
        }

        // A successful write should not be reported
        // as failed solely because a refresh failed.
        // Fetch errors are displayed separately.

        await Promise.allSettled(requests);
    };


    // ========================================================
    // CREATE COMMENT OR REPLY
    // ========================================================

    const handleCreateComment = async (
        payload: CreateCommentPayload
    ) => {

        await runMutation(async () => {

            await createCourseComment(
                courseId,
                payload
            );

            // Refresh root comments and reply counts.
            // CourseComments loads the replies itself
            // after a new reply is submitted.

            await refreshComments();
        });
    };


    // ========================================================
    // UPDATE COMMENT OR REPLY
    // ========================================================

    const handleUpdateComment = async (
        commentId: string,
        commentText: string
    ) => {

        await runMutation(async () => {

            const parentCommentId =
                findParentCommentId(commentId);

            await updateCourseComment(
                courseId,
                commentId,
                commentText
            );

            await refreshComments(parentCommentId);
        });
    };


    // ========================================================
    // DELETE COMMENT OR REPLY
    // ========================================================

    const handleDeleteComment = async (
        commentId: string
    ) => {

        await runMutation(async () => {

            const parentCommentId =
                findParentCommentId(commentId);

            await deleteCourseComment(
                courseId,
                commentId
            );

            // Remove cached replies when deleting a root comment

            if (!parentCommentId) {

                setRepliesByComment(previous => {

                    const updated = {
                        ...previous
                    };

                    delete updated[commentId];

                    return updated;
                });

                setReplyError(previous =>
                    previous?.commentId === commentId
                        ? null
                        : previous
                );
            }

            await refreshComments(parentCommentId);
        });
    };


    // ========================================================
    // REFRESH SHARED RATING AND REVIEW DATA
    // ========================================================

    const refreshFeedback = async () => {

        // Both Rating and Reviews operate on
        // the same course_reviews database record.

        invalidateRating();
        invalidateMyReview();
        invalidateReviews();

        // Reload only the currently active tab.
        // Other tabs will fetch fresh data when opened.

        await loadActiveTab(activeTab);
    };


    // ========================================================
    // CREATE OR UPDATE RATING AND REVIEW
    // ========================================================

    const handleSaveReview = async (
        payload: SaveCourseReviewPayload
    ) => {

        await runMutation(async () => {

            await upsertCourseReview(
                courseId,
                payload
            );

            await refreshFeedback();
        });
    };


    // ========================================================
    // DELETE OWN RATING AND REVIEW
    // ========================================================

    const handleDeleteMyReview = async () => {

        await runMutation(async () => {

            await deleteMyCourseReview(courseId);

            await refreshFeedback();
        });
    };


    // ========================================================
    // ADMIN REVIEW MODERATION
    // ========================================================

    const handleModerateReview = async (
        reviewId: string
    ) => {

        await runMutation(async () => {

            await moderateCourseReview(
                courseId,
                reviewId
            );

            await refreshFeedback();
        });
    };


    // ========================================================
    // ACTIVE TAB LOADING STATE
    // ========================================================

    const isRatingLoading =
        ratingResource.loading ||
        myReviewResource.loading ||
        ratingResource.data === undefined ||
        myReviewResource.data === undefined;


    const isCommentsLoading =
        commentsResource.loading ||
        commentsResource.data === undefined;


    const isReviewsLoading =
        reviewsResource.loading ||
        myReviewResource.loading ||
        reviewsResource.data === undefined ||
        myReviewResource.data === undefined;


    // ========================================================
    // ACTIVE TAB ERROR STATE
    // ========================================================

    const getActiveError = (): string => {

        switch (activeTab) {

            case 'rating':

                return (
                    ratingResource.error ||
                    myReviewResource.error
                );


            case 'comments':

                return commentsResource.error;


            case 'reviews':

                return (
                    reviewsResource.error ||
                    myReviewResource.error
                );


            default:

                return '';
        }
    };

    const activeError = getActiveError();


    // ========================================================
    // RENDER ACTIVE TAB
    // ========================================================

    const renderActiveTab = () => {


        // ERROR AND RETRY STATE

        if (activeError) {

            return (

                <div
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 p-5"
                >

                    <h3 className="text-sm font-semibold text-red-800">
                        Unable to load content
                    </h3>

                    <p className="mt-2 text-sm text-red-600">
                        {activeError}
                    </p>

                    <button
                        type="button"
                        onClick={() =>
                            void loadActiveTab(activeTab)
                        }
                        className="mt-4 rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-100"
                    >
                        Try Again
                    </button>

                </div>
            );
        }


        switch (activeTab) {


            // =================================================
            // COURSE DESCRIPTION
            // =================================================

            case 'description':

                return (

                    <CourseDescription
                        description={description}
                    />

                );


            // =================================================
            // COURSE RATING
            // =================================================

            case 'rating':

                return (

                    <CourseRating

                        summary={ratingSummary}

                        myReview={myReview}

                        canReview={canReview}

                        isLoading={isRatingLoading}

                        onSave={handleSaveReview}

                        onDelete={handleDeleteMyReview}

                    />

                );


            // =================================================
            // COURSE COMMENTS
            // =================================================

            case 'comments':

                return (

                    <div className="space-y-4">

                        {replyError && (

                            <div
                                role="alert"
                                className="rounded-lg border border-amber-200 bg-amber-50 p-3"
                            >

                                <p className="text-sm text-amber-800">
                                    {replyError.message}
                                </p>

                                <button
                                    type="button"
                                    disabled={isMutating}
                                    onClick={() =>
                                        void handleLoadReplies(
                                            replyError.commentId
                                        ).catch(() => {})
                                    }
                                    className="mt-2 text-sm font-semibold text-blue-700 hover:underline disabled:opacity-50"
                                >
                                    Retry loading replies
                                </button>

                            </div>
                        )}

                        <CourseComments

                            comments={comments}

                            repliesByComment={repliesByComment}

                            isLoading={isCommentsLoading}

                            onCreate={handleCreateComment}

                            onLoadReplies={handleLoadReplies}

                            onUpdate={handleUpdateComment}

                            onDelete={handleDeleteComment}

                        />

                    </div>

                );


            // =================================================
            // COURSE REVIEWS
            // =================================================

            case 'reviews':

                return (

                    <CourseReviews

                        reviews={reviews}

                        myReview={myReview}

                        canReview={canReview}

                        isLoading={isReviewsLoading}

                        onSave={handleSaveReview}

                        onModerateReview={handleModerateReview}

                        onOpenRating={() =>
                            setActiveTab('rating')
                        }

                    />

                );


            default:

                return null;
        }
    };


    // ========================================================
    // MAIN COMPONENT UI
    // ========================================================

    return (

        <section className="
            w-full
            shrink-0
            border-t
            border-slate-200
            bg-white
        ">

            {/* TAB NAVIGATION */}

            <div className="
                border-b
                border-slate-200
                bg-slate-50/60
                px-4
                md:px-6
            ">

                <nav
                    aria-label="Course engagement sections"
                    className="
                        flex
                        items-center
                        gap-2
                        overflow-x-auto
                        sm:gap-4
                        md:gap-6
                    "
                >

                    {tabs.map(tab => {

                        const isActive =
                            activeTab === tab.id;

                        return (

                            <button

                                key={tab.id}

                                type="button"

                                aria-pressed={isActive}

                                disabled={isMutating}

                                onClick={() =>
                                    setActiveTab(tab.id)
                                }

                                className={`
                                    relative
                                    shrink-0
                                    whitespace-nowrap
                                    border-b-2
                                    px-3
                                    py-4
                                    text-sm
                                    font-semibold
                                    transition-colors
                                    disabled:cursor-not-allowed
                                    disabled:opacity-60

                                    ${isActive
                                        ? `
                                            border-blue-700
                                            text-blue-700
                                        `
                                        : `
                                            border-transparent
                                            text-slate-500
                                            hover:border-slate-300
                                            hover:text-slate-800
                                        `
                                    }
                                `}
                            >

                                {tab.label}

                            </button>
                        );
                    })}

                </nav>

            </div>


            {/* ACTIVE TAB CONTENT */}

            <div className="
                min-w-0
                w-full
                p-4
                md:px-6
                md:py-5
            ">

                {renderActiveTab()}

            </div>

        </section>
    );
};

export default CourseEngagementTabs;