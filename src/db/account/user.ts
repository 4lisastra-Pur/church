import type { iSearchPaggination } from '#/data/interface'
import { createServerFn } from '@tanstack/react-start'
import { createDb } from '#/db'
import { asc, eq, ilike, sql, or, desc, count, and } from 'drizzle-orm'
import type {
  iDeleteUser,
  iDisEnableUser,
  iManajementMinisterUser,
  iManajementServiceSceduleUser,
  iPatchUserByAdmin,
  iPostUser,
  iVPatchUserBySelf,
  iVPathUserByAdmin,
} from '#/data/interface/user'
import {
  churchLogActivity,
  churchMinister,
  churchMinisterDetail,
  churchMinisterSchedule,
  churchService,
  churchServiceSceduleDetail,
  churchUser,
} from '../schema'
import { authMiddleware } from '#/lib/auth-middleware'
import { getRequest } from '@tanstack/react-start/server'
import { auth } from '#/lib/auth'
// import { broadcastToAll } from '#/lib/sse-registry'

// get user - get user for combo cox
export const getUser = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .handler(async () => {
    const fnName = 'getUser'
    const { db, pool } = createDb()
    try {
      const result = await db
        .select({
          id: churchUser.idUser,
          nij: churchUser.nij,
          callSign: churchUser.callSign,
          fullName: churchUser.fullName,
          addres: churchUser.addres,
          phoneNumber: churchUser.phoneNumber,
          sosialMedia: churchUser.sosialMedia,
        })
        .from(churchUser)
        .where(eq(churchUser.active, true))
        .orderBy(asc(churchUser.nij))
      return { success: true, data: result, error: null }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      console.log(`GET ${fnName} Error: `, message)
      return { success: false, data: [], error: message }
    } finally {
      await pool.end()
    }
  })

