import type { iSearchPaggination } from '#/data/interface'
import { createServerFn } from '@tanstack/react-start'
import { createDb } from '#/db'
import { asc, eq, ilike, sql, or, desc, count } from 'drizzle-orm'
import {
  churchLogActivity,
  churchMinister,
  churchMinisterDetail,
  churchService,
} from '../schema'
import type {
  iDeleteMinister,
  iDisEnableMinister,
  iManajementMinister,
  iPatchMinister,
  iPostMinister,
  iVPatchMinister,
} from '#/data/interface/minister'
import { authMiddleware } from '#/lib/auth-middleware'
// import { broadcastToAll } from '#/lib/sse-registry'

// get minister - get minister for combo cox
export const getMinister = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .handler(
    async () => {
      const fnName = 'getMinister'
      const { db, pool } = createDb()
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
      } finally {
        await pool.end()
      }
    },
  )
// getMinisterGroup - get user for table view
export const getMinisterGroup = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator((data: iSearchPaggination) => data)
  .handler(async ({ data }) => {
    const fnName = 'getMinisterGroup'
    const { db, pool } = createDb()
    try {
      const offSet = (data.page - 1) * data.limit
      const whereCondition = or(
        ilike(churchMinister.name, `%${data.search || ''}%`),
        ilike(churchMinister.description, `%${data.search || ''}%`),
        !isNaN(Number(data.search)) && data.search !== ''
          ? eq(churchMinister.id, Number(data.search))
          : undefined,
      )
      const [result, totalResult] = await Promise.all([
        db
          .select({
            id: churchMinister.id,
            name: churchMinister.name,
            description: churchMinister.description,
            createIdUser: churchMinister.createIdUser,
            createAt: sql<string>`TO_CHAR(${churchMinister.createAt}, 'DD Month YYY HH24:MI')`,
            active: churchMinister.active,
          })
          .from(churchMinister)
          .where(whereCondition)
          .orderBy(desc(churchMinister.name))
          .limit(data.limit)
          .offset(offSet),

        db
          .select({ total: count() })
          .from(churchMinister)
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

// post User - this will be use as new Register- or Singup
export const postMinister = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator((data: iPostMinister) => data)
  .handler(async ({ data }) => {
    const fnName = 'postMinister'
    const { db, pool } = createDb()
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
    } finally {
      await pool.end()
    }
  })

// patch Minister
export const patchMinister = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator((data: iPatchMinister) => data)
  .handler(async ({ data }) => {
    const fnName = 'patchMinister'
    const { db, pool } = createDb()
    try {
      const updateData: iVPatchMinister = {}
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
          .update(churchMinister)
          .set(updateData)
          .where(eq(churchMinister.id, data.id))
          .returning({
            id: churchMinister.id,
            name: churchMinister.name,
            description: churchMinister.description,
            active: churchMinister.active,
          })
        if (patchResult.length === 0) {
          throw new Error('Update FAILS !! Data Not Changes.')
        }
        const patchRecord = patchResult[0]

        const [logEntry] = await tx
          .insert(churchLogActivity)
          .values({
            tableName: 'church_minister',
            data: `ID:${data.id}`,
            actionOnTable: 'PATCH',
            actionDetail: `Patch ${logDetail.join('; ')}`,
            createIdentity: String(data.createIdUser),
          })
          .returning({ id: churchLogActivity.id })

        return {
          updaterId: patchRecord.id,
          name: patchRecord.name,
          description: patchRecord.description,
          active: patchRecord.active,
          logId: logEntry.id,
        }
      })
      return { success: true, data: transaction, error: null }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      console.log(`PATCH ${fnName} Error: `, message)
      return { success: false, data: [], error: message }
    } finally {
      await pool.end()
    }
  })

// disEnableMinister
export const disEnableMinister = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator((data: iDisEnableMinister) => data)
  .handler(async ({ data }) => {
    const fnName = 'disEnableMinister'
    const { db, pool } = createDb()
    try {
      const updateData = !data.active

      const transaction = await db.transaction(async (tx) => {
        const disEnableResult = await tx
          .update(churchMinister)
          .set({
            active: updateData,
          })
          .where(eq(churchMinister.id, data.id))
          .returning({
            id: churchMinister.id,
            name: churchMinister.name,
            description: churchMinister.description,
            active: churchMinister.active,
          })
        if (disEnableResult.length === 0) {
          throw new Error('DisEnable FAILS !! Data Not Changes.')
        }
        const disEnableRecord = disEnableResult[0]
        const logDetail = data.active
          ? `App ${disEnableRecord.id} - ${disEnableRecord.name} is Disable`
          : `App ${disEnableRecord.id} - ${disEnableRecord.name} is Enable`

        const [logEntry] = await tx
          .insert(churchLogActivity)
          .values({
            tableName: 'church_minister',
            data: `ID:${data.id}`,
            actionOnTable: 'DISENABLE',
            actionDetail: `DisEnable  active ${logDetail}`,
            createIdentity: String(data.createIdUser),
          })
          .returning({ id: churchLogActivity.id })

        return {
          updaterId: disEnableRecord.id,
          name: disEnableRecord.name,
          description: disEnableRecord.description,
          active: disEnableRecord.active,
          logId: logEntry.id,
        }
      })
      return { success: true, data: transaction, error: null }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      console.log(`DISENABLE ${fnName} Error: `, message)
      return { success: false, data: [], error: message }
    } finally {
      await pool.end()
    }
  })

// getRelationMinister to know how many groups user already join
export const getRelationMinister = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator((data: number) => data)
  .handler(async ({ data }) => {
    const fnName = 'getRelationMinister'
    const { db, pool } = createDb()
    try {
      const whereCondition = eq(churchMinister.id, data)

      const [result, totalResult] = await Promise.all([
        db
          .select({
            ministerId: churchMinister.id,
            ministerName: churchMinister.name,
            ministerDetail: sql<iManajementMinister>`COALESCE(
              jsonb_agg(
                DISTINCT jsonb_build_object(
                    'ministerDetailId','${churchMinisterDetail.id}'
                    'serviceId','${churchMinisterDetail.service}'
                    'serviceName','${churchService.name}'
                ) FILTER (WHERE ${churchMinisterDetail.id} IS NOT NULL)
              ),'[]'::jsonb
            )`,
          })
          .from(churchMinister)
          .leftJoin(
            churchMinisterDetail,
            eq(churchMinisterDetail.minister, churchMinister.id),
          )
          .leftJoin(
            churchService,
            eq(churchMinisterDetail.service, churchService.id),
          )
          .where(whereCondition)
          .groupBy(churchMinister.id),
        db
          .select({
            total: count(churchMinisterDetail.id),
          })
          .from(churchMinister)
          .leftJoin(
            churchMinisterDetail,
            eq(churchMinisterDetail.minister, churchMinister.id),
          )
          .leftJoin(
            churchService,
            eq(churchMinisterDetail.service, churchService.id),
          )
          .where(whereCondition)
          .groupBy(churchMinister.id),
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
      return { success: false, data: [], error: message }
    } finally {
      await pool.end()
    }
  })

// deleteMinister
export const deleteMinister = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator((data: iDeleteMinister) => data)
  .handler(async ({ data }) => {
    const fnName = 'deleteMinister'
    const { db, pool } = createDb()
    try {
      const transaction = await db.transaction(async (tx) => {
        const deleteResult = await tx
          .delete(churchMinister)
          .where(eq(churchMinister.id, data.id))
          .returning({
            id: churchMinister.id,
            name: churchMinister.name,
            description: churchMinister.description,
          })
        if (deleteResult.length === 0) {
          throw new Error('Delete FAILS !! Data Not Changes.')
        }
        const deleteRecord = deleteResult[0]
        const logDetail = `App ${deleteRecord.id} - ${deleteRecord.name} is Deleted`

        const [logEntry] = await tx
          .insert(churchLogActivity)
          .values({
            tableName: 'church_minister',
            data: `ID:${data.id}`,
            actionOnTable: 'DELETE',
            actionDetail: `Delete ${logDetail}`,
            createIdentity: String(data.createIdUser),
          })
          .returning({ id: churchLogActivity.id })

        return {
          deleteId: deleteRecord.id,
          name: deleteRecord.name,
          description: deleteRecord.description,
          logId: logEntry.id,
        }
      })
      return { success: true, data: transaction, error: null }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      console.log(`DEL ${fnName} Error: `, message)
      return { success: false, data: [], error: message }
    } finally {
      await pool.end()
    }
  })
