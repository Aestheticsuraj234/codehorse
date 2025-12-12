"use server";

import prisma from "@/lib/db";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

/**
 * Fetches the most recent reviews for the authenticated user
 * @returns {Promise<Array<any>>} Array of reviews with repository information, ordered by creation date (newest first)
 * @throws {Error} If user is not authenticated
 */
export async function getReviews() {
      const session = await auth.api.getSession({
        headers: await headers()
    })

    if (!session) {
        throw new Error("Unauthorized")
    }

    const reviews = await prisma.review.findMany({
        where:{
            repository:{
                userId:session.user.id
            }
        },
        include:{
            repository:true
        },
        orderBy:{
            createdAt:"desc"
        },
        take:50
    })

    return reviews
}