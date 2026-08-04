import { createServerFn } from '@tanstack/react-start'
import { getRequest } from '@tanstack/react-start/server'
import { auth } from './auth'

export const getUserSession = createServerFn({ method: 'GET' }).handler(
    async () => {
        const request = getRequest()
        if (!request?.headers) return null

        const session = await auth.api.getSession({ headers: request.headers })
        if (!session) return null

        return { user: session.user, session: session.session }
    },
)