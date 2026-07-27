export interface iPostService {
  name: string
  desctiption: string
  worshipSceduleDay: string
  worshipSceduleTime: string
  createIdUser: number
}

export interface iVPatchService {
  name?: string
  description?: string
  worshipSceduleDay?: string
  worshipSceduleTime?: string
}

export interface iPatchService {
  id: number
  oldName: string
  oldDescription: string
  oldWorshipSceduleDay: string
  oldWorshipSceduleTime: string
  newName: string
  newDescription: string
  newWorshipSceduleDay: string
  newWorshipSceduleTime: string
  createIdUser: number
}

export interface iDisEnableService {
  id: number
  active: boolean
  createIdUser: number
}

export interface iManajementMinister {
  serviceDetailId: number
  serviceId: number
  serviceName: string
  ministerId: number
  ministerName: string
}
export interface iManajementServiceScedule {
  sceduleId: number
  serviceId: number
  scedule: string
}

export interface iDeleteService {
  id: number
  createIdUser: number
}
