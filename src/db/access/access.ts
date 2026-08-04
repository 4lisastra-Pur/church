import type { iSearchPaggination } from '#/data/interface'
import { createServerFn } from '@tanstack/react-start'
import { createDb } from '#/db'
import { asc, eq, ilike, sql, or, desc, count, and } from 'drizzle-orm'
import type {
  iDelAccess,
  iDisEnableAccess,
  iPatchAccess,
  iPostAccess,
  iVPatchAccess,
} from '#/data/interface/access'
import {
  churchAccess,
  churchAccessUser,
  churchLogActivity,
  churchUser,
} from '../schema'
import { authMiddleware } from '#/lib/auth-middleware'
// import { broadcastToAll } from '#/lib/sse-registry'

// get access - get access for combo box
export const getAccess = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .handler(async () => {
    const fnName = 'getAccess'
    const { db, pool } = createDb()
    try {
      const result = await db
        .select({
          id: churchAccess.id,
          name: churchAccess.name,
          description: churchAccess.description,
        })
        .from(churchAccess)
        .where(eq(churchAccess.active, true))
        .orderBy(asc(churchAccess.name))
      return { success: true, data: result, error: null }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      console.log(`GET ${fnName} Error: `, message)
      return { success: false, data: [], error: message }
    } finally {
      await pool.end()
    }
  })

