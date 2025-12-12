"use server";
import prisma from "@/lib/db";
import { auth } from "@/lib/auth"
import { headers } from "next/headers";
import { createWebhook, getRepositories } from "@/module/github/lib/github";
import { inngest } from "@/inngest/client";
import { canConnectRepository , decrementRepositoryCount , incrementRepositoryCount } from "@/module/payment/lib/subscription";

/**
 * Fetches GitHub repositories for the authenticated user with connection status
 * @param {number} page - Page number for pagination (default: 1)
 * @param {number} perPage - Number of repositories per page (default: 10)
 * @returns {Promise<Array<any>>} Array of repositories with isConnected flag
 * @throws {Error} If user is not authenticated
 */
export const fetchRepositories = async (page: number = 1, perPage: number = 10) => {
    const session = await auth.api.getSession({
        headers: await headers()
    })

    if (!session) {
        throw new Error("Unauthorized")
    }

    const githubRepos = await getRepositories(page, perPage)

    const dbRepos = await prisma.repository.findMany({
        where: {
            userId: session.user.id
        }
    });

    const connectedRepoIds = new Set(dbRepos.map((repo => repo.githubId)))


    return githubRepos.map((repo: any) => ({
        ...repo,
        isConnected: connectedRepoIds.has(BigInt(repo.id))
    }))
}

/**
 * Connects a GitHub repository to the user's account
 * Creates a webhook, stores repository in database, and triggers indexing
 * @param {string} owner - Repository owner (username or organization)
 * @param {string} repo - Repository name
 * @param {number} githubId - GitHub repository ID
 * @returns {Promise<any>} Webhook data if successful
 * @throws {Error} If user is not authenticated, limit reached, or webhook creation fails
 */
export const connectRepository = async (owner: string, repo: string, githubId: number) => {

    const session = await auth.api.getSession({
        headers: await headers()
    })

    if (!session) {
        throw new Error("Unauthorized")
    }

    // Check if user can connect more repositories based on subscription tier
    const canConnect = await canConnectRepository(session.user.id);

    if(!canConnect){
         throw new Error("Repository limit reached. Please upgrade to Pro for unlimited repositories.");
    }

    const webhook = await createWebhook(owner , repo)

    if(webhook){
        await prisma.repository.create({
            data:{
                githubId:BigInt(githubId),
                name:repo,
                owner,
                fullName:`${owner}/${repo}`,
                url:`https://github.com/${owner}/${repo}`,
                userId:session.user.id
            }
        })
   

        await incrementRepositoryCount(session.user.id)

    //  TRIGGER REPOSITORY INDEXING FOR RAG (FIRE AND FORGET)
    try {
        await inngest.send({
            name:"repository.connected",
            data:{
                owner,
                repo,
                userId:session.user.id
            }
        })
    } catch (error) {
          console.error("Failed to trigger repository indexing:", error);
    }
 }
    return webhook
}