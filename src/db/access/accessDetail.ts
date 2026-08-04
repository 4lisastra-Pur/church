import type { iSearchPaggination } from '#/data/interface'
import { createServerFn } from '@tanstack/react-start'
import { createDb } from '#/db'
import { asc, eq, ilike, sql, or, desc, count } from 'drizzle-orm'
import { churchAccess, churchAccessDetail, churchAccessList } from '../schema'
import type { iUpsertAccessDetail } from '#/data/interface/access'
import { authMiddleware } from '#/lib/auth-middleware'
// import { broadcastToAll } from '#/lib/sse-registry'

// get AccessDetail - get AccessDetail for combo box
export const getAccessDetail = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .handler(
    async () => {
      const fnName = 'getAccessDetail'
      const { db, pool } = createDb()
      try {
        const result = await db
          .select({
            id: churchAccessDetail.id,
            name: churchAccessDetail.name,
            description: churchAccessDetail.description,
          })
          .from(churchAccessDetail)
          .orderBy(asc(churchAccessDetail.id))
        return { success: true, data: result, error: null }
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error)
        console.log(`GET ${fnName} Error: `, message)
        return { success: false, data: [], error: message }
      } finally {
        await pool.end()
      }
    },
  )

// get AccessDetail group - get AccessDetail for table view
export const getAccessDetailGroup = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .validator((data: iSearchPaggination) => data)
  .handler(async ({ data }) => {
    const fnName = 'getAccessDetailGroup'
    const { db, pool } = createDb()
    try {
      const offSet = (data.page - 1) * data.limit
      const whereCondition = or(
        or(
          ilike(churchAccessDetail.name, `%${data.search || ''}%`),
          ilike(churchAccessDetail.description, `%${data.search || ''}%`),
          !isNaN(Number(data.search)) && data.search !== ''
            ? eq(churchAccessDetail.id, Number(data.search))
            : undefined,
        ),
      )
      const [result, totalResult] = await Promise.all([
        db
          .select({
            id: churchAccessDetail.id,
            name: churchAccessDetail.name,
            description: churchAccessDetail.description,
            pseudoCode: churchAccessDetail.pseudoCode,
            createAt: sql<string>`TO_CHAR(${churchAccessDetail.createAt}, 'DD Month YYY HH24:MI')`,
          })
          .from(churchAccessDetail)
          .where(whereCondition)
          .orderBy(asc(churchAccessDetail.createAt))
          .limit(data.limit)
          .offset(offSet),

        db
          .select({ total: count() })
          .from(churchAccessDetail)
          .where(whereCondition),
      ])
      return {
        success: true,
        data: result,
        total: totalResult[0]?.total ?? 0,
        error: null,
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      console.log(`GET ${fnName} Error: `, message)
      return { success: false, data: [], total: 0, error: message }
    } finally {
      await pool.end()
    }
  })

// upsert AccessDetail
export const upertAccessDetail = createServerFn({ method: 'POST' })
  .validator((data: iUpsertAccessDetail | iUpsertAccessDetail[]) => data)
  .handler(async ({ data }) => {
    const fnName = 'upertAccessDetail'
    const { db, pool } = createDb()
    try {
      const items = Array.isArray(data) ? data : [data]
      if (items.length === 0) return { success: true, data: [], error: null }

      const valuesToInsert = items.map((item) => ({
        id: item.id,
        name: item.name,
        fnName: item.fnName,
        description: item.description,
        pseudoCode: item.pseudoCode,
      }))

      const result = await db
        .insert(churchAccessDetail)
        .values(valuesToInsert)
        .onConflictDoUpdate({
          target: [churchAccessDetail.fnName, churchAccessDetail.name],
          set: {
            name: sql`EXCLUDED.name`,
            description: sql`EXCLUDED.description`,
            pseudoCode: sql`EXCLUDED.pseudo_code`,
          },
        })
        .returning({
          id: churchAccessDetail.id,
          name: churchAccessDetail.name,
          fnName: churchAccessDetail.fnName,
          description: churchAccessDetail.description,
        })

      await db.execute(sql`
        SELECT setval(
          pg_get_serial_sequence('church_access_detail', 'id'),
          COALESCE((SELECT MAX(id) FROM church_access_detail), 1)
        )
      `)
      return {
        success: true,
        data: result,
        error: null,
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      console.log(`POST ${fnName} Error: `, message)
      return { success: false, data: [], error: message }
    } finally {
      await pool.end()
    }
  })

// In-Memory Singleton Flag & Auto-Sync on Server Start
let isAccessDetailSeeded = false

export async function initAccessDetailSync() {
  if (isAccessDetailSeeded) return
  isAccessDetailSeeded = true
  try {
    const { accessDetailData } = await import('#/data/fnDetailList')
    await upertAccessDetail({ data: accessDetailData })
    console.log('[Server Init] accessDetailData synced automatically on start.')
  } catch (error) {
    isAccessDetailSeeded = false
    console.error('[Server Init] Failed to sync accessDetailData on start:', error)
  }
}

// get AccessDetail realation - it for check who use this AccessDetail, result is show who use this AccessDetail on Access,
export const getRelationAccessDetail = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .validator((data: number) => data)
  .handler(async ({ data: accessDetailId }) => {
    const fnName = 'getRelationAccessDetail'
    const { db, pool } = createDb()
    try {
      const whereCondition = eq(churchAccessList.accessDetail, accessDetailId)
      const [result, totalResult] = await Promise.all([
        db
          .select({
            id: churchAccessList.id,
            accessId: churchAccessList.access,
            accessName: churchAccess.name,
          })
          .from(churchAccessList)
          .leftJoin(churchAccess, eq(churchAccessList.access, churchAccess.id))
          .where(whereCondition),
        db
          .select({ total: count() })
          .from(churchAccessList)
          .where(whereCondition),
      ])
      return {
        success: true,
        data: result,
        total: totalResult[0]?.total ?? 0,
        error: null,
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      console.log(`GET ${fnName} Error: `, message)
      return { success: false, data: [], total: 0, error: message }
    } finally {
      await pool.end()
    }
  })

// delete AccessDetail - permanen delete AccessDetail
export const deleteAccessDetail = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator((data: number) => data)
  .handler(async ({ data }) => {
    const fnName = 'deleteAccessDetail'
    const { db, pool } = createDb()
    try {
      const result = await db
        .delete(churchAccessDetail)
        .where(eq(churchAccessDetail.id, data))
      return { success: true, data: result, error: null }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      console.log(`DEL ${fnName} Error: `, message)
      return { success: false, data: [], error: message }
    } finally {
      await pool.end()
    }
  })
