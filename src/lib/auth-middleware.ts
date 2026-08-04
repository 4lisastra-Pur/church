
import { redirect } from '@tanstack/react-router'
import { createMiddleware } from '@tanstack/react-start'
import { getChurchUser } from './get-church-user'


export const authMiddleware = createMiddleware({ type: 'function' }).server(
    async ({ next }) => {
        const result = await getChurchUser()
        if (!result.success) {
            throw redirect({ to: '/login' })
        }
        return next({ context: { churchUser: result.churchUser, googleUser: result.googleUser } })
    },
)