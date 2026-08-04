import { createAuthClient } from 'better-auth/react'

export const authClient = createAuthClient({
    baseURL: import.meta.env.VITE_BASE_URL, // e.g. http://localhost:3000
})

export const { signIn, signOut, useSession } = authClient