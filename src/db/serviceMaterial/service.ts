import type { iSearchPaggination } from '#/data/interface'
import { createServerFn } from '@tanstack/react-start'
import { createDb } from '#/db'
import {
  asc,
  eq,
  ilike,
  sql,
  or,
  desc,
  count,
  and,
  countDistinct,
} from 'drizzle-orm'
import {
  churchLogActivity,
  churchMinister,
  churchMinisterDetail,
  churchService,
  churchServiceSceduleDetail,
} from '#/db/schema'
import type {
  iDeleteService,
  iDisEnableService,
  iManajementMinister,
  iManajementServiceScedule,
  iPatchService,
  iPostService,
  iVPatchService,
} from '#/data/interface/service'
import { authMiddleware } from '#/lib/auth-middleware'

// import { broadcastToAll } from '#/lib/sse-registry'

// getService - get Service for combo cox
export const getService = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .handler(
    async () => {
      const fnName = 'getService'
      const { db, pool } = createDb()
      try {
        const result = await db
          .select({
            id: churchService.id,
            name: churchService.name,
            description: churchService.desctiption,
            worshipSceduleDay: churchService.worshipSceduleDay,
            worshipSceduleTime: churchService.worshipSceduleTime,
          })
          .from(churchService)
          .where(eq(churchService.active, true))
          .orderBy(asc(churchService.name))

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
// getServiceGroup - get user for table view
export const getServiceGroup = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .validator((data: iSearchPaggination) => data)
  .handler(async ({ data }) => {
    const fnName = 'getServiceGroup'
    const { db, pool } = createDb()
    try {
      const offSet = (data.page - 1) * data.limit
      const whereCondition = or(
        ilike(churchService.name, `%${data.search || ''}%`),
        ilike(churchService.worshipSceduleDay, `%${data.search || ''}%`),
        ilike(churchService.worshipSceduleTime, `%${data.search || ''}%`),
        !isNaN(Number(data.search)) && data.search !== ''
          ? eq(churchService.id, Number(data.search))
          : undefined,
      )
      const [result, totalResult] = await Promise.all([
        db
          .select({
            id: churchService.id,
            name: churchService.name,
            description: churchService.desctiption,
            worshipSceduleDay: churchService.worshipSceduleDay,
            worshipSceduleTime: churchService.worshipSceduleTime,
            createAt: sql<string>`TO_CHAR(${churchService.createAt}, 'DD Month YYY HH24:MI)`,
            active: churchService.active,
          })
          .from(churchService)
          .where(whereCondition)
          .orderBy(desc(churchService.name))
          .limit(data.limit)
          .offset(offSet),

        db.select({ total: count() }).from(churchService).where(whereCondition),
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

// post Service - insert new Service
export const postService = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator((data: iPostService) => data)
  .handler(async ({ data }) => {
    const fnName = 'postService'
    const { db, pool } = createDb()
    try {
      const result = await db
        .insert(churchService)
        .values({
          name: data.name,
          desctiption: data.desctiption,
          worshipSceduleDay: data.worshipSceduleDay,
          worshipSceduleTime: data.worshipSceduleTime,
          createIdUser: data.createIdUser,
        })
        .returning({
          id: churchService.id,
          name: churchService.name,
          desctiption: churchService.desctiption,
          worshipSceduleDay: churchService.worshipSceduleDay,
          worshipSceduleTime: churchService.worshipSceduleTime,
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

// patch Service
export const patchService = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator((data: iPatchService) => data)
  .handler(async ({ data }) => {
    const fnName = 'patchService'
    const { db, pool } = createDb()
    try {
      const updateData: iVPatchService = {}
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
      if (data.oldWorshipSceduleDay !== data.newWorshipSceduleDay) {
        updateData.worshipSceduleDay = data.newWorshipSceduleDay
        logDetail.push(
          `Worship Schedule Day changed from ${data.oldWorshipSceduleDay} to ${data.newWorshipSceduleDay}`,
        )
      }
      if (data.oldWorshipSceduleTime !== data.newWorshipSceduleTime) {
        updateData.worshipSceduleTime = data.newWorshipSceduleTime
        logDetail.push(
          `Worship Schedule Time changed from ${data.oldWorshipSceduleTime} to ${data.newWorshipSceduleTime}`,
        )
      }
      if (Object.keys(updateData).length === 0) {
        throw new Error('Update FAILS !! Data Not Changes.')
      }
      const transaction = await db.transaction(async (tx) => {
        const patchResult = await tx
          .update(churchService)
          .set(updateData)
          .where(eq(churchService.id, data.id))
          .returning({
            id: churchService.id,
            name: churchService.name,
            description: churchService.desctiption,
            worshipSceduleDay: churchService.worshipSceduleDay,
            worshipSceduleTime: churchService.worshipSceduleTime,
          })

        if (patchResult.length === 0) {
          throw new Error('Patch FAILS !! Data Not Changes.')
        }

        const patchRecord = patchResult[0]
        const [logEntry] = await tx
          .insert(churchLogActivity)
          .values({
            tableName: 'church_service',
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
          worshipSceduleDay: patchRecord.worshipSceduleDay,
          worshipSceduleTime: patchRecord.worshipSceduleTime,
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

// disEnableService
export const disEnableService = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator((data: iDisEnableService) => data)
  .handler(async ({ data }) => {
    const fnName = 'disEnableService'
    const { db, pool } = createDb()
    try {
      const updateData = !data.active

      const transaction = await db.transaction(async (tx) => {
        const disEnableResult = await tx
          .update(churchService)
          .set({ active: updateData })
          .where(eq(churchService.id, data.id))
          .returning({
            id: churchService.id,
            name: churchService.name,
            description: churchService.desctiption,
            worshipSceduleDay: churchService.worshipSceduleDay,
            worshipSceduleTime: churchService.worshipSceduleTime,
            active: churchService.active,
          })

        const disEnableRecord = disEnableResult[0]
        const logDetail = data.active
          ? `App ${disEnableRecord.name} - ${disEnableRecord.worshipSceduleDay}, ${disEnableRecord.worshipSceduleTime} is Disable`
          : `App ${disEnableRecord.name} - ${disEnableRecord.worshipSceduleDay}, ${disEnableRecord.worshipSceduleTime} is Enable`

        const [logEntry] = await tx
          .insert(churchLogActivity)
          .values({
            tableName: 'church_service',
            data: `ID:${data.id}`,
            actionOnTable: 'PATCH',
            actionDetail: `DisEnable ${logDetail}`,
            createIdentity: String(data.createIdUser),
          })
          .returning({
            id: churchLogActivity.id,
          })

        return {
          updaterId: disEnableRecord.id,
          name: disEnableRecord.name,
          description: disEnableRecord.description,
          worshipSceduleDay: disEnableRecord.worshipSceduleDay,
          worshipSceduleTime: disEnableRecord.worshipSceduleTime,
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
      console.log(`PATCH ${fnName} Error: `, message)
      return { success: false, data: [], error: message }
    } finally {
      await pool.end()
    }
  })

// getRelationService to know how many groups user already join
export const getRelationService = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator((data: number) => data)
  .handler(async ({ data }) => {
    const fnName = 'getRelationService'
    const { db, pool } = createDb()
    try {
      const whereCondition = eq(churchService.id, data)
      const [result, totalResult] = await Promise.all([
        db
          .select({
            id: churchService.id,
            name: churchService.name,
            description: churchService.desctiption,
            worshipSceduleDay: churchService.worshipSceduleDay,
            worshipSceduleTime: churchService.worshipSceduleTime,
            Minister: sql<iManajementMinister>`COALESCE(
              jsonb_agg(
                DISTINCT jsonb_build_object(
                    'serviceDetailId','${churchMinisterDetail.id}',
                    'serviceId','${churchMinisterDetail.service}',
                    'serviceName','${churchService.name}',
                    'ministerId','${churchMinisterDetail.minister}',
                    'ministerName','${churchMinister.name}',
                )
              )
            )`,
            hasScedule: sql<iManajementServiceScedule>`COALESCE(
              jsonb_agg(
                DISTINCT jsonb_build_object(
                  'sceduleId','${churchServiceSceduleDetail.id}',
                  'serviceId','${churchService.name}',
                  'scedule',COALESCE(TO_CHAR(${churchServiceSceduleDetail.scedule}, 'DD Month YYYY HH24:MI'), 'N/A')
                )
              )
            )`,
          })
          .from(churchService)
          .leftJoin(
            churchServiceSceduleDetail,
            eq(churchService.id, churchServiceSceduleDetail.service),
          )
          .leftJoin(
            churchMinisterDetail,
            eq(churchMinisterDetail.service, churchService.id),
          )
          .leftJoin(
            churchMinister,
            eq(churchMinister.id, churchMinisterDetail.minister),
          )
          .where(whereCondition)
          .groupBy(churchService.id),

        db
          .select({
            totalScedule: countDistinct(churchServiceSceduleDetail.id),
            totalMinisters: countDistinct(churchMinisterDetail.id),
          })
          .from(churchService)
          .leftJoin(
            churchServiceSceduleDetail,
            eq(churchService.id, churchServiceSceduleDetail.service),
          )
          .leftJoin(
            churchMinisterDetail,
            eq(churchMinisterDetail.service, churchService.id),
          )
          .where(whereCondition),
      ])
      const totalScedule = totalResult[0]?.totalScedule ?? 0
      const totalMinister = totalResult[0]?.totalMinisters ?? 0
      return {
        success: true,
        data: result,
        total: totalScedule + totalMinister,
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

// deleteService
export const deleteService = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator((data: iDeleteService) => data)
  .handler(async ({ data }) => {
    const fnName = 'deleteService'
    const { db, pool } = createDb()
    try {
      const transaction = await db.transaction(async (tx) => {
        const deleteResult = await tx
          .delete(churchService)
          .where(
            and(eq(churchService.id, data.id), eq(churchService.active, false)),
          )
          .returning({
            id: churchService.id,
            name: churchService.name,
            description: churchService.desctiption,
            worshipSceduleDay: churchService.worshipSceduleDay,
            worshipSceduleTime: churchService.worshipSceduleTime,
          })
        if (deleteResult.length === 0) {
          throw new Error('Delete FAILS !! Data Not Changes.')
        }
        const deleteRecord = deleteResult[0]

        const [logEntry] = await tx
          .insert(churchLogActivity)
          .values({
            tableName: 'church_service',
            data: `ID:${data.id}`,
            actionOnTable: 'DELETE',
            actionDetail: `Delete ${deleteRecord.name} -${deleteRecord.worshipSceduleDay}, ${deleteRecord.worshipSceduleTime} `,
            createIdentity: String(data.createIdUser),
          })
          .returning({
            id: churchLogActivity.id,
          })

        return {
          updaterId: deleteRecord.id,
          name: deleteRecord.name,
          description: deleteRecord.description,
          worshipSceduleDay: deleteRecord.worshipSceduleDay,
          worshipSceduleTime: deleteRecord.worshipSceduleTime,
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
