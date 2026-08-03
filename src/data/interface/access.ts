export interface iUpsertAccessDetail {
  id?: number
  name: string
  fnName: string
  description: string
  pseudoCode: string
}

export interface iManajementAccess {
  accessListId: number
  accessDetailId: number
  accessDetailName: string
}

export interface iPostAccessList {
  access: number
  accessDetail: number
  createIdUser: number
}

export interface iDelAccessList {
  id: number
  createIdUser: number
}

export interface iPostAccess {
  name: string
  description: string
  createIdUser: number
}

export interface iPatchAccess {
  id: number
  oldName: string
  oldDescription: string
  newName: string
  newDescription: string
  createIdUser: number
}

export interface iVPatchAccess {
  name?: string
  description?: string
}

export interface iDisEnableAccess {
  id: number
  active: boolean
  createIdUser: number
}

export interface iDelAccess {
  id: number
  createIdUser: number
}

export interface iManajementAccessUser {
  accessUser: number
  accessId: number
  accessName: string
}

export interface iPostAccessUser {
  idUser: number
  access: number
  createIdUser: number
}

export interface iDelAccessUser {
  id: number
  createIdUser: number
}
