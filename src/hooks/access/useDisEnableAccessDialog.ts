import { useDisEnableDialog as useDisEnableDialogInternal } from '#/hooks/use-disenable-dialog'
import type { iDisEnableAccess } from '#/data/interface/access'
import { disEnableAccess } from '#/db/access/access'

type DisEnableAccessResponse = Awaited<ReturnType<typeof disEnableAccess>>
type DisEnableAccessResult = Extract<
  DisEnableAccessResponse,
  { success: true }
>['data']

export function useDisEnableDialog() {
  return useDisEnableDialogInternal<iDisEnableAccess, DisEnableAccessResult>({
    initData: {
      id: -1,
      active: true,
      createIdUser: 0,
    },
    mutationFn: (payload) => disEnableAccess({ data: payload }),
    queryKeyToInvalidate: ['getAccessGroup'],
    getSuccessLabel: (result) => result.name,
  })
}
