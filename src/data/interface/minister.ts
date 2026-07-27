export interface iPostMinister {
  name: string
  description: string
  createIdUser: number
}

export interface iVPatchMinister {
  name?: string
  description?: string
}

export interface iPatchMinister {
  id: number
  oldName: string
  oldDescription: string
  newName: string
  newDescription: string
  createIdUser: number
}

export interface iDisEnableMinister {
  id: number
  active: boolean
  createIdUser: number
}

export interface iManajementMinister {
  ministerDetailId: number
  serviceId: number
  serviceName: number
}

export interface iDeleteMinister {
  id: number
  createIdUser: number
}
