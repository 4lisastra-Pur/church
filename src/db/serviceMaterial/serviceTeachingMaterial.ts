import type { iSearchPaggination } from '#/data/interface'
import { createServerFn } from '@tanstack/react-start'
import { db } from '#/db'
import { asc, eq, ilike, sql, or, desc, count, and } from 'drizzle-orm'
import { churchTeachingMaterial } from '../schema'
import type {
  iDeleteTeachingMaterial,
  iDisEnableTeachingMaterial,
  iPatchTeachingMaterial,
  iPostTeachingMaterial,
} from '#/data/interface/serviceScedule'
// import { broadcastToAll } from '#/lib/sse-registry'

// get teacing Manterial
export const getTeachingMaterial = createServerFn({ method: 'GET' })
  .validator((data: number) => data)
  .handler(async ({ data }) => {
    const fnName = 'getTeachingMaterial'
    try {
      const result = await db
        .select({
          id: churchTeachingMaterial.id,
          serviceScedule: churchTeachingMaterial.serviceScedule,
          theme: churchTeachingMaterial.theme,
          teachingMaterial: churchTeachingMaterial.teachingMaterial,
          active: churchTeachingMaterial.active,
        })
        .from(churchTeachingMaterial)
        .where(eq(churchTeachingMaterial.id, data))
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      console.log(`GET ${fnName} Error: `, message)
      return { success: false, data: [], error: message }
    }
  })

// postTeachingMaterial
export const postTeachingMaterial = createServerFn({ method: 'POST' })
  .validator((data: iPostTeachingMaterial) => data)
  .handler(async ({ data }) => {
    const fnName = 'postTeachingMaterial'
    try {
      const result = await db
        .insert(churchTeachingMaterial)
        .values({
          serviceScedule: data.serviceScedule,
          theme: data.theme,
          teachingMaterial: data.teachingMaterial,
          createIdUser: data.createIdUser,
        })
        .returning({
          id: churchTeachingMaterial.id,
          serviceScedule: churchTeachingMaterial.serviceScedule,
          theme: churchTeachingMaterial.theme,
          teachingMaterial: churchTeachingMaterial.teachingMaterial,
          createIdUser: churchTeachingMaterial.createIdUser,
        })

      return { success: true, data: result, error: null }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      console.log(`POST ${fnName} Error: `, message)
      return { success: false, data: [], error: message }
    }
  })

// patchTeachingMaterial
export const patchTeachingMaterial = createServerFn({ method: 'POST' })
  .validator((data: iPatchTeachingMaterial) => data)
  .handler(async ({ data }) => {
    const fnName = 'patchTeachingMaterial'
    try {
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      console.log(`PATCH ${fnName} Error: `, message)
      return { success: false, data: [], error: message }
    }
  })

// disEnableTeachingMaterial
export const disEnableTeachingMaterial = createServerFn({ method: 'POST' })
  .validator((data: iDisEnableTeachingMaterial) => data)
  .handler(async ({ data }) => {
    const fnName = 'disEnableTeachingMaterial'
    try {
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      console.log(`PATCH ${fnName} Error: `, message)
      return { success: false, data: [], error: message }
    }
  })

// deleteTeachingMaterial
export const deleteTeachingMaterial = createServerFn({ method: 'POST' })
  .validator((data: iDeleteTeachingMaterial) => data)
  .handler(async ({ data }) => {
    const fnName = 'deleteTeachingMaterial'
    try {
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      console.log(`DEL ${fnName} Error: `, message)
      return { success: false, data: [], error: message }
    }
  })