// get access group - get access for table view
export const getAccessGroup = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .validator((data: iSearchPaggination) => data)
  .handler(async ({ data }) => {
    const fnName = 'getAccessGroup'
    const { db, pool } = createDb()
    try {
      const offSet = (data.page - 1) * data.limit
      const whereCondition = or(
        ilike(churchAccess.name, `%${data.search || ''}%`),
        ilike(churchAccess.description, `%${data.search || ''}%`),
        !isNaN(Number(data.search)) && data.search !== ''
          ? eq(churchAccess.id, Number(data.search))
          : undefined,
      )
      const [result, totalResult] = await Promise.all([
        db
          .select({
            id: churchAccess.id,
            name: churchAccess.name,
            description: churchAccess.description,
            createAt: sql<string>`TO_CHAR(${churchAccess.createAt}, 'DD Month YYYY HH24:MI')`,
            active: churchAccess.active,
          })
          .from(churchAccess)
          .where(whereCondition)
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
export const postAccess = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator((data: iPostAccess) => data)
  .handler(async ({ data }) => {
    const fnName = 'postAccess'
    const { db, pool } = createDb()
    try {
      const result = await db
        .insert(churchAccess)
        .values({
          name: data.name,
          description: data.description,
          createIdUser: data.createIdUser,
        })
        .returning({
          id: churchAccess.id,
          name: churchAccess.name,
          description: churchAccess.description,
        })
      return {
        success: true,
        data: result[0],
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

// patch access
export const patchAccess = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator((data: iPatchAccess) => data)
  .handler(async ({ data }) => {
    const fnName = 'patchAccess'
    const { db, pool } = createDb()
    try {
      const updateData: iVPatchAccess = {}
      const logDetail: string[] = []
      if (data.oldName !== data.newName) {
        updateData.name = data.newName
        logDetail.push(`Name changed from ${data.oldName} to ${data.newName}`)
      }
      if (data.oldDescription !== data.newDescription) {
        updateData.description = data.newDescription
        logDetail.push(
          `Description changed from ${data.oldDescription} to ${data.newDescription}`,
        )
      }
      if (Object.keys(updateData).length === 0) {
        throw new Error('Update FAILS !! Data Not Changes.')
      }

      const transaction = await db.transaction(async (tx) => {
        const patchResult = await tx
          .update(churchAccess)
          .set(updateData)
          .where(eq(churchAccess.id, data.id))
          .returning({
            id: churchAccess.id,
            name: churchAccess.name,
            description: churchAccess.description,
          })

        if (patchResult.length === 0) {
          throw new Error('Patch FAILS !! Data Not Changes.')
        }
        const patchRecord = patchResult[0]
        const [logEntry] = await tx
          .insert(churchLogActivity)
          .values({
            tableName: 'church_access',
            data: `ID:${data.id}`,
            actionOnTable: 'PATCH',
            actionDetail: `PATCH ${logDetail.join('; ')}`,
            createIdentity: String(data.createIdUser),
          })
          .returning({
            id: churchLogActivity.id,
          })

        return {
          updaterId: patchRecord.id,
          name: patchRecord.name,
          description: patchRecord.description,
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
      console.log(`PATCH ${fnName} Error: `, message)
      return { success: false, data: [], error: message }
    } finally {
      await pool.end()
    }
  })

// disEnable access
export const disEnableAccess = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator((data: iDisEnableAccess) => data)
  .handler(async ({ data }) => {
    const fnName = 'disEnableAccess'
    const { db, pool } = createDb()
    try {
      const updateData = !data.active

      const transaction = await db.transaction(async (tx) => {
        const disEnableResult = await tx
          .update(churchAccess)
          .set({ active: updateData })
          .where(eq(churchAccess.id, data.id))
          .returning({
            id: churchAccess.id,
            name: churchAccess.name,
            description: churchAccess.description,
            active: churchAccess.active,
          })
        if (disEnableResult.length === 0) {
          throw new Error('DisEnable FAILS !! Data Not Changes.')
        }
        const disEnableRecord = disEnableResult[0]
        const logDetail = data.active
          ? `App ${disEnableRecord.name} - ${disEnableRecord.description} is Disable`
          : `App ${disEnableRecord.name} - ${disEnableRecord.description} is Enable`

        const [logEntry] = await tx
          .insert(churchLogActivity)
          .values({
            tableName: 'church_access',
            data: `ID:${data.id}`,
            actionOnTable: 'DISENABLE',
            actionDetail: `DisEnable  active ${logDetail}`,
            createIdentity: String(data.createIdUser),
          })
          .returning({
            id: churchLogActivity.id,
          })

        return {
          updaterId: disEnableRecord.id,
          name: disEnableRecord.name,
          description: disEnableRecord.description,
          active: disEnableRecord.active,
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
      console.log(`PUT ${fnName} Error: `, message)
      return { success: false, data: [], error: message }
    } finally {
      await pool.end()
    }
  })

// get access realation - it for check who use this access, result is show who use this access on user, this data show before dialog delete
export const getRelationAccess = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .validator((data: number) => data)
  .handler(async ({ data: accessId }) => {
    const fnName = 'getRelationAccess'
    const { db, pool } = createDb()
    try {
      const whereCondition = eq(churchAccessUser.access, accessId)
      const [result, totalResult] = await Promise.all([
        db
          .select({
            accessUserId: churchAccessUser.id,
            UserId: churchAccessUser.idUser,
            callSign: churchUser.callSign,
            fullname: churchUser.fullName,
          })
          .from(churchAccessUser)
          .leftJoin(churchUser, eq(churchAccessUser.idUser, churchUser.idUser))
          .where(whereCondition),
        db
          .select({ total: count() })
          .from(churchAccessUser)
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

// delete access - permanen delete access
export const deleteAccess = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator((data: iDelAccess) => data)
  .handler(async ({ data }) => {
    const fnName = 'deleteAccess'
    const { db, pool } = createDb()
    try {
      const transaction = await db.transaction(async (tx) => {
        const deleteResult = await tx
          .delete(churchAccess)
          .where(
            and(eq(churchAccess.id, data.id), eq(churchAccess.active, false)),
          )
          .returning({
            id: churchAccess.id,
            name: churchAccess.name,
            description: churchAccess.description,
          })
        if (deleteResult.length === 0) {
          throw new Error('Delete FAILS !! Data Not Changes.')
        }
        const deletRecord = deleteResult[0]
        const [logEntry] = await tx
          .insert(churchLogActivity)
          .values({
            tableName: 'church_access',
            data: `ID:${data.id}`,
            actionOnTable: 'DELETE',
            actionDetail: `Delete ${deletRecord.name} - ${deletRecord.description} is Delete`,
            createIdentity: String(data.createIdUser),
          })
          .returning({
            id: churchLogActivity.id,
          })
        return {
          deletedId: deletRecord.id,
          name: deletRecord.name,
          description: deletRecord.description,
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
