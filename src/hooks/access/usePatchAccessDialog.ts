import type { iPatchAccess } from '#/data/interface/access'
import { usePatchDialog } from '../use-patch-dialog'
import { patchAccess } from '#/db/access/access'
import type { Data } from '#/lib/dialog/accessManajementDialog'

type PatchAccessResponse = Awaited<ReturnType<typeof patchAccess>>
type PatchAccessResult = Extract<PatchAccessResponse, { success: true }>['data']

export function usePatchAccessDialog() {
  return usePatchDialog<iPatchAccess, Data, PatchAccessResult>({
    initData: {
      id: -1,
      oldName: '',
      oldDescription: '',
      newName: '',
      newDescription: '',
      createIdUser: 0,
    },
    buildPatchData: (row) => ({
      id: row.id,
      oldName: row.name,
      oldDescription: row.description,
      newName: row.name,
      newDescription: row.description,
      createIdUser: 0,
    }),
    mutationFn: (payload) => patchAccess({ data: payload }),
    queryKeyToInvalidate: ['getAccessGroup'],
    getSuccessLabel: (result) => result.name,
  })
}
