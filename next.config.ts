import type { NextConfig } from "next";

/**
 * Next.js configuration
 * @see https://nextjs.org/docs/app/api-reference/next-config-js
 */
const nextConfig: NextConfig = {
  /**
   * Enable cache components mode (Next.js 16+)
   * Improves performance by caching component renders
   */
  cacheComponents: true,
};

export default nextConfig;
