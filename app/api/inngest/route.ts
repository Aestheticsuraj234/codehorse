import { serve } from "inngest/next";
import { inngest } from "@/inngest/client";
import { indexRepo } from "@/inngest/functions";
import { generateReview } from "@/inngest/functions/review";

/**
 * Inngest API endpoint for serving background job functions
 * Handles repository indexing and AI review generation
 */
export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [
   indexRepo,
   generateReview
  ],
});