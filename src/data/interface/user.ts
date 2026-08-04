export interface iManajementMinisterUser {
  ministerDetailId: number
  ministerId: number
  ministerName: string
  serviceId: number
  serviceName: string
  active: boolean
  joinDate: string
}

export interface iManajementServiceSceduleUser {
  ministerSceduleId: number
  serviceSceduleId: number
  sceduleDate: string
}

export interface iPostUser {
  callSign?: string
  fullName: string
  gender: string
  dateBirt: string
  placeBirt: string
  addres: string
  email: string
  phoneNumber: string
  wa: boolean
  sosialMedia?: string
  guest: boolean
  guestFrom?: string
  guestDesctiption?: string
  createIdUser: number
}

export interface iVPathUserByAdmin {
  callSign?: string
  fullName?: string
  gender?: string
  dateBirt?: string
  placeBirt?: string
  addres?: string
  phoneNumber?: string
  wa?: boolean
  sosialMedia?: string
  guest?: boolean
  guestFrom?: string
  guestDesctiption?: string
  createIdUser?: number
}

export interface iPatchUserByAdmin {
  idUser: number

  oldCallSign: string
  oldFullName: string
  oldGender: string
  oldDateBirt: string
  oldPlaceBirt: string
  oldAddres: string
  oldPhoneNumber: string
  oldWa: boolean
  oldSosialMedia: string
  oldGuest: boolean
  oldGuestFrom: string
  oldGuestDesctiption: string

  newCallSign: string
  newFullName: string
  newGender: string
  newDateBirt: string
  newPlaceBirt: string
  newAddres: string
  newPhoneNumber: string
  newWa: boolean
  newSosialMedia: string
  newGuest: boolean
  newGuestFrom: string
  newGuestDesctiption: string

  createIdUser: number
}

export interface iVPatchUserBySelf {
  callSign?: string
  fullName?: string
  gender?: string
  dateBirt?: string
  placeBirt?: string
  addres?: string
  phoneNumber?: string
  wa?: boolean
  sosialMedia?: string
}

export interface iPatchUserBySelf {
  idUser: number

  oldCallSign: string
  oldFullName: string
  oldGender: string
  oldDateBirt: string
  oldPlaceBirt: string
  oldAddres: string
  oldPhoneNumber: string
  oldWa: boolean
  oldSosialMedia: string

  newCallSign: string
  newFullName: string
  newGender: string
  newDateBirt: string
  newPlaceBirt: string
  newAddres: string
  newPhoneNumber: string
  newWa: boolean
  newSosialMedia: string

  createIdUser: number
}

export interface iDisEnableUser {
  id: number
  active: boolean
  createIdUser: number
}

export interface iDeleteUser {
  id: number
  createIdUser: number
}
