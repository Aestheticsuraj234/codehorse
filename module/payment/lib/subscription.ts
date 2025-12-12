"use server";

import prisma from "@/lib/db";

/**
 * Subscription tier types
 */
export type SubscriptionTier = "FREE" | "PRO";

/**
 * Subscription status types
 */
export type SubscriptionStatus = "ACTIVE" | "CANCELED" | "EXPIRED";


/**
 * User limits interface representing subscription-based restrictions
 */
export interface UserLimits {
    tier: SubscriptionTier;
    repositories: {
        current: number;
        limit: number | null; // null means unlimited
        canAdd: boolean;
    };
    reviews: {
        [repositoryId: string]: {
            current: number;
            limit: number | null;
            canAdd: boolean;
        };
    };
}

const TIER_LIMITS = {
    FREE: {
        repositories: 5,
        reviewsPerRepo: 5,
    },
    PRO: {
        repositories: null, // unlimited
        reviewsPerRepo: null, // unlimited
    },
} as const;


/**
 * Gets the subscription tier for a user
 * @param {string} userId - The user ID
 * @returns {Promise<SubscriptionTier>} The user's subscription tier (defaults to FREE)
 */
export async function getUserTier(userId: string): Promise<SubscriptionTier> {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { subscriptionTier: true },
    });

    return (user?.subscriptionTier as SubscriptionTier) || "FREE";
}

/**
 * Gets or creates user usage record
 * @param {string} userId - The user ID
 * @returns {Promise<any>} User usage record with repository and review counts
 */
async function getUserUsage(userId: string) {
    let usage = await prisma.userUsage.findUnique({
        where: { userId },
    });

    if (!usage) {
        usage = await prisma.userUsage.create({
            data: {
                userId,
                repositoryCount: 0,
                reviewCounts: {},
            },
        });
    }

    return usage;
}

/**
 * Checks if a user can connect a new repository based on their subscription tier
 * @param {string} userId - The user ID
 * @returns {Promise<boolean>} True if user can connect a repository, false otherwise
 */
export async function canConnectRepository(userId: string): Promise<boolean> {
    const tier = await getUserTier(userId);

    if (tier === "PRO") {
        return true; // Unlimited for pro users
    }

    const usage = await getUserUsage(userId);
    const limit = TIER_LIMITS.FREE.repositories;

    return usage.repositoryCount < limit;
}


/**
 * Checks if a user can create a review for a repository based on their subscription tier
 * @param {string} userId - The user ID
 * @param {string} repositoryId - The repository ID
 * @returns {Promise<boolean>} True if user can create a review, false otherwise
 */
export async function canCreateReview(
    userId: string,
    repositoryId: string
): Promise<boolean> {
    const tier = await getUserTier(userId);

    if (tier === "PRO") {
        return true; // Unlimited for pro users
    }

    const usage = await getUserUsage(userId);
    const reviewCounts = usage.reviewCounts as Record<string, number>;
    const currentCount = reviewCounts[repositoryId] || 0;
    const limit = TIER_LIMITS.FREE.reviewsPerRepo;

    return currentCount < limit;
}

/**
 * Increments the repository count for a user
 * Creates a usage record if it doesn't exist
 * @param {string} userId - The user ID
 * @returns {Promise<void>}
 */
export async function incrementRepositoryCount(userId: string): Promise<void> {
    await prisma.userUsage.upsert({
        where: { userId },
        create: {
            userId,
            repositoryCount: 1,
            reviewCounts: {},
        },
        update: {
            repositoryCount: {
                increment: 1,
            },
        },
    });
}

/**
 * Decrements the repository count for a user
 * Ensures count doesn't go below 0
 * @param {string} userId - The user ID
 * @returns {Promise<void>}
 */
export async function decrementRepositoryCount(userId: string): Promise<void> {
    const usage = await getUserUsage(userId);

    await prisma.userUsage.update({
        where: { userId },
        data: {
            repositoryCount: Math.max(0, usage.repositoryCount - 1),
        },
    });
}

/**
 * Increments the review count for a specific repository
 * @param {string} userId - The user ID
 * @param {string} repositoryId - The repository ID
 * @returns {Promise<void>}
 */
export async function incrementReviewCount(
    userId: string,
    repositoryId: string
): Promise<void> {
    const usage = await getUserUsage(userId);
    const reviewCounts = usage.reviewCounts as Record<string, number>;

    reviewCounts[repositoryId] = (reviewCounts[repositoryId] || 0) + 1;

    await prisma.userUsage.update({
        where: { userId },
        data: {
            reviewCounts,
        },
    });
}

/**
 * Gets comprehensive user limits including repositories and reviews per repository
 * @param {string} userId - The user ID
 * @returns {Promise<UserLimits>} Complete user limits object with current usage and limits
 */
export async function getRemainingLimits(userId: string): Promise<UserLimits> {
    const tier = await getUserTier(userId);
    const usage = await getUserUsage(userId);
    const reviewCounts = usage.reviewCounts as Record<string, number>;

    const limits: UserLimits = {
        tier,
        repositories: {
            current: usage.repositoryCount,
            limit: tier === "PRO" ? null : TIER_LIMITS.FREE.repositories,
            canAdd: tier === "PRO" || usage.repositoryCount < TIER_LIMITS.FREE.repositories,
        },
        reviews: {},
    };

    // Get all user's repositories
    const repositories = await prisma.repository.findMany({
        where: { userId },
        select: { id: true },
    });

    // Calculate limits for each repository
    for (const repo of repositories) {
        const currentCount = reviewCounts[repo.id] || 0;
        limits.reviews[repo.id] = {
            current: currentCount,
            limit: tier === "PRO" ? null : TIER_LIMITS.FREE.reviewsPerRepo,
            canAdd: tier === "PRO" || currentCount < TIER_LIMITS.FREE.reviewsPerRepo,
        };
    }

    return limits;
}

/**
 * Updates the user's subscription tier and status
 * @param userId - The user ID to update
 * @param tier - The subscription tier (FREE or PRO)
 * @param status - The subscription status (ACTIVE, CANCELED, or EXPIRED)
 * @param polarSubscriptionId - Optional Polar subscription ID to associate with the user
 * @throws {Error} If the user update fails
 */
export async function updateUserTier(
    userId: string,
    tier: SubscriptionTier,
    status: SubscriptionStatus,
    polarSubscriptionId?: string
): Promise<void> {
    await prisma.user.update({
        where: { id: userId },
        data: {
            subscriptionTier: tier,
            subscriptionStatus: status,
            ...(polarSubscriptionId && { polarSubscriptionId }),
        },
    });
}


/**
 * Updates the Polar customer ID for a user
 * @param {string} userId - The user ID
 * @param {string} polarCustomerId - The Polar customer ID
 * @returns {Promise<void>}
 */
export async function updatePolarCustomerId(
    userId:string,
    polarCustomerId:string
):Promise<void>{
    await prisma.user.update({
        where:{id:userId},
        data:{
            polarCustomerId
        }
    })
}