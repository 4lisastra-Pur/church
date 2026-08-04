import type { iSearchPaggination } from '#/data/interface'
import { createServerFn } from '@tanstack/react-start'
import { createDb } from '#/db'
import { eq, ilike, sql, or, desc, count } from 'drizzle-orm'
import type {
  iDelAccessList,
  iManajementAccess,
  iPostAccessList,
} from '#/data/interface/access'
import {
  churchAccess,
  churchAccessDetail,
  churchAccessList,
  churchLogActivity,
} from '../schema'
import { authMiddleware } from '#/lib/auth-middleware'
// import { broadcastToAll } from '#/lib/sse-registry'

// get access group - get access for table view
export const getAccessListGroup = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .validator((data: iSearchPaggination) => data)
  .handler(async ({ data }) => {
    const fnName = 'getAccessListGroup'
    const { db, pool } = createDb()
    try {
      const offSet = (data.page - 1) * data.limit
      const whereCondition = or(
        or(
          ilike(churchAccess.name, `%${data.search || ''}%`),
          ilike(churchAccess.description, `%${data.search || ''}%`),
          !isNaN(Number(data.search)) && data.search !== ''
            ? eq(churchAccess.id, Number(data.search))
            : undefined,
        ),
      )
      const [result, totalResult] = await Promise.all([
        db
          .select({
            id: churchAccess.id,
            name: churchAccess.name,
            active: churchAccess.active,
            accessList: sql<iManajementAccess[]>`COALESCE(
              jsonb_agg(
                jsonb_build_object(
                  'accessListId',${churchAccessList.id},
                  'accessDetailId',${churchAccessDetail.id},
                  'accessDetailName', ${churchAccessDetail.name}
                )
              ) FILTER (WHERE ${churchAccessList.id} IS NOT NULL),
                '[]'::jsonb
            )`,
            createAt: sql<string>`COALESCE(MIN(TO_CHAR(${churchAccessList.createAt},'DD Month YYY HH24:MI')),'N/A')`,
            lastCreate: sql<string>`COALESCE(MAX(TO_CHAR(${churchAccessList.createAt},'DD Month YYY HH24:MI')),'N/A')`,
          })
          .from(churchAccess)
          .leftJoin(
            churchAccessList,
            eq(churchAccess.id, churchAccessList.access),
          )
          .leftJoin(
            churchAccessDetail,
            eq(churchAccessList.accessDetail, churchAccessDetail.id),
          )
          .where(whereCondition)
          .groupBy(churchAccess.id, churchAccess.name, churchAccess.active)
          .orderBy(desc(churchAccess.id))
          .limit(data.limit)
          .offset(offSet),

        db.select({ total: count() }).from(churchAccess).where(whereCondition),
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

// post access
export const postAccessList = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator((data: iPostAccessList) => data)
  .handler(async ({ data }) => {
    const fnName = 'postAccessList'
    const { db, pool } = createDb()
    try {
      const result = await db
        .insert(churchAccessList)
        .values({
          access: data.access,
          accessDetail: data.accessDetail,
          createIdUser: data.createIdUser,
        })
        .returning({
          id: churchAccessList.id,
          access: churchAccessList.access,
          accessDetail: churchAccessList.accessDetail,
          createIdUser: churchAccessList.createIdUser,
        })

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

// delete access - permanen delete access
export const deleteAccessList = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator((data: iDelAccessList) => data)
  .handler(async ({ data }) => {
    const fnName = 'deleteAccessList'
    const { db, pool } = createDb()
    try {
      const transaction = await db.transaction(async (tx) => {
        const deleteResult = await tx
          .delete(churchAccessList)
          .where(eq(churchAccessList.id, data.id))
          .returning({
            id: churchAccessList.id,
            access: churchAccessList.access,
            accessDetail: churchAccessList.accessDetail,
            createIdUser: churchAccessList.createIdUser,
          })
        if (deleteResult.length === 0) {
          throw new Error('Delete FAILS !! Data Not Changes.')
        }
        const deletRecord = deleteResult[0]
        const [logEntry] = await tx
          .insert(churchLogActivity)
          .values({
            tableName: 'church_access_list',
            data: `ID:${data.id}`,
            actionOnTable: 'DELETE',
            actionDetail: `Delete ${deletRecord.access} - ${deletRecord.accessDetail} is Delete`,
            createIdentity: String(data.createIdUser),
          })
          .returning({
            id: churchLogActivity.id,
          })
        return {
          deletedId: deletRecord.id,
          access: deletRecord.access,
          accessDetail: deletRecord.accessDetail,
          createIdUser: deletRecord.createIdUser,
          logId: logEntry.id,
        }
      })
      return {
        success: true,
        data: transaction,
        error: null,
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      console.log(`DEL ${fnName} Error: `, message)
      return { success: false, data: [], error: message }
    } finally {
      await pool.end()
    }
  })
