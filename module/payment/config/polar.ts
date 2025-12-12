import {Polar} from "@polar-sh/sdk";

/**
 * Polar.sh SDK client for subscription management
 * Used for handling payments, subscriptions, and customer management
 * @see https://docs.polar.sh
 */
export const polarClient = new Polar({
    accessToken:process.env.POLAR_ACCESS_TOKEN,
    server:"sandbox"
})