import type { iSearchPaggination } from '#/data/interface'
import { createServerFn } from '@tanstack/react-start'
import { db } from '#/db'
import { asc, eq, ilike, sql, or, desc, count, and } from 'drizzle-orm'
import { churchMinister } from '../schema'
import type { iPostMinister } from '#/data/interface/minister'
import { authMiddleware } from '#/lib/auth-middleware'
// import { broadcastToAll } from '#/lib/sse-registry'

// get minister - get minister for combo cox
export const getMinister = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .handler(
    async () => {
      const fnName = 'getMinister'
      try {
        const result = await db
          .select({
            id: churchMinister.id,
            name: churchMinister.name,
            description: churchMinister.description,
          })
          .from(churchMinister)
          .where(eq(churchMinister.active, true))
          .orderBy(asc(churchMinister.name))

        return { success: true, data: result, error: null }
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error)
        console.log(`GET ${fnName} Error: `, message)
        return { success: false, data: [], error: message }
      }
    },
  )
// getMinisterGroup - get user for table view
export const getMinisterGroup = createServerFn({ method: 'POST' }).handler(
  async () => {
    const fnName = 'getMinisterGroup'
    try {
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      console.log(`GET ${fnName} Error: `, message)
      return { success: false, data: [], error: message }
    }
  },
)

// post User - this will be use as new Register- or Singup
export const postMinister = createServerFn({ method: 'POST' })
  .validator((data: iPostMinister) => data)
  .handler(async ({ data }) => {
    const fnName = 'postMinister'
    try {
      const result = await db
        .insert(churchMinister)
        .values({
          name: data.name,
          description: data.description,
          createIdUser: data.createIdUser,
        })
        .returning({
          id: churchMinister.id,
          name: churchMinister.name,
          description: churchMinister.description,
        })

      return { success: true, data: result, error: null }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      console.log(`POST ${fnName} Error: `, message)
      return { success: false, data: [], error: message }
    }
  })

// patch Minister
export const patchMinister = createServerFn({ method: 'POST' })
  .validator((data: iPostMinister) => data)
  .handler(async ({ data }) => {
    const fnName = 'patchMinister'
    try {
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      console.log(`PATCH ${fnName} Error: `, message)
      return { success: false, data: [], error: message }
    }
  })

// disEnableMinister
export const disEnableMinister = createServerFn({ method: 'POST' })
  .validator((data: iPostMinister) => data)
  .handler(async ({ data }) => {
    const fnName = 'disEnableMinister'
    try {
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      console.log(`PATCH ${fnName} Error: `, message)
      return { success: false, data: [], error: message }
    }
  })

// getRelationMinister to know how many groups user already join
export const getRelationMinister = createServerFn({ method: 'POST' })
  .validator((data: number) => data)
  .handler(async ({ data }) => {
    const fnName = 'getRelationMinister'
    try {
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      console.log(`GET ${fnName} Error: `, message)
      return { success: false, data: [], error: message }
    }
  })

// deleteMinister
export const deleteMinister = createServerFn({ method: 'POST' })
  .validator((data: number) => data)
  .handler(async ({ data }) => {
    const fnName = 'deleteMinister'
    try {
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      console.log(`DEL ${fnName} Error: `, message)
      return { success: false, data: [], error: message }
    }
  })
