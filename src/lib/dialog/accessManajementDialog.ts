import type {
  iDelAccess,
  iDisEnableAccess,
  iPatchAccess,
  iPostAccess,
} from '#/data/interface/access'
import type { getAccessGroup } from '#/db/access/access'

export type Data = Awaited<ReturnType<typeof getAccessGroup>>['data'][number]

export interface iAccessDialogInput {
  isOpen: boolean
  isConfrim: boolean
  data: iPostAccess
}

export interface iAccessDialogEdit {
  isOpen: boolean
  isConfrim: boolean
  data: iPatchAccess
}

export interface iAccessDialogDisEnable {
  isOpen: boolean
  data: iDisEnableAccess
  detailData: iPostAccess // for show data like input data
}

export interface iServerAppDialogDelete {
  isOpen: boolean
  data: iDelAccess
  detailData: iPostAccess // for show data like input data
}

export const initInsert: iPostAccess = {
  name: '',
  description: '',
  createIdUser: 0,
}

export const initEdit: iPatchAccess = {
  id: -1,
  oldName: '',
  oldDescription: '',
  newName: '',
  newDescription: '',
  createIdUser: 0,
}

export const initDisEnable: iDisEnableAccess = {
  id: -1,
  active: false,
  createIdUser: 0,
}

export const initDelete: iDelAccess = {
  id: -1,
  createIdUser: 0,
}

export const initDialogInput: iAccessDialogInput = {
  isOpen: false,
  isConfrim: false,
  data: initInsert,
}

export const initDialogEdit: iAccessDialogEdit = {
  isOpen: false,
  isConfrim: false,
  data: initEdit,
}

export const initDialogDisEnable: iAccessDialogDisEnable = {
  isOpen: false,
  data: initDisEnable,
  detailData: initInsert,
}

export const initDialogDelete: iServerAppDialogDelete = {
  isOpen: false,
  data: initDelete,
  detailData: initInsert,
}
