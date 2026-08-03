import type { getAccessListGroup } from '#/db/access/accessList'
import type { iManajementAccess } from '#/data/interface/access'

export type Data = Awaited<ReturnType<typeof getAccessListGroup>>['data'][number]

export interface iChangeSummaryAccessListManajement {
    toAdd: iManajementAccess[]
    toDelete: iManajementAccess[]
}

export interface iAccessListManajementDialog {
    isOpen: boolean
    isConfrim: boolean
    isError: boolean
    editData: Data | undefined
    selectedIds: iManajementAccess[]     // snapshot at open — never mutated
    tempSelectedIds: iManajementAccess[] // working copy — combobox edits this
    changeSummary: iChangeSummaryAccessListManajement
}

export const initDialogAccessListManajement: iAccessListManajementDialog = {
    isOpen: false,
    isConfrim: false,
    isError: false,
    editData: undefined,
    selectedIds: [],
    tempSelectedIds: [],
    changeSummary: { toAdd: [], toDelete: [] },
}