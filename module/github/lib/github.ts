import { Octokit } from "octokit";
import { auth } from "@/lib/auth";
import prisma from "@/lib/db";
import { headers } from "next/headers";


/**
 * Retrieves the GitHub access token for the authenticated user
 * @returns {Promise<string>} The GitHub access token
 * @throws {Error} If the user is not authenticated or no GitHub token is found
 */

export const getGithubToken = async () => {
    const session = await auth.api.getSession({
        headers: await headers()
    })

    if (!session) {
        throw new Error("Unauthorized")
    }

    const account = await prisma.account.findFirst({
        where: {
            userId: session.user.id,
            providerId: "github"
        }
    })

    if (!account?.accessToken) {
        throw new Error("No github access token found")
    }

    return account.accessToken;
}

/**
 * Fetches GitHub contribution calendar data for a user
 * @param {string} token - GitHub access token
 * @param {string} username - GitHub username
 * @returns {Promise<any>} Contribution calendar data including weeks and total contributions, or null on error
 */
export async function fetchUserContribution(token: string, username: string) {
    const octokit = new Octokit({ auth: token });

    const query = `
        query($username: String!) {
            user(login: $username) {
                contributionsCollection {
                    contributionCalendar {
                        totalContributions
                        weeks {
                            contributionDays {
                                contributionCount
                                date
                                color
                            }
                        }
                    }
                }
            }
        }
    `;




    try {
        const response: any = await octokit.graphql(query, {
            username
        })

        return response.user.contributionsCollection.contributionCalendar
    } catch (error) {
        console.error("Error fetching contributions:", error);
        return null;
    }
}


/**
 * Fetches repositories for the authenticated user
 * @param {number} page - Page number for pagination (default: 1)
 * @param {number} perPage - Number of repositories per page (default: 10)
 * @returns {Promise<any>} Array of repository data from GitHub API
 */
export const getRepositories = async (page: number = 1, perPage: number = 10) => {
    const token = await getGithubToken();
    const octokit = new Octokit({ auth: token });


    const { data } = await octokit.rest.repos.listForAuthenticatedUser({
        sort: "updated",
        direction: "desc",
        visibility: "all",
        per_page: perPage,
        page: page
    })

    return data;
}


/**
 * Creates a GitHub webhook for a repository to receive pull request events
 * @param {string} owner - Repository owner (username or organization)
 * @param {string} repo - Repository name
 * @returns {Promise<any>} Webhook data if created, or existing webhook if already exists
 * @throws {Error} If webhook creation fails
 */
export const createWebhook = async (owner: string, repo: string) => {
    const token = await getGithubToken();
    const octokit = new Octokit({ auth: token });

    const webhookUrl = `${process.env.NEXT_PUBLIC_APP_BASE_URL}/api/webhooks/github`

    const { data: hooks } = await octokit.rest.repos.listWebhooks({
        owner,
        repo
    })

    const existingHook = hooks.find(hook => hook.config.url === webhookUrl);
    if (existingHook) {
        return existingHook
    }

    const { data } = await octokit.rest.repos.createWebhook({
        owner,
        repo,
        config: {
            url: webhookUrl,
            content_type: "json"
        },
        events: ["pull_request"]
    });

    return data;
}


/**
 * Deletes a GitHub webhook for a repository
 * @param {string} owner - Repository owner (username or organization)
 * @param {string} repo - Repository name
 * @returns {Promise<boolean>} True if webhook was deleted, false if not found
 */
export const deleteWebhook = async (owner: string, repo: string) => {
    const token = await getGithubToken();
    const octokit = new Octokit({ auth: token });
    const webhookUrl = `${process.env.NEXT_PUBLIC_APP_BASE_URL}/api/webhooks/github`;

    try {
        const { data: hooks } = await octokit.rest.repos.listWebhooks({
            owner,
            repo
        });

        const hookToDelete = hooks.find(hook => hook.config.url === webhookUrl);

        if (hookToDelete) {
            await octokit.rest.repos.deleteWebhook({
                owner,
                repo,
                hook_id: hookToDelete.id
            })

            return true
        }

        return false

    } catch (error) {
        console.error("Error deleting webhook:", error);
        return false;
    }

}


/**
 * Recursively fetches all file contents from a GitHub repository
 * Filters out binary files (images, archives, etc.)
 * @param {string} token - GitHub access token
 * @param {string} owner - Repository owner (username or organization)
 * @param {string} repo - Repository name
 * @param {string} path - Starting path in the repository (default: root)
 * @returns {Promise<Array<{path: string, content: string}>>} Array of file paths and their contents
 */
export async function getRepoFileContents(
    token: string,
    owner: string,
    repo: string,
    path: string = ""
): Promise<{ path: string, content: string }[]> {
    const octokit = new Octokit({ auth: token });

    const { data } = await octokit.rest.repos.getContent({
        owner,
        repo,
        path
    });


    if (!Array.isArray(data)) {
        // It's a file
        if (data.type === "file" && data.content) {
            return [{
                path: data.path,
                content: Buffer.from(data.content, "base64").toString("utf-8"),
            }];
        }
        return [];
    }

    let files: { path: string, content: string }[] = [];

    for (const item of data) {
        if (item.type === "file") {
            const { data: fileData } = await octokit.rest.repos.getContent({
                owner,
                repo,
                path: item.path
            })

            if (!Array.isArray(fileData) && fileData.type === "file" && fileData.content) {
                // Filter out non-code files if needed (images, etc.)
                // For now, let's include everything that looks like text
                if (!item.path.match(/\.(png|jpg|jpeg|gif|svg|ico|pdf|zip|tar|gz)$/i)) {
                    files.push({
                        path: item.path,
                        content: Buffer.from(fileData.content, "base64").toString("utf-8"),
                    });

                }
            }

        }
        else if (item.type === "dir") {
            const subFiles = await getRepoFileContents(token, owner, repo, item.path)

            files = files.concat(subFiles)
        }
    }

    return files
}


/**
 * Fetches pull request diff, title, and description from GitHub
 * @param {string} token - GitHub access token
 * @param {string} owner - Repository owner (username or organization)
 * @param {string} repo - Repository name
 * @param {number} prNumber - Pull request number
 * @returns {Promise<{diff: string, title: string, description: string}>} PR data including diff
 */
export async function getPullRequestDiff(
    token:string,
    owner:string,
    repo:string,
    prNumber:number
) {
   const octokit = new Octokit({auth:token});
   
   const {data:pr} = await octokit.rest.pulls.get({
    owner,
    repo,
    pull_number:prNumber
   })

   const {data:diff} = await octokit.rest.pulls.get({
    owner,
    repo,
    pull_number:prNumber,
    mediaType:{
        format:"diff"
    }
   });

    return {
        diff: diff as unknown as string,
        title: pr.title,
        description: pr.body || "",
    }
}

/**
 * Posts an AI-generated code review as a comment on a GitHub pull request
 * @param {string} token - GitHub access token
 * @param {string} owner - Repository owner (username or organization)
 * @param {string} repo - Repository name
 * @param {number} prNumber - Pull request number
 * @param {string} review - The review content to post
 * @returns {Promise<void>}
 */
export async function postReviewComment(
    token:string,
    owner:string,
    repo:string,
    prNumber:number,
    review:string
) {
    const octokit = new Octokit({auth:token});

    await octokit.rest.issues.createComment({
        owner,
        repo,
        issue_number:prNumber,
         body: `## 🤖 AI Code Review\n\n${review}\n\n---\n*Powered by CodeHorse*`,
    })
}