import { Inngest } from "inngest";

/**
 * Inngest client instance for background job processing
 * Used to send and receive events for asynchronous operations like:
 * - Repository indexing
 * - AI code review generation
 * 
 * @see https://www.inngest.com/docs
 */
export const inngest = new Inngest({ id: "codehorse" });