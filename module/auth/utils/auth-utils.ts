"use server";
import {auth} from "@/lib/auth";
import { headers } from "next/headers";
import {redirect} from "next/navigation"

/**
 * Server action to require authentication
 * Redirects to login page if user is not authenticated
 * @returns {Promise<any>} The current session if authenticated
 * @throws {Redirect} Redirects to /login if not authenticated
 */
export const requireAuth = async ()=>{
    const session = await auth.api.getSession({
        headers:await headers()
    })

    if(!session){
        redirect("/login")
    }

    return session
}

/**
 * Server action to require unauthenticated state
 * Redirects to home page if user is already authenticated
 * @returns {Promise<any>} The current session (null if unauthenticated)
 * @throws {Redirect} Redirects to / if already authenticated
 */
export const requireUnAuth = async ()=>{
    const session = await auth.api.getSession({
        headers:await headers()
    })

    if(session){
        redirect("/")
    }

    return session
}