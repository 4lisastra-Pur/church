import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { toast } from 'sonner'

interface DialogInputState<TPayload> {
  isOpen: boolean
  data: TPayload
}

type MutationResponse<TResult> =
  | { success: true; data: TResult; error: null }
  | { success: false; data: any; error: string }

interface UseDisEnableDialogOptions<
  TPayload,
  TResult extends { active: boolean },
> {
  initData: TPayload
  mutationFn: (payload: TPayload) => Promise<MutationResponse<TResult>>
  queryKeyToInvalidate: unknown[]
  getSuccessLabel: (result: TResult) => string
}

export function useDisEnableDialog<
  TPayload,
  TResult extends { active: boolean },
>({
  initData,
  mutationFn,
  queryKeyToInvalidate,
  getSuccessLabel,
}: UseDisEnableDialogOptions<TPayload, TResult>) {
  const queryClient = useQueryClient()

  const initDialogState: DialogInputState<TPayload> = {
    isOpen: false,
    data: initData,
  }

  const [dialogState, setDialogOpenState] = useState(initDialogState)

  const openDialog = (data: TPayload) => {
    setDialogOpenState({ ...initDialogState, isOpen: true, data })
  }

  const closeDialog = () => {
    setDialogOpenState(initDialogState)
  }

  const { mutate: mutateDisEnable, isPending: isPendingDisEnable } =
    useMutation({
      mutationFn: async (payload: TPayload) => {
        const response = await mutationFn(payload)
        if (!response.success) {
          throw new Error(response.error)
        }
        return response
      },
      onSuccess: (result) => {
        queryClient.invalidateQueries({ queryKey: queryKeyToInvalidate })
        toast.success(
          `${result.data.active ? 'Active' : 'Disable'} successful for : ${getSuccessLabel(result.data)}`,
        )
        closeDialog()
      },
      onError: (err) => {
        toast.error(`DisEnable Failed: ${err.message}`)
        console.log(`DisEnable Failed: ${err.message}`)
      },
    })

  return {
    dialogState,
    setDialogOpenState,
    openDialog,
    closeDialog,
    mutateDisEnable,
    isPendingDisEnable,
  }
}
