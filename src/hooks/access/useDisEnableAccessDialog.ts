import { useDisEnableDialog } from '#/hooks/use-disenable-dialog'
import type { iDisEnableAccess } from '#/data/interface/access'
import { disEnableAccess } from '#/db/access/access'

type DisEnableAccessResponse = Awaited<ReturnType<typeof disEnableAccess>>
type DisEnableAccessResult = Extract<
  DisEnableAccessResponse,
  { success: true }
>['data']

interface DisEnableAccessPayload extends iDisEnableAccess {
  name: string
  description: string
}

export function useDisEnableAccessDialog() {
  const { dialogInput, openInput, closeInput, mutateDisEnable, isPendingDisEnable } =
    useDisEnableDialog<DisEnableAccessPayload, DisEnableAccessResult>({
      initData: {
        id: -1,
        active: true,
        createIdUser: 0,
        name: '',
        description: '',
      },
      mutationFn: (payload) =>
        disEnableAccess({
          data: {
            id: payload.id,
            active: payload.active,
            createIdUser: payload.createIdUser,
          },
        }),
      queryKeyToInvalidate: ['getAccessGroup'],
      getSuccessLabel: (result) => result.name,
    })

  const openDisEnable = (
    accessData: {
      id: number
      name: string
      description: string
      active: boolean
    },
    createIdUser = 0,
  ) => {
    openInput({
      id: accessData.id,
      active: accessData.active,
      createIdUser,
      name: accessData.name,
      description: accessData.description,
    })
  }

  return {
    dialogInput,
    openDisEnable,
    closeInput,
    mutateDisEnable,
    isPendingDisEnable,
  }
}