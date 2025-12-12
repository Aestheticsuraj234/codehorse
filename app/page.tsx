import { requireAuth } from "@/module/auth/utils/auth-utils";
import { redirect } from "next/navigation";

/**
 * Home page component
 * Redirects authenticated users to the dashboard
 * Unauthenticated users are redirected to login by requireAuth
 */
export default async function Home() {
  await requireAuth()
  return redirect('/dashboard')
}
