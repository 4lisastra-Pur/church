import {
  pgTable,
  serial,
  text,
  integer,
  timestamp,
  boolean,
  varchar,
  time,
  foreignKey,
  date,
  jsonb,
  doublePrecision,
  index,
  unique,
} from 'drizzle-orm/pg-core'

export const churchAccess = pgTable('church_access', {
  id: serial().primaryKey().notNull(),
  name: text().notNull(),
  description: text().notNull(),
  createIdUser: integer('create_idUser').notNull(),
  createAt: timestamp('create_at', { mode: 'string' }).defaultNow().notNull(),
  active: boolean().default(true).notNull(),
})

export const churchService = pgTable('church_service', {
  id: serial().primaryKey().notNull(),
  name: text().notNull(),
  description: text().notNull(),
  worshipSceduleDay: varchar('worship_scedule_day', { length: 25 }).notNull(),
  worshipSceduleTime: time('worship_scedule_time').notNull(),
  createIdUser: integer('create_idUser').notNull(),
  createAt: timestamp('create_at', { mode: 'string' }).defaultNow().notNull(),
  active: boolean().default(true).notNull(),
})

export const churchLogActivity = pgTable('church_log_activity', {
  id: serial().primaryKey().notNull(),
  tableName: text('table_name').notNull(),
  data: text().notNull(),
  actionOnTable: text('action_onTable').notNull(),
  actionDetail: text('action_detail').notNull(),
  createIdentity: text('create_identity').notNull(),
  createAt: timestamp('create_at', { mode: 'string' }).defaultNow().notNull(),
})

export const churchAccessDetail = pgTable('church_access_detail', {
  id: serial().primaryKey().notNull(),
  name: text().notNull(),
  fnName: text().notNull(),
  description: text().notNull(),
  pseudoCode: text('pseudo_code').notNull(),
  createAt: timestamp('create_at', { mode: 'string' }).defaultNow().notNull(),
})

export const churchMinister = pgTable('church_minister', {
  id: serial().primaryKey().notNull(),
  name: text().notNull(),
  description: text().notNull(),
  createIdUser: integer('create_idUser').notNull(),
  createAt: timestamp('create_at', { mode: 'string' }).defaultNow().notNull(),
  active: boolean().default(true).notNull(),
})

export const churchAccessList = pgTable(
  'church_access_list',
  {
    id: serial().primaryKey().notNull(),
    access: integer().notNull(),
    accessDetail: integer('access_detail').notNull(),
    createIdUser: integer('create_idUser').notNull(),
    createAt: timestamp('create_at', { mode: 'string' }).defaultNow().notNull(),
    active: boolean().default(true).notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.access],
      foreignColumns: [churchAccess.id],
      name: 'church_access_list_access_foreign',
    }),
    foreignKey({
      columns: [table.accessDetail],
      foreignColumns: [churchAccessDetail.id],
      name: 'church_access_list_access_detail_foreign',
    }),
  ],
)

export const churchUser = pgTable('church_user', {
  idUser: serial().primaryKey().notNull(),
  nij: varchar({ length: 15 }).notNull(),
  callSign: text('call_sign'),
  fullName: text('full_name').notNull(),
  gender: varchar('gender', { length: 1 }).notNull(),
  placeBirt: text('place_birt'),
  dateBirt: date('date_birt'),
  addres: text(),
  phoneNumber: varchar('phone_number', { length: 15 }),
  wa: boolean().default(false).notNull(),
  sosialMedia: text('sosial_media'),
  guest: boolean().default(false).notNull(),
  guestFrom: text('guest_from'),
  guestDescription: text('guest_description'),
  createIdUser: integer('create_idUser').notNull(),
  createAt: timestamp('create_at', { mode: 'string' }).defaultNow().notNull(),
  active: boolean().default(true).notNull(),
  password: text(),
})

export const churchTeachingMaterial = pgTable(
  'church_teaching_material',
  {
    id: serial().primaryKey().notNull(),
    serviceScedule: integer('service_scedule').notNull(),
    theme: text().notNull(),
    teachingMaterial: jsonb('teaching_material').notNull(),
    createIdUser: integer('create_idUser').notNull(),
    createAt: timestamp('create_at', { mode: 'string' }).notNull(),
    active: boolean().notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.serviceScedule],
      foreignColumns: [churchServiceSceduleDetail.id],
      name: 'church_teaching_material_service_scedule_foreign',
    }),
  ],
)

export const churchSong = pgTable('church_song', {
  id: serial().primaryKey().notNull(),
  song: jsonb().notNull(),
  category: text().notNull(),
  createIdUser: integer('create_idUser').notNull(),
  createAt: timestamp('create_at', { mode: 'string' }).notNull(),
  active: boolean().notNull(),
})

export const churchServiceSceduleDetail = pgTable(
  'church_service_scedule_detail',
  {
    id: serial().primaryKey().notNull(),
    service: integer().notNull(),
    scedule: date().notNull(),
    teachingMaterials: integer('teaching materials').notNull(),
    announcement: text().notNull(),
    linkLiveRecord: text('link_live_record').notNull(),
    attendeeCount: integer('attendee_count').notNull(),
    offeringAmount: doublePrecision('offering_amount').notNull(),
    titheAmount: doublePrecision('tithe_amount').notNull(),
    note: text(),
    createAt: timestamp('create_at', { mode: 'string' }).defaultNow().notNull(),
    active: boolean().notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.service],
      foreignColumns: [churchService.id],
      name: 'church_service_scedule_detail_service_foreign',
    }),
  ],
)

