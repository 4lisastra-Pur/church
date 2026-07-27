import { relations } from 'drizzle-orm/relations'
import {
  churchAccess,
  churchAccessList,
  churchAccessDetail,
  churchServiceSceduleDetail,
  churchTeachingMaterial,
  churchService,
  churchPraiseAndWorship,
  churchSong,
  churchUser,
  churchMinisterDetail,
  churchMinister,
  churchMinisterSchedule,
  churchAccessUser,
  user,
  account,
  session,
} from './schema'

export const churchAccessListRelations = relations(
  churchAccessList,
  ({ one }) => ({
    churchAccess: one(churchAccess, {
      fields: [churchAccessList.access],
      references: [churchAccess.id],
    }),
    churchAccessDetail: one(churchAccessDetail, {
      fields: [churchAccessList.accessDetail],
      references: [churchAccessDetail.id],
    }),
  }),
)

export const churchAccessRelations = relations(churchAccess, ({ many }) => ({
  churchAccessLists: many(churchAccessList),
  churchAccessUsers: many(churchAccessUser),
}))

export const churchAccessDetailRelations = relations(
  churchAccessDetail,
  ({ many }) => ({
    churchAccessLists: many(churchAccessList),
  }),
)

export const churchTeachingMaterialRelations = relations(
  churchTeachingMaterial,
  ({ one }) => ({
    churchServiceSceduleDetail: one(churchServiceSceduleDetail, {
      fields: [churchTeachingMaterial.serviceScedule],
      references: [churchServiceSceduleDetail.id],
    }),
  }),
)

export const churchServiceSceduleDetailRelations = relations(
  churchServiceSceduleDetail,
  ({ one, many }) => ({
    churchTeachingMaterials: many(churchTeachingMaterial),
    churchService: one(churchService, {
      fields: [churchServiceSceduleDetail.service],
      references: [churchService.id],
    }),
    churchPraiseAndWorships: many(churchPraiseAndWorship),
    churchMinisterSchedules: many(churchMinisterSchedule),
  }),
)

export const churchServiceRelations = relations(churchService, ({ many }) => ({
  churchServiceSceduleDetails: many(churchServiceSceduleDetail),
  churchMinisterDetails: many(churchMinisterDetail),
}))

export const churchPraiseAndWorshipRelations = relations(
  churchPraiseAndWorship,
  ({ one }) => ({
    churchServiceSceduleDetail: one(churchServiceSceduleDetail, {
      fields: [churchPraiseAndWorship.serviceScedule],
      references: [churchServiceSceduleDetail.id],
    }),
    churchSong: one(churchSong, {
      fields: [churchPraiseAndWorship.song],
      references: [churchSong.id],
    }),
  }),
)

export const churchSongRelations = relations(churchSong, ({ many }) => ({
  churchPraiseAndWorships: many(churchPraiseAndWorship),
}))

export const churchMinisterDetailRelations = relations(
  churchMinisterDetail,
  ({ one, many }) => ({
    churchService: one(churchService, {
      fields: [churchMinisterDetail.service],
      references: [churchService.id],
    }),
    churchMinisterSchedules: many(churchMinisterSchedule),
  }),
)

export const churchUserRelations = relations(churchUser, ({ many }) => ({
  churchMinisterDetails: many(churchMinisterSchedule),
  churchAccessUsers: many(churchAccessUser),
}))

export const churchMinisterRelations = relations(
  churchMinister,
  ({ many }) => ({
    churchMinisterDetails: many(churchMinisterDetail),
  }),
)

export const churchMinisterScheduleRelations = relations(
  churchMinisterSchedule,
  ({ one }) => ({
    churchMinisterDetail: one(churchMinisterDetail, {
      fields: [churchMinisterSchedule.ministerDetail],
      references: [churchMinisterDetail.id],
    }),
    churchUser: one(churchUser, {
      fields: [churchMinisterSchedule.idUser],
      references: [churchUser.idUser],
    }),
    churchServiceSceduleDetail: one(churchServiceSceduleDetail, {
      fields: [churchMinisterSchedule.serviceScedule],
      references: [churchServiceSceduleDetail.id],
    }),
  }),
)

export const churchAccessUserRelations = relations(
  churchAccessUser,
  ({ one }) => ({
    churchUser: one(churchUser, {
      fields: [churchAccessUser.idUser],
      references: [churchUser.idUser],
    }),
    churchAccess: one(churchAccess, {
      fields: [churchAccessUser.access],
      references: [churchAccess.id],
    }),
  }),
)

export const accountRelations = relations(account, ({ one }) => ({
  user: one(user, {
    fields: [account.userId],
    references: [user.id],
  }),
}))

export const userRelations = relations(user, ({ many }) => ({
  accounts: many(account),
  sessions: many(session),
}))

export const sessionRelations = relations(session, ({ one }) => ({
  user: one(user, {
    fields: [session.userId],
    references: [user.id],
  }),
}))