// get User Group - get user for table view
export const getUserGroup = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .validator((data: iSearchPaggination) => data)
  .handler(async ({ data }) => {
    const fnName = 'getUserGroup'
    const { db, pool } = createDb()
    try {
      const offSet = (data.page - 1) * data.limit
      const whereCondition = or(
        ilike(churchUser.callSign, `%${data.search || ''}%`),
        ilike(churchUser.fullName, `%${data.search || ''}%`),
        ilike(churchUser.addres, `%${data.search || ''}%`),
        ilike(churchUser.guestFrom, `%${data.search || ''}%`),
        !isNaN(Number(data.search)) && data.search !== ''
          ? eq(churchUser.idUser, Number(data.search))
          : undefined,
      )
      const [result, totalResult] = await Promise.all([
        db
          .select({
            idUser: churchUser.idUser,
            nij: churchUser.nij,
            callSign: churchUser.callSign,
            fullName: churchUser.fullName,
            addres: churchUser.addres,
            phoneNumber: churchUser.phoneNumber,
            sosialMedia: churchUser.sosialMedia,
            guest: churchUser.guest,
            guestFrom: churchUser.guestFrom,
            guestDesctiption: churchUser.guestDesctiption,
            createIdUser: churchUser.createIdUser,
            createAt: sql<string>`TO_CHAR(${churchUser.createAt}, 'DD Month YYY HH24:MI)`,
            active: churchUser.active,
          })
          .from(churchUser)
          .where(whereCondition)
          .orderBy(desc(churchUser.fullName))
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

/**
 * Helper function to generate a unique NIJ with format:
 * YYYYMMDD + Gender (M/F) + 6-digit Hex Counter (e.g., 20250204F00000A)
 * Checks database for uniqueness until an available random Hex NIJ is found.
 */
export async function generateUniqueNij(
  gender: string = 'F',
  dateInput?: string | Date,
  dbInstance?: ReturnType<typeof createDb>['db'],
): Promise<string> {
  const date = dateInput ? new Date(dateInput) : new Date()
  const year = date.getFullYear().toString()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const g = (gender || 'F').toUpperCase().charAt(0)
  const prefix = `${year}${month}${day}${g}`

  let isUnique = false
  let generatedNij = ''
  let attempts = 0
  const maxAttempts = 10

  const database = dbInstance ?? createDb().db

  while (!isUnique && attempts < maxAttempts) {
    attempts++
    // Generate 6-digit uppercase hex (000000 to FFFFFF)
    const randomHex = Math.floor(Math.random() * 0x1000000)
      .toString(16)
      .toUpperCase()
      .padStart(6, '0')

    generatedNij = `${prefix}${randomHex}`

    // Check if NIJ exists in churchUser table
    const existing = await database
      .select({ nij: churchUser.nij })
      .from(churchUser)
      .where(eq(churchUser.nij, generatedNij))
      .limit(1)

    if (existing.length === 0) {
      isUnique = true
    }
  }

  if (!isUnique) {
    throw new Error('Failed to generate a unique NIJ after multiple attempts.')
  }

  return generatedNij
}

// post User - this will be use as new Register- or Singup
export const postUser = createServerFn({ method: 'POST' })
  //no middleware because it not need to login to add user (registration)
  .validator((data: iPostUser) => data)
  .handler(async ({ data }) => {
    const fnName = 'postUser'
    const { db, pool } = createDb()
    try {
      // Auto-generate NIJ using getNextNij logic if data.nij is not provided or empty
      const nij = await generateUniqueNij(
        data.gender || 'F',
        data.dateBirt ? new Date(data.dateBirt) : new Date(),
        db,
      )

      const result = await db
        .insert(churchUser)
        .values({
          nij,
          callSign: data.callSign,
          fullName: data.fullName,
          gender: data.gender,
          dateBirt: data.dateBirt,
          placeBirt: data.placeBirt,
          addres: data.addres,
          email: data.email,
          phoneNumber: data.phoneNumber,
          wa: data.wa,
          sosialMedia: data.sosialMedia,
          guest: data.guest,
          guestFrom: data.guestFrom,
          guestDesctiption: data.guestDesctiption,
          createIdUser: data.createIdUser,
        })
        .returning({
          idUser: churchUser.idUser,
          nij: churchUser.nij,
          fullName: churchUser.fullName,
          gender: churchUser.gender,
          dateBirt: churchUser.dateBirt,
          placeBirt: churchUser.placeBirt,
          addres: churchUser.addres,
          phoneNumber: churchUser.phoneNumber,
          wa: churchUser.wa,
          sosialMedia: churchUser.sosialMedia,
          guest: churchUser.guest,
          guestFrom: churchUser.guestFrom,
          guestDesctiption: churchUser.guestDesctiption,
          createIdUser: churchUser.createIdUser,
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

// patchUserByAdmin - this for change user data for admin Only
export const patchUserByAdmin = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator((data: iPatchUserByAdmin) => data)
  .handler(async ({ data }) => {
    const fnName = 'patchUserByAdmin'
    const { db, pool } = createDb()
    try {
      const updateData: iVPathUserByAdmin = {}
      const logDetail: string[] = []
      if (data.oldCallSign !== data.newCallSign) {
        updateData.callSign = data.newCallSign
        logDetail.push(
          `Call Sign changed from ${data.oldCallSign} to ${data.newCallSign}`,
        )
      }
      if (data.oldFullName !== data.newFullName) {
        updateData.fullName = data.newFullName
        logDetail.push(
          `Full Name changed from ${data.oldFullName} to ${data.newFullName}`,
        )
      }
      if (data.oldGender !== data.newGender) {
        updateData.gender = data.newGender
        logDetail.push(
          `Gender changed from ${data.oldGender} to ${data.newGender}`,
        )
      }
      if (data.oldDateBirt !== data.newDateBirt) {
        updateData.dateBirt = data.newDateBirt
        logDetail.push(
          `Date of Birth changed from ${data.oldDateBirt} to ${data.newDateBirt}`,
        )
      }
      if (data.oldPlaceBirt !== data.newPlaceBirt) {
        updateData.placeBirt = data.newPlaceBirt
        logDetail.push(
          `Place of Birth changed from ${data.oldPlaceBirt} to ${data.newPlaceBirt}`,
        )
      }
      if (data.oldAddres !== data.newAddres) {
        updateData.addres = data.newAddres
        logDetail.push(
          `Address changed from ${data.oldAddres} to ${data.newAddres}`,
        )
      }
      if (data.oldPhoneNumber !== data.newPhoneNumber) {
        updateData.phoneNumber = data.newPhoneNumber
        logDetail.push(
          `Phone Number changed from ${data.oldPhoneNumber} to ${data.newPhoneNumber}`,
        )
      }
      if (data.oldWa !== data.newWa) {
        updateData.wa = data.newWa
        logDetail.push(`WA changed from ${data.oldWa} to ${data.newWa}`)
      }
      if (data.oldSosialMedia !== data.newSosialMedia) {
        updateData.sosialMedia = data.newSosialMedia
        logDetail.push(
          `Sosial Media changed from ${data.oldSosialMedia} to ${data.newSosialMedia}`,
        )
      }
      if (data.oldGuest !== data.newGuest) {
        updateData.guest = data.newGuest
        logDetail.push(
          `Guest changed from ${data.oldGuest} to ${data.newGuest}`,
        )
      }
      if (data.oldGuestFrom !== data.newGuestFrom) {
        updateData.guestFrom = data.newGuestFrom
        logDetail.push(
          `Guest From changed from ${data.oldGuestFrom} to ${data.newGuestFrom}`,
        )
      }
      if (data.oldGuestDesctiption !== data.newGuestDesctiption) {
        updateData.guestDesctiption = data.newGuestDesctiption
        logDetail.push(
          `Guest Description changed from ${data.oldGuestDesctiption} to ${data.newGuestDesctiption}`,
        )
      }
      if (Object.keys(updateData).length === 0) {
        throw new Error('Update FAILS !! Data Not Changes.')
      }
      const transaction = await db.transaction(async (tx) => {
        const patchResult = await tx
          .update(churchUser)
          .set(updateData)
          .where(eq(churchUser.idUser, data.idUser))
          .returning({
            idUser: churchUser.idUser,
            nij: churchUser.nij,
            fullName: churchUser.fullName,
            gender: churchUser.gender,
            dateBirt: churchUser.dateBirt,
            placeBirt: churchUser.placeBirt,
            addres: churchUser.addres,
            phoneNumber: churchUser.phoneNumber,
            wa: churchUser.wa,
            sosialMedia: churchUser.sosialMedia,
            guest: churchUser.guest,
            guestFrom: churchUser.guestFrom,
            guestDesctiption: churchUser.guestDesctiption,
          })

        if (patchResult.length === 0) {
          throw new Error('Patch FAILS !! Data Not Changes.')
        }
        const patchRecord = patchResult[0]
        const [logEntry] = await tx
          .insert(churchLogActivity)
          .values({
            tableName: 'church_user',
            data: `ID:${data.idUser}`,
            actionOnTable: 'PATCH',
            actionDetail: `PATCH ${logDetail.join('; ')}`,
            createIdentity: String(data.createIdUser),
          })
          .returning({
            id: churchLogActivity.id,
          })

        return {
          updaterId: patchRecord.idUser,
          nij: patchRecord.nij,
          fullName: patchRecord.fullName,
          gender: patchRecord.gender,
          dateBirt: patchRecord.dateBirt,
          placeBirt: patchRecord.placeBirt,
          addres: patchRecord.addres,
          phoneNumber: patchRecord.phoneNumber,
          wa: patchRecord.wa,
          sosialMedia: patchRecord.sosialMedia,
          guest: patchRecord.guest,
          guestFrom: patchRecord.guestFrom,
          guestDesctiption: patchRecord.guestDesctiption,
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

// patchUserBySelf - this for change user data for self
export const patchUserBySelf = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator((data: iPatchUserByAdmin) => data)
  .handler(async ({ data }) => {
    const fnName = 'patchUserBySelf'
    const { db, pool } = createDb()
    try {
      const updateData: iVPatchUserBySelf = {}
      const logDetail: string[] = []
      if (data.oldCallSign !== data.newCallSign) {
        updateData.callSign = data.newCallSign
        logDetail.push(
          `Call Sign changed from ${data.oldCallSign} to ${data.newCallSign}`,
        )
      }
      if (data.oldFullName !== data.newFullName) {
        updateData.fullName = data.newFullName
        logDetail.push(
          `Full Name changed from ${data.oldFullName} to ${data.newFullName}`,
        )
      }
      if (data.oldGender !== data.newGender) {
        updateData.gender = data.newGender
        logDetail.push(
          `Gender changed from ${data.oldGender} to ${data.newGender}`,
        )
      }
      if (data.oldDateBirt !== data.newDateBirt) {
        updateData.dateBirt = data.newDateBirt
        logDetail.push(
          `Date of Birth changed from ${data.oldDateBirt} to ${data.newDateBirt}`,
        )
      }
      if (data.oldPlaceBirt !== data.newPlaceBirt) {
        updateData.placeBirt = data.newPlaceBirt
        logDetail.push(
          `Place of Birth changed from ${data.oldPlaceBirt} to ${data.newPlaceBirt}`,
        )
      }
      if (data.oldAddres !== data.newAddres) {
        updateData.addres = data.newAddres
        logDetail.push(
          `Address changed from ${data.oldAddres} to ${data.newAddres}`,
        )
      }
      if (data.oldPhoneNumber !== data.newPhoneNumber) {
        updateData.phoneNumber = data.newPhoneNumber
        logDetail.push(
          `Phone Number changed from ${data.oldPhoneNumber} to ${data.newPhoneNumber}`,
        )
      }
      if (data.oldWa !== data.newWa) {
        updateData.wa = data.newWa
        logDetail.push(`WA changed from ${data.oldWa} to ${data.newWa}`)
      }
      if (data.oldSosialMedia !== data.newSosialMedia) {
        updateData.sosialMedia = data.newSosialMedia
        logDetail.push(
          `Sosial Media changed from ${data.oldSosialMedia} to ${data.newSosialMedia}`,
        )
      }
      if (Object.keys(updateData).length === 0) {
        throw new Error('Update FAILS !! Data Not Changes.')
      }
      const transaction = await db.transaction(async (tx) => {
        const patchResult = await tx
          .update(churchUser)
          .set(updateData)
          .where(eq(churchUser.idUser, data.idUser))
          .returning({
            idUser: churchUser.idUser,
            nij: churchUser.nij,
            fullName: churchUser.fullName,
            gender: churchUser.gender,
            dateBirt: churchUser.dateBirt,
            placeBirt: churchUser.placeBirt,
            addres: churchUser.addres,
            phoneNumber: churchUser.phoneNumber,
            wa: churchUser.wa,
            sosialMedia: churchUser.sosialMedia,
          })

        if (patchResult.length === 0) {
          throw new Error('Patch FAILS !! Data Not Changes.')
        }
        const patchRecord = patchResult[0]
        const [logEntry] = await tx
          .insert(churchLogActivity)
          .values({
            tableName: 'church_user',
            data: `ID:${data.idUser}`,
            actionOnTable: 'PATCH',
            actionDetail: `PATCH ${logDetail.join('; ')}`,
            createIdentity: String(data.createIdUser),
          })
          .returning({
            id: churchLogActivity.id,
          })

        return {
          updaterId: patchRecord.idUser,
          nij: patchRecord.nij,
          fullName: patchRecord.fullName,
          gender: patchRecord.gender,
          dateBirt: patchRecord.dateBirt,
          placeBirt: patchRecord.placeBirt,
          addres: patchRecord.addres,
          phoneNumber: patchRecord.phoneNumber,
          wa: patchRecord.wa,
          sosialMedia: patchRecord.sosialMedia,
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

// disEnableUser
export const disEnableUser = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator((data: iDisEnableUser) => data)
  .handler(async ({ data }) => {
    const fnName = 'disEnableUser'
    const { db, pool } = createDb()
    try {
      const updateData = !data.active

      const transaction = await db.transaction(async (tx) => {
        const disEnableResult = await tx
          .update(churchUser)
          .set({ active: updateData })
          .where(eq(churchUser.idUser, data.id))
          .returning({
            id: churchUser.idUser,
            nij: churchUser.nij,
            fullName: churchUser.fullName,
            active: churchUser.active,
          })
        if (disEnableResult.length === 0) {
          throw new Error('DisEnable FAILS !! Data Not Changes.')
        }
        const disEnableRecord = disEnableResult[0]
        const logDetail = data.active
          ? `App ${disEnableRecord.nij} - ${disEnableRecord.fullName} is Disable`
          : `App ${disEnableRecord.nij} - ${disEnableRecord.fullName} is Enable`

        const [logEntry] = await tx
          .insert(churchLogActivity)
          .values({
            tableName: 'church_user',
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
          nij: disEnableRecord.nij,
          fullName: disEnableRecord.fullName,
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
      console.log(`DISENABLE ${fnName} Error: `, message)
      return { success: false, data: [], error: message }
    } finally {
      await pool.end()
    }
  })

// getRelationUser to know how many groups user already join
// so we know this user join ministry or not (check with ministy detail ) - use group by ministry
// he active or not join ministry (check with ministy scedule join service and service scedule detail)
export const getRelationUser = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .validator((data: number) => data)
  .handler(async ({ data }) => {
    const fnName = 'getRelationUser'
    const { db, pool } = createDb()
    try {
      const whereCondition = eq(churchUser.idUser, data)
      const [result, totalResult] = await Promise.all([
        db
          .select({
            id: churchUser.idUser,
            nij: churchUser.nij,
            fullName: churchUser.fullName,
            active: churchUser.active,
            minister: sql<iManajementMinisterUser>`COALESCE(
              jsonb_agg(
                DISTINCT jsonb_build_object(
                    'ministerDetailId',${churchMinisterDetail.id},
                    'ministerId',${churchMinisterDetail.minister},
                    'ministerName',${churchMinister.name},
                    'serviceId',${churchMinisterDetail.service},
                    'serviceName',${churchService.name},
                    'active',${churchMinisterDetail.active},
                    'joinDate',TO_CHAR(${churchMinisterDetail.createAt}, 'DD Month YYYY HH24:MI')
                )FILTER (WHERE ${churchMinisterDetail.id} IS NOT NULL),
              ),'[]'::jsonb
            )`,
            serviceScedule: sql<iManajementServiceSceduleUser>`COALESCE(
               jsonb_agg(
                DISTINCT jsonb_build_object(
                  'ministerSceduleId',${churchMinisterSchedule.id},
                  'serviceSceduleId',${churchServiceSceduleDetail.id},
                  'sceduleDate',TO_CHAR(${churchServiceSceduleDetail.scedule}, 'DD Month YYYY HH24:MI')
                )FILTER (WHERE ${churchMinisterSchedule.id} IS NOT NULL),
               ),'[]'::jsonb
            )`,
            firstJoin: sql<string>`COALESCE(MIN(TO_CHAR(${churchMinisterDetail.createAt}, 'DD Month YYYY HH24:MI')),'N/A')`,
            firstService: sql<string>`COALESCE(MIN(TO_CHAR(${churchServiceSceduleDetail.scedule}, 'DD Month YYYY HH24:MI')),'N/A')`,
            lastService: sql<string>`COALESCE(MAX(TO_CHAR(${churchServiceSceduleDetail.scedule}, 'DD Month YYYY HH24:MI')),'N/A')`,
          })
          .from(churchUser)
          // detail service Scedule
          .leftJoin(
            churchMinisterSchedule,
            eq(churchMinisterSchedule.idUser, churchUser.idUser),
          )
          .leftJoin(
            churchMinisterDetail,
            eq(churchMinisterSchedule.ministerDetail, churchMinisterDetail.id),
          )
          .leftJoin(
            churchServiceSceduleDetail,
            eq(
              churchServiceSceduleDetail.id,
              churchMinisterSchedule.serviceScedule,
            ),
          )
          // churchMinister
          .leftJoin(
            churchService,
            eq(churchService.id, churchMinisterDetail.service),
          )
          .leftJoin(
            churchMinister,
            eq(churchMinister.id, churchMinisterDetail.minister),
          )
          .where(whereCondition)
          .groupBy(churchUser.idUser),

        db
          .select({ total: count(churchMinisterSchedule.id) })
          .from(churchUser)
          .leftJoin(
            churchMinisterSchedule,
            eq(churchMinisterSchedule.idUser, churchUser.idUser),
          )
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

// delete User
export const deleteUser = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator((data: iDeleteUser) => data)
  .handler(async ({ data }) => {
    const fnName = 'deleteUser'
    const { db, pool } = createDb()
    try {
      const transaction = await db.transaction(async (tx) => {
        const deleteResult = await tx
          .delete(churchUser)
          .where(
            and(eq(churchUser.idUser, data.id), eq(churchUser.active, false)),
          )
          .returning({
            id: churchUser.idUser,
            nij: churchUser.nij,
            callSign: churchUser.callSign,
            fullName: churchUser.fullName,
            addres: churchUser.addres,
            phoneNumber: churchUser.phoneNumber,
          })
        if (deleteResult.length === 0) {
          throw new Error('Delete FAILS !! Data Not Changes.')
        }
        const deletRecord = deleteResult[0]
        const [logEntry] = await tx
          .insert(churchLogActivity)
          .values({
            tableName: 'church_user',
            data: `ID:${data.id}`,
            actionOnTable: 'DELETE',
            actionDetail: `Delete [${deletRecord.nij}] ${deletRecord.nij} - ${deletRecord.fullName}`,
            createIdentity: String(data.createIdUser),
          })
          .returning({
            id: churchLogActivity.id,
          })
        return {
          deletedId: deletRecord.id,
          nij: deletRecord.nij,
          fullName: deletRecord.fullName,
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
