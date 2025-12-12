"use server";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import prisma from "@/lib/db";
import { revalidatePath } from "next/cache";
import { deleteWebhook } from "@/module/github/lib/github";

/**
 * Fetches the authenticated user's profile information
 * @returns {Promise<any>} User profile data or null if not found
 */
export async function getUserProfile() {
    try {
        const session = await auth.api.getSession({
            headers: await headers()
        })

        if (!session?.user) {
            throw new Error("Unauthorized")
        }

        const user = await prisma.user.findUnique({
            where: {
                id: session.user.id
            },
            select: {
                id: true,
                name: true,
                email: true,
                image: true,
                createdAt: true,
            }
        })

        return user
    } catch (error) {
        console.error("Error fetching user profile:", error)
        return null
    }
}

/**
 * Updates the authenticated user's profile information
 * @param {Object} data - Profile data to update (name and/or email)
 * @param {string} [data.name] - New name for the user
 * @param {string} [data.email] - New email for the user
 * @returns {Promise<{success: boolean, user?: any, error?: string}>} Update result
 */
export async function updateUserProfile(data: { name?: string; email?: string }) {
    try {
        const session = await auth.api.getSession({
            headers: await headers()
        })

        if (!session?.user) {
            throw new Error("Unauthorized")
        }

        const updateUser = await prisma.user.update({
            where: {
                id: session.user.id
            },
            data: {
                name: data.name,
                email: data.email
            },
            select: {
                id: true,
                name: true,
                email: true
            }
        });

        revalidatePath("/dashboard/settings", "page");

        return {
            success: true,
            user: updateUser
        }
    } catch (error) {
        console.error("Error updating user profile:", error)
        return { success: false, error: "Failed to update profile" }
    }

}

/**
 * Fetches all repositories connected by the authenticated user
 * @returns {Promise<Array<any>>} Array of connected repositories, ordered by creation date (newest first)
 */
export async function getConnectedRepositories() {
    try {
        const session = await auth.api.getSession({
            headers: await headers()
        })

        if (!session?.user) {
            throw new Error("Unauthorized")
        }


        const repositories = await prisma.repository.findMany({
            where: { userId: session.user.id },
            select: {
                id: true,
                name: true,
                fullName: true,
                url: true,
                createdAt: true
            },
            orderBy: {
                createdAt: "desc"
            }
        })

        return repositories;
    } catch (error) {
        console.error("Error fetching connected repositories:", error)
        return []
    }
}

/**
 * Disconnects a repository by deleting the webhook and removing it from the database
 * @param {string} repositoryId - The repository ID to disconnect
 * @returns {Promise<{success: boolean, error?: string}>} Disconnect result
 * @throws {Error} If repository not found or user is not authenticated
 */
export async function disconnectRepository(repositoryId: string) {
    try {
        const session = await auth.api.getSession({
            headers: await headers()
        })

        if (!session?.user) {
            throw new Error("Unauthorized")
        }

        const repository = await prisma.repository.findUnique({
            where: {
                id: repositoryId,
                userId: session.user.id
            }
        })

        if (!repository) {
            throw new Error("Repository not found")
        }

        await deleteWebhook(repository.owner, repository.name)

        await prisma.repository.delete({
            where: {
                id: repositoryId,
                userId: session.user.id
            }
        });
        revalidatePath("/dashboard/settings", "page")
        revalidatePath("/dashboard/repository", "page")
        return { success: true }
    } catch (error) {
        console.error("Error disconnecting repository:", error)
        return { success: false, error: "Failed to disconnect repository" }
    }
}

/**
 * Disconnects all repositories for the authenticated user
 * Deletes all webhooks and removes all repositories from the database
 * @returns {Promise<{success: boolean, count?: number, error?: string}>} Disconnect result with count
 */
export async function disconnectAllRepositories() {
    try {
        const session = await auth.api.getSession({
            headers: await headers()
        })

        if (!session?.user) {
            throw new Error("Unauthorized")
        }

        const repositories = await prisma.repository.findMany({
            where: {
                userId: session.user.id,
            },
        })

        await Promise.all(repositories.map(async (repo) => {
            await deleteWebhook(repo.owner, repo.name)
        }));


        // Delete all repositories
        const result = await prisma.repository.deleteMany({
            where: {
                userId: session.user.id,
            },
        });

        revalidatePath("/dashboard/settings")
        revalidatePath("/dashboard/repository")
        return { success: true, count: result.count }
    } catch (error) {
        console.error("Error disconnecting all repositories:", error)
        return { success: false, error: "Failed to disconnect repositories" }
    }
}