export const churchPraiseAndWorship = pgTable(
  'church_praise_and_worship',
  {
    id: serial().primaryKey().notNull(),
    song: integer().notNull(),
    serviceScedule: integer('service_scedule').notNull(),
    createIdUser: integer('create_idUser').notNull(),
    createAt: timestamp('create_at', { mode: 'string' }).notNull(),
    active: boolean().notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.serviceScedule],
      foreignColumns: [churchServiceSceduleDetail.id],
      name: 'church_praise_and_worship_service_scedule_foreign',
    }),
    foreignKey({
      columns: [table.song],
      foreignColumns: [churchSong.id],
      name: 'church_praise_and_worship_song_foreign',
    }),
  ],
)

export const churchMinisterDetail = pgTable(
  'church_minister_detail',
  {
    id: integer().primaryKey().notNull(),
    service: integer().notNull(),
    minister: integer().notNull(),
    createIdUser: integer('create_idUser').notNull(),
    createAt: timestamp('create_at', { mode: 'string' }).defaultNow().notNull(),
    active: boolean().default(true).notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.minister],
      foreignColumns: [churchMinister.id],
      name: 'church_minister_detail_minister_foreign',
    }),
    foreignKey({
      columns: [table.service],
      foreignColumns: [churchService.id],
      name: 'church_minister_detail_service_foreign',
    }),
  ],
)

export const churchMinisterSchedule = pgTable(
  'church_minister_schedule',
  {
    id: serial().primaryKey().notNull(),
    serviceScedule: integer('service_scedule').notNull(),
    idUser: integer().notNull(),
    ministerDetail: integer('minister_detail').notNull(),
    createIdUser: integer('create_idUser').notNull(),
    createAt: timestamp('create_at', { mode: 'string' }).notNull(),
    active: boolean().notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.ministerDetail],
      foreignColumns: [churchMinisterDetail.id],
      name: 'church_minister_schedule_minister_detail_foreign',
    }),
    foreignKey({
      columns: [table.idUser],
      foreignColumns: [churchUser.idUser],
      name: 'church_minister_schedule_iduser_foreign',
    }),
    foreignKey({
      columns: [table.serviceScedule],
      foreignColumns: [churchServiceSceduleDetail.id],
      name: 'church_minister_schedule_service_scedule_foreign',
    }),
  ],
)

export const churchAccessUser = pgTable(
  'church_access_user',
  {
    id: serial().primaryKey().notNull(),
    idUser: integer().notNull(),
    access: integer().notNull(),
    createIdUser: integer('create_idUSer').notNull(),
    createAt: timestamp('create_at', { mode: 'string' }).defaultNow().notNull(),
    active: boolean().default(true).notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.idUser],
      foreignColumns: [churchUser.idUser],
      name: 'church_access_user_iduser_foreign',
    }),
    foreignKey({
      columns: [table.access],
      foreignColumns: [churchAccess.id],
      name: 'church_access_user_access_foreign',
    }),
  ],
)

export const verification = pgTable(
  'verification',
  {
    id: text().primaryKey().notNull(),
    identifier: text().notNull(),
    value: text().notNull(),
    expiresAt: timestamp('expires_at', { mode: 'string' }).notNull(),
    createdAt: timestamp('created_at', { mode: 'string' })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp('updated_at', { mode: 'string' })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index('verification_identifier_idx').using(
      'btree',
      table.identifier.asc().nullsLast().op('text_ops'),
    ),
  ],
)

export const user = pgTable(
  'user',
  {
    id: text().primaryKey().notNull(),
    name: text().notNull(),
    email: text().notNull(),
    emailVerified: boolean('email_verified').default(false).notNull(),
    image: text(),
    createdAt: timestamp('created_at', { mode: 'string' })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp('updated_at', { mode: 'string' })
      .defaultNow()
      .notNull(),
  },
  (table) => [unique('user_email_unique').on(table.email)],
)

export const account = pgTable(
  'account',
  {
    id: text().primaryKey().notNull(),
    accountId: text('account_id').notNull(),
    providerId: text('provider_id').notNull(),
    userId: text('user_id').notNull(),
    accessToken: text('access_token'),
    refreshToken: text('refresh_token'),
    idToken: text('id_token'),
    accessTokenExpiresAt: timestamp('access_token_expires_at', {
      mode: 'string',
    }),
    refreshTokenExpiresAt: timestamp('refresh_token_expires_at', {
      mode: 'string',
    }),
    scope: text(),
    password: text(),
    createdAt: timestamp('created_at', { mode: 'string' })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp('updated_at', { mode: 'string' }).notNull(),
  },
  (table) => [
    index('account_userId_idx').using(
      'btree',
      table.userId.asc().nullsLast().op('text_ops'),
    ),
    foreignKey({
      columns: [table.userId],
      foreignColumns: [user.id],
      name: 'account_user_id_user_id_fk',
    }).onDelete('cascade'),
  ],
)

export const session = pgTable(
  'session',
  {
    id: text().primaryKey().notNull(),
    expiresAt: timestamp('expires_at', { mode: 'string' }).notNull(),
    token: text().notNull(),
    createdAt: timestamp('created_at', { mode: 'string' })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp('updated_at', { mode: 'string' }).notNull(),
    ipAddress: text('ip_address'),
    userAgent: text('user_agent'),
    userId: text('user_id').notNull(),
  },
  (table) => [
    index('session_userId_idx').using(
      'btree',
      table.userId.asc().nullsLast().op('text_ops'),
    ),
    foreignKey({
      columns: [table.userId],
      foreignColumns: [user.id],
      name: 'session_user_id_user_id_fk',
    }).onDelete('cascade'),
    unique('session_token_unique').on(table.token),
  ],
)
