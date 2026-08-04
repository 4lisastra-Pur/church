import type { iSearchPaggination } from '#/data/interface'
import { createServerFn } from '@tanstack/react-start'
import { createDb } from '#/db'
import { eq, ilike, sql, or, desc, count } from 'drizzle-orm'
import type {
  iDelAccessUser,
  iManajementAccessUser,
  iPostAccessUser,
} from '#/data/interface/access'
import {
  churchAccess,
  churchAccessUser,
  churchLogActivity,
  churchUser,
} from '../schema'
import { authMiddleware } from '#/lib/auth-middleware'
// import { broadcastToAll } from '#/lib/sse-registry'

// get access group - get access for table view
export const getAccessUserGroup = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .validator((data: iSearchPaggination) => data)
  .handler(async ({ data }) => {
    const fnName = 'getAccessUserGroup'
    const { db, pool } = createDb()
    try {
      const offSet = (data.page - 1) * data.limit
      const whereCondition = or(
        or(
          ilike(churchUser.nij, `%${data.search || ''}%`),
          ilike(churchUser.callSign, `%${data.search || ''}%`),
          ilike(churchUser.fullName, `%${data.search || ''}%`),
          ilike(churchUser.sosialMedia, `%${data.search || ''}%`),
          ilike(churchUser.guestFrom, `%${data.search || ''}%`),
          ilike(churchAccess.name, `%${data.search || ''}%`),
          !isNaN(Number(data.search)) && data.search !== ''
            ? eq(churchUser.idUser, Number(data.search))
            : undefined,
        ),
      )
      const [result, totalResult] = await Promise.all([
        db
          .select({
            id: churchUser.idUser,
            nij: churchUser.nij,
            callSign: churchUser.callSign,
            fullName: churchUser.fullName,
            phoneNumber: churchUser.phoneNumber,
            wa: churchUser.wa,
            sosialMedia: churchUser.sosialMedia,
            guest: churchUser.guest,
            guestFrom: churchUser.guestFrom,
            guestDesctiption: churchUser.guestDesctiption,
            createAt: sql<string>`TO_CHAR(${churchUser.createAt}, 'DD Month YYY HH24:MI)`,
            active: churchUser.active,
            access: sql<iManajementAccessUser>`COALESCE(
                jsonb_agg(
                   jsonb_build_object(
                        'accessUser',${churchAccessUser.id},
                        'accessId',${churchAccess.id},
                        'accessName',${churchAccess.name},
                   ) 
                )  FILTER (WHERE ${churchAccessUser.id} IS NOT NULL),
                  '[]'::jsonb
            )`,
            accessCreateAt: sql<string>`COALESCE(MIN(TO_CHAR(${churchAccessUser.createAt}, 'DD Month YYY HH24:MI)),'N/A')`,
            accessLastCreate: sql<string>`COALESCE(MAX(TO_CHAR(${churchAccessUser.createAt}, 'DD Month YYY HH24:MI)),'N/A')`,
          })
          .from(churchUser)
          .leftJoin(
            churchAccessUser,
            eq(churchUser.idUser, churchAccessUser.idUser),
          )
          .leftJoin(churchAccess, eq(churchAccess.id, churchAccessUser.access))
          .where(whereCondition)
          .groupBy(
            churchUser.idUser,
            churchUser.nij,
            churchUser.callSign,
            churchUser.fullName,
            churchUser.phoneNumber,
            churchUser.wa,
            churchUser.sosialMedia,
            churchUser.guest,
            churchUser.guestFrom,
            churchUser.guestDesctiption,
            churchUser.createAt,
            churchUser.active,
          )
          .orderBy(desc(churchUser.nij))
          .limit(data.limit)
          .offset(offSet),

        db.select({ total: count() }).from(churchUser).where(whereCondition),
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
export const postAccessUser = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator((data: iPostAccessUser) => data)
  .handler(async ({ data }) => {
    const fnName = 'postAccessUser'
    const { db, pool } = createDb()
    try {
      const result = await db
        .insert(churchAccessUser)
        .values({
          idUser: data.idUser,
          access: data.access,
          createIdUser: data.createIdUser,
        })
        .returning({
          id: churchAccessUser.id,
          idUser: churchAccessUser.idUser,
          access: churchAccessUser.access,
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
export const deleteAccessUser = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator((data: iDelAccessUser) => data)
  .handler(async ({ data }) => {
    const fnName = 'deleteAccessUser'
    const { db, pool } = createDb()
    try {
      const transaction = await db.transaction(async (tx) => {
        const deleteResult = await tx
          .delete(churchAccessUser)
          .where(eq(churchAccessUser.id, data.id))
          .returning({
            id: churchAccessUser.id,
            access: churchAccessUser.access,
            idUser: churchAccessUser.idUser,
          })
        if (deleteResult.length === 0) {
          throw new Error('Delete FAILS !! Data Not Changes.')
        }
        const deletRecord = deleteResult[0]
        const [logEntry] = await tx
          .insert(churchLogActivity)
          .values({
            tableName: 'church_access_user',
            data: `ID:${data.id}`,
            actionOnTable: 'DELETE',
            actionDetail: `Delete ${deletRecord.access} is Delete`,
            createIdentity: String(data.createIdUser),
          })
          .returning({
            id: churchLogActivity.id,
          })
        return {
          deletedId: deletRecord.id,
          access: deletRecord.access,
          idUser: deletRecord.idUser,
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
