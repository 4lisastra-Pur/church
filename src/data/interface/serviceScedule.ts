export interface iPostTeachingMaterial {
  serviceScedule: number
  theme: string
  teachingMaterial: JSON
  createIdUser: number
}

export interface iPatchTeachingMaterial {
  id: number
  oldServiceScedule: number
  oldTheme: string
  oldTeachingMaterial: string
  newServiceScedule: number
  newTheme: string
  newTeachingMaterial: string
  createIdUser: number
}

export interface iDisEnableTeachingMaterial {
  id: number
  active: boolean
  createIdUser: number
}

export interface iDeleteTeachingMaterial {
  id: number
  createIdUser: number
}
