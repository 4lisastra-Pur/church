import { createServerFn } from '@tanstack/react-start'
import { getRequest } from '@tanstack/react-start/server'
import { eq } from 'drizzle-orm'
import { createDb } from '#/db'
import { churchUser } from '#/db/schema'
import { auth } from '#/lib/auth'

export const getChurchUser = createServerFn({ method: 'GET' }).handler(
    async () => {
        const fnName = 'getChurchUser'
        const { db, pool } = createDb()
        try {
            const request = getRequest()
            if (!request?.headers) {
                return { success: false, googleUser: null, churchUser: null, error: 'No request headers' }
            }

            const authSession = await auth.api.getSession({ headers: request.headers })
            if (!authSession) {
                return { success: false, googleUser: null, churchUser: null, error: 'No session' }
            }

            const [match] = await db
                .select()
                .from(churchUser)
                .where(eq(churchUser.email, authSession.user.email))
                .limit(1)

            if (!match) {
                return {
                    success: false,
                    googleUser: authSession.user,
                    churchUser: null,
                    error: 'No matching church member found for this Google account',
                }
            }

            return {
                success: true,
                googleUser: authSession.user,
                churchUser: match,
                error: null,
            }
        } catch (error) {
            const message = error instanceof Error ? error.message : String(error)
            console.log(`GET ${fnName} Error: `, message)
            return { success: false, googleUser: null, churchUser: null, error: message }
        } finally {
            await pool.end()
        }
    },
)

export const getChurchUserByEmail = createServerFn({ method: 'GET' })
    .validator((data: string) => data)
    .handler(async ({ data: email }) => {
        const fnName = 'getChurchUserByEmail'
        const { db, pool } = createDb()
        try {
            const result = await db
                .select({
                    idUser: churchUser.idUser,
                    nij: churchUser.nij,
                    callSign: churchUser.callSign,
                    fullName: churchUser.fullName,
                })
                .from(churchUser)
                .where(eq(churchUser.email, email))

            if (result.length === 0) {
                throw new Error('No matching church member found for this Google account')
            }

            return { success: true, data: result, error: null }
        } catch (error) {
            const message = error instanceof Error ? error.message : String(error)
            console.log(`GET ${fnName} Error: `, message)
            return { success: false, data: [], error: message }
        } finally {
            await pool.end()
        }
    })