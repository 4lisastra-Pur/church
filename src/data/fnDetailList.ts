// one digit - is primary digit, the digit is data for the main tb fungtion is usuly for fload data combo box
// p1 - primary digit + 1 is for data group for fload data
// p2 - primary digit + 2 is for input data, if on this table has more then id will p21 and p22 and continew
// p3 - primary digit + 3 is for edit or patch data, if on this table has more then id will p31 and p32 and continew
// p4 - primary digit + 4 is for for disEnable
// p5 - primary digit + 5 is for check connection
// p6 - primary digit + 6 is for delete permanently

export const accessDetailData = [
  // Primary Digit 1: Access Detail (src/db/access/accessDetail.ts)
  {
    id: 1,
    name: 'Tampilkan Detail Akses',
    fnName: 'getAccessDetail',
    pseudoCode:
      'SELECT id, name, description FROM church_access_detail ORDER BY id ASC',
    description:
      'Mendapatkan daftar detail akses (hak akses/fungsi) untuk pilihan dropdown combo box',
  },
  {
    id: 11,
    name: 'Tampilkan Grup Detail Akses',
    fnName: 'getAccessDetailGroup',
    pseudoCode:
      "SELECT id, name, description, pseudo_code AS pseudoCode, TO_CHAR(create_at, 'DD Month YYY HH24:MI') AS createAt FROM church_access_detail WHERE (name ILIKE '%search%' OR description ILIKE '%search%' OR id = search) ORDER BY id DESC LIMIT limit OFFSET offset; SELECT COUNT(*) AS total FROM church_access_detail WHERE (name ILIKE '%search%' OR description ILIKE '%search%' OR id = search)",
    description:
      'Mendapatkan daftar detail akses dengan pencarian berdasarkan nama, deskripsi, atau ID untuk tampilan tabel',
  },
  {
    id: 12,
    name: 'Simpan/Ubah Detail Akses',
    fnName: 'upertAccessDetail',
    pseudoCode:
      'INSERT INTO church_access_detail (name, fn_name, description, pseudo_code) VALUES (name, fnName, description, pseudoCode) ON CONFLICT (fn_name, name) DO UPDATE SET name = EXCLUDED.name, description = EXCLUDED.description, pseudo_code = EXCLUDED.pseudo_code RETURNING id, name, fn_name, description',
    description:
      'Menambah baru atau memperbarui data detail fungsi akses dalam basis data jika terjadi konflik',
  },
  {
    id: 15,
    name: 'Cek Relasi Detail Akses',
    fnName: 'getRelationAccessDetail',
    pseudoCode:
      'SELECT church_access_list.id, church_access_list.access AS accessId, church_access.name AS accessName FROM church_access_list LEFT JOIN church_access ON church_access_list.access = church_access.id WHERE church_access_list.access_detail = accessDetailId; SELECT COUNT(*) AS total FROM church_access_list WHERE access_detail = accessDetailId',
    description:
      'Mengecek grup akses mana saja yang menggunakan fungsi detail akses ini sebelum dihapus',
  },
  {
    id: 16,
    name: 'Hapus Detail Akses',
    fnName: 'deleteAccessDetail',
    pseudoCode: 'DELETE FROM church_access_detail WHERE id = id',
    description:
      'Menghapus data detail fungsi akses secara permanen dari basis data',
  },

  // Primary Digit 2: Manage Access List (src/db/access/manageAccess.ts)
  {
    id: 21,
    name: 'Tampilkan Grup Daftar Akses',
    fnName: 'getAccessListGroup',
    pseudoCode:
      "SELECT church_access.id, church_access.name, church_access.active, COALESCE(jsonb_agg(jsonb_build_object('accessListId', church_access_list.id, 'accessDetailId', church_access_detail.id, 'accessDetailName', church_access_detail.name)) FILTER (WHERE church_access_list.id IS NOT NULL), '[]') AS accessList, MIN(TO_CHAR(church_access_list.create_at, 'DD Month YYY HH24:MI')) AS createAt, MAX(TO_CHAR(church_access_list.create_at, 'DD Month YYY HH24:MI')) AS lastCreate FROM church_access LEFT JOIN church_access_list ON church_access.id = church_access_list.access LEFT JOIN church_access_detail ON church_access_list.access_detail = church_access_detail.id WHERE (church_access.name ILIKE '%search%' OR church_access.description ILIKE '%search%' OR church_access.id = search) GROUP BY church_access.id, church_access.name, church_access.active ORDER BY church_access.id DESC LIMIT limit OFFSET offset; SELECT COUNT(*) AS total FROM church_access WHERE (name ILIKE '%search%' OR description ILIKE '%search%' OR id = search)",
    description:
      'Mendapatkan daftar grup akses beserta rincian fungsi akses yang terhubung untuk tampilan tabel',
  },
  {
    id: 22,
    name: 'Tambah Daftar Akses',
    fnName: 'postAccessList',
    pseudoCode:
      'INSERT INTO church_access_list (access, access_detail, create_id_user) VALUES (access, accessDetail, createIdUser) RETURNING id, access, access_detail, create_id_user',
    description:
      'Menghubungkan fungsi detail akses ke dalam grup akses di church_access_list',
  },
  {
    id: 26,
    name: 'Hapus Daftar Akses',
    fnName: 'deleteAccessList',
    pseudoCode:
      "BEGIN TRANSACTION; DELETE FROM church_access_list WHERE id = id RETURNING id, access, access_detail, create_id_user; INSERT INTO church_log_activity (table_name, data, action_on_table, action_detail, create_identity) VALUES ('church_access_list', 'ID:id', 'DELETE', actionDetail, createIdUser) RETURNING id; COMMIT;",
    description:
      'Menghapus pemetaan fungsi dari grup akses secara permanen dan mencatat log aktivitas',
  },

  // Primary Digit 3: Access Role/Group (src/db/access/access.ts)
  {
    id: 3,
    name: 'Tampilkan Akses',
    fnName: 'getAccess',
    pseudoCode:
      'SELECT id, name, description FROM church_access WHERE active = true ORDER BY name ASC',
    description:
      'Mendapatkan daftar grup akses yang aktif untuk pilihan dropdown combo box',
  },
  {
    id: 31,
    name: 'Tampilkan Grup Akses',
    fnName: 'getAccessGroup',
    pseudoCode:
      "SELECT id, name, description, TO_CHAR(create_at, 'DD Month YYY HH24:MI') AS createAt, active FROM church_access WHERE (name ILIKE '%search%' OR description ILIKE '%search%' OR id = search) ORDER BY id DESC LIMIT limit OFFSET offset; SELECT COUNT(*) AS total FROM church_access WHERE (name ILIKE '%search%' OR description ILIKE '%search%' OR id = search)",
    description:
      'Mendapatkan daftar grup akses dengan pencarian berdasarkan nama, deskripsi, atau ID untuk tampilan tabel',
  },
  {
    id: 32,
    name: 'Tambah Akses',
    fnName: 'postAccess',
    pseudoCode:
      'INSERT INTO church_access (name, description, create_id_user) VALUES (name, description, createIdUser) RETURNING id, name, description',
    description:
      'Membuat dan menyimpan data grup akses baru ke dalam basis data',
  },
  {
    id: 33,
    name: 'Ubah Akses',
    fnName: 'patchAccess',
    pseudoCode:
      "BEGIN TRANSACTION; UPDATE church_access SET name = newName, description = newDescription WHERE id = id RETURNING id, name, description; INSERT INTO church_log_activity (table_name, data, action_on_table, action_detail, create_identity) VALUES ('church_access', 'ID:id', 'PATCH', actionDetail, createIdUser) RETURNING id; COMMIT;",
    description:
      'Memperbarui data grup akses (nama dan deskripsi) serta mencatat log aktivitas',
  },
  {
    id: 34,
    name: 'Ubah Status Akses',
    fnName: 'disEnableAccess',
    pseudoCode:
      "BEGIN TRANSACTION; UPDATE church_access SET active = !active WHERE id = id RETURNING id, name, description, active; INSERT INTO church_log_activity (table_name, data, action_on_table, action_detail, create_identity) VALUES ('church_access', 'ID:id', 'DISENABLE', actionDetail, createIdUser) RETURNING id; COMMIT;",
    description:
      'Mengubah status aktif (Aktifkan atau Nonaktifkan) pada grup akses serta mencatat log aktivitas',
  },
  {
    id: 35,
    name: 'Cek Relasi Akses',
    fnName: 'getRelationAccess',
    pseudoCode:
      'SELECT church_access_user.id AS accessUserId, church_access_user.id_user AS UserId, church_user.call_sign AS callSign, church_user.full_name AS fullname FROM church_access_user LEFT JOIN church_user ON church_access_user.id_user = church_user.id_user WHERE church_access_user.access = accessId; SELECT COUNT(*) AS total FROM church_access_user WHERE access = accessId',
    description:
      'Mengecek pengguna mana saja yang terhubung dengan grup akses ini sebelum konfirmasi penghapusan',
  },
  {
    id: 36,
    name: 'Hapus Akses',
    fnName: 'deleteAccess',
    pseudoCode:
      "BEGIN TRANSACTION; DELETE FROM church_access WHERE id = id AND active = false RETURNING id, name, description; INSERT INTO church_log_activity (table_name, data, action_on_table, action_detail, create_identity) VALUES ('church_access', 'ID:id', 'DELETE', actionDetail, createIdUser) RETURNING id; COMMIT;",
    description:
      'Menghapus data grup akses yang nonaktif (active = false) secara permanen dan mencatat log aktivitas',
  },

  // Primary Digit 4: Access User Assignment (src/db/access/accessUser.ts)
  {
    id: 41,
    name: 'Tampilkan Grup Akses User',
    fnName: 'getAccessUserGroup',
    pseudoCode:
      "SELECT church_user.id_user AS id, church_user.nij, church_user.call_sign AS callSign, church_user.full_name AS fullName, church_user.phone_number AS phoneNumber, church_user.wa, church_user.sosial_media AS sosialMedia, church_user.guest, church_user.guest_from AS guestFrom, church_user.guest_desctiption AS guestDesctiption, TO_CHAR(church_user.create_at, 'DD Month YYY HH24:MI') AS createAt, church_user.active, COALESCE(jsonb_agg(jsonb_build_object('accessUser', church_access_user.id, 'accessId', church_access.id, 'accessName', church_access.name)) FILTER (WHERE church_access_user.id IS NOT NULL), '[]') AS access FROM church_user LEFT JOIN church_access_user ON church_user.id_user = church_access_user.id_user LEFT JOIN church_access ON church_access.id = church_access_user.access WHERE (church_user.nij ILIKE '%search%' OR church_user.call_sign ILIKE '%search%' OR church_user.full_name ILIKE '%search%' OR church_access.name ILIKE '%search%' OR church_user.id_user = search) GROUP BY church_user.id_user ORDER BY church_user.nij DESC LIMIT limit OFFSET offset; SELECT COUNT(*) AS total FROM church_user",
    description:
      'Mendapatkan daftar pengguna beserta hak akses/grup yang diberikan untuk tampilan tabel kelola akses',
  },
  {
    id: 42,
    name: 'Tambah Akses User',
    fnName: 'postAccessUser',
    pseudoCode:
      'INSERT INTO church_access_user (id_user, access, create_id_user) VALUES (idUser, access, createIdUser) RETURNING id, id_user, access',
    description:
      'Menambahkan atau memberikan peran/grup akses kepada pengguna di church_access_user',
  },
  {
    id: 46,
    name: 'Hapus Akses User',
    fnName: 'deleteAccessUser',
    pseudoCode:
      "BEGIN TRANSACTION; DELETE FROM church_access_user WHERE id = id RETURNING id, access, id_user; INSERT INTO church_log_activity (table_name, data, action_on_table, action_detail, create_identity) VALUES ('church_access_user', 'ID:id', 'DELETE', actionDetail, createIdUser) RETURNING id; COMMIT;",
    description:
      'Mencabut atau menghapus peran akses pengguna secara permanen dan mencatat log aktivitas',
  },

  // Primary Digit 5: User Management (src/db/account/user.ts)
  {
    id: 5,
    name: 'Tampilkan User',
    fnName: 'getUser',
    pseudoCode:
      'SELECT id_user AS id, nij, call_sign AS callSign, full_name AS fullName, addres, phone_number AS phoneNumber, sosial_media AS sosialMedia FROM church_user WHERE active = true ORDER BY nij ASC',
    description:
      'Mendapatkan daftar pengguna yang aktif untuk pilihan dropdown combo box',
  },
  {
    id: 51,
    name: 'Tampilkan Grup User',
    fnName: 'getUserGroup',
    pseudoCode:
      "SELECT id_user AS idUser, nij, call_sign AS callSign, full_name AS fullName, addres, phone_number AS phoneNumber, sosial_media AS sosialMedia, guest, guest_from AS guestFrom, guest_desctiption AS guestDesctiption, create_id_user AS createIdUser, TO_CHAR(create_at, 'DD Month YYY HH24:MI') AS createAt, active FROM church_user WHERE (call_sign ILIKE '%search%' OR full_name ILIKE '%search%' OR addres ILIKE '%search%' OR guest_from ILIKE '%search%' OR id_user = search) ORDER BY full_name DESC LIMIT limit OFFSET offset; SELECT COUNT(*) AS total FROM church_user WHERE (call_sign ILIKE '%search%' OR full_name ILIKE '%search%' OR addres ILIKE '%search%' OR guest_from ILIKE '%search%' OR id_user = search)",
    description:
      'Mendapatkan daftar pengguna dengan pencarian berdasarkan nama panggil, nama lengkap, alamat, atau ID untuk tampilan tabel',
  },
  {
    id: 52,
    name: 'Tambah User',
    fnName: 'postUser',
    pseudoCode:
      'INSERT INTO church_user (nij, call_sign, full_name, gender, date_birt, place_birt, addres, phone_number, wa, sosial_media, guest, guest_from, guest_desctiption, create_id_user) VALUES (autoGeneratedNij, callSign, fullName, gender, dateBirt, placeBirt, addres, phoneNumber, wa, sosialMedia, guest, guestFrom, guestDesctiption, createIdUser) RETURNING id_user, nij, full_name, gender, date_birt, place_birt, addres, phone_number, wa, sosial_media, guest, guest_from, guest_desctiption, create_id_user',
    description:
      'Pendaftaran pengguna baru dengan pembuatan NIJ unik secara otomatis',
  },
  {
    id: 53,
    name: 'Ubah User (Admin)',
    fnName: 'patchUserByAdmin',
    pseudoCode:
      "BEGIN TRANSACTION; UPDATE church_user SET call_sign = newCallSign, full_name = newFullName, gender = newGender, date_birt = newDateBirt, place_birt = newPlaceBirt, addres = newAddres, phone_number = newPhoneNumber, wa = newWa, sosial_media = newSosialMedia, guest = newGuest, guest_from = newGuestFrom, guest_desctiption = newGuestDesctiption WHERE id_user = idUser RETURNING id_user, nij, full_name, gender, date_birt, place_birt, addres, phone_number, wa, sosial_media, guest, guest_from, guest_desctiption, create_id_user; INSERT INTO church_log_activity (table_name, data, action_on_table, action_detail, create_identity) VALUES ('church_user', 'ID:idUser', 'PATCH', actionDetail, createIdUser) RETURNING id; COMMIT;",
    description:
      'Memperbarui data profil pengguna oleh admin dan mencatat log aktivitas',
  },
  {
    id: 531,
    name: 'Ubah User (Mandiri)',
    fnName: 'patchUserBySelf',
    pseudoCode:
      "BEGIN TRANSACTION; UPDATE church_user SET call_sign = newCallSign, full_name = newFullName, gender = newGender, date_birt = newDateBirt, place_birt = newPlaceBirt, addres = newAddres, phone_number = newPhoneNumber, wa = newWa, sosial_media = newSosialMedia WHERE id_user = idUser RETURNING id_user, nij, full_name, gender, date_birt, place_birt, addres, phone_number, wa, sosial_media; INSERT INTO church_log_activity (table_name, data, action_on_table, action_detail, create_identity) VALUES ('church_user', 'ID:idUser', 'PATCH', actionDetail, createIdUser) RETURNING id; COMMIT;",
    description:
      'Memperbarui data profil mandiri oleh pengguna (tanpa merubah status tamu) dan mencatat log aktivitas',
  },
  {
    id: 54,
    name: 'Ubah Status User',
    fnName: 'disEnableUser',
    pseudoCode:
      "BEGIN TRANSACTION; UPDATE church_user SET active = !active WHERE id_user = id RETURNING id_user, nij, full_name, active; INSERT INTO church_log_activity (table_name, data, action_on_table, action_detail, create_identity) VALUES ('church_user', 'ID:id', 'DISENABLE', actionDetail, createIdUser) RETURNING id; COMMIT;",
    description:
      'Mengubah status aktif (Aktifkan atau Nonaktifkan) pengguna serta mencatat log aktivitas',
  },
  {
    id: 55,
    name: 'Cek Relasi User',
    fnName: 'getRelationUser',
    pseudoCode:
      "SELECT church_user.id_user AS id, church_user.nij, church_user.full_name AS fullName, church_user.active, COALESCE(jsonb_agg(DISTINCT jsonb_build_object('ministerDetailId', church_minister_detail.id, 'ministerId', church_minister_detail.minister, 'ministerName', church_minister.name, 'serviceId', church_minister_detail.service, 'serviceName', church_service.name, 'active', church_minister_detail.active, 'joinDate', TO_CHAR(church_minister_detail.create_at, 'DD Month YYYY HH24:MI')) FILTER (WHERE church_minister_detail.id IS NOT NULL)), '[]') AS minister, COALESCE(jsonb_agg(DISTINCT jsonb_build_object('ministerSceduleId', church_minister_schedule.id, 'serviceSceduleId', church_minister_schedule.id, 'sceduleDate', TO_CHAR(church_service_scedule_detail.scedule, 'DD Month YYYY HH24:MI')) FILTER (WHERE church_minister_schedule.id IS NOT NULL)), '[]') AS serviceScedule FROM church_user LEFT JOIN church_minister_detail ON church_minister_detail.id_user = church_user.id_user LEFT JOIN church_service ON church_service.id = church_minister_detail.service LEFT JOIN church_minister ON church_minister.id = church_minister_detail.minister LEFT JOIN church_minister_schedule ON church_minister_schedule.minister_detail = church_minister_detail.id LEFT JOIN church_service_scedule_detail ON church_service_scedule_detail.id = church_minister_schedule.service_scedule WHERE church_user.id_user = userId GROUP BY church_user.id_user",
    description:
      'Mengecek hubungan pelayanan dan jadwal ibadah pengguna sebelum konfirmasi penghapusan',
  },
  {
    id: 56,
    name: 'Hapus User',
    fnName: 'deleteUser',
    pseudoCode:
      "BEGIN TRANSACTION; DELETE FROM church_user WHERE id_user = id AND active = false RETURNING id_user, nij, call_sign, full_name, addres, phone_number; INSERT INTO church_log_activity (table_name, data, action_on_table, action_detail, create_identity) VALUES ('church_user', 'ID:id', 'DELETE', actionDetail, createIdUser) RETURNING id; COMMIT;",
    description:
      'Menghapus data pengguna yang nonaktif (active = false) secara permanen dan mencatat log aktivitas',
  },
]
