import { polarClient } from "@polar-sh/better-auth";
import {createAuthClient} from "better-auth/react";

/**
 * Better Auth client for React components
 * Provides authentication methods and session management
 * Includes Polar.sh integration for subscription management
 */
export const {signIn , signUp , useSession , signOut , customer , checkout} = createAuthClient({
    baseURL:process.env.BETTER_AUTH_URL,
    plugins:[polarClient()]

})