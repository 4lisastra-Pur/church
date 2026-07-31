import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { toast } from 'sonner'

interface DialogInputState<TPayload> {
  isOpen: boolean
  isConfrim: boolean
  data: TPayload
}

type MutationResponse<TResult> =
  | { success: true; data: TResult; error: null }
  | { success: false; data: any; error: string }

interface UsePostDialogOptions<TPayload, TResult> {
  initData: TPayload
  mutationFn: (payload: TPayload) => Promise<MutationResponse<TResult>>
  queryKeyToInvalidate: unknown[]
  getSuccessLabel: (result: TResult) => string
}

export function usePostDialog<TPayload, TResult>({
  initData,
  mutationFn,
  queryKeyToInvalidate,
  getSuccessLabel,
}: UsePostDialogOptions<TPayload, TResult>) {
  const queryClient = useQueryClient()

  const initDialogInput: DialogInputState<TPayload> = {
    isOpen: false,
    isConfrim: false,
    data: initData,
  }

  const [dialogInput, setDialogInput] = useState(initDialogInput)

  const openInput = () => {
    setDialogInput({ ...initDialogInput, isOpen: true })
  }
  const closeInput = () => {
    setDialogInput(initDialogInput)
  }
  const confrimInput = () => {
    setDialogInput((prev) => ({ ...prev, isConfrim: true }))
  }
  const cancleConfrimInput = () => {
    setDialogInput((prev) => ({ ...prev, isConfrim: false }))
  }

  const { mutate: mutateInsert, isPending: isPendingInsert } = useMutation({
    mutationFn: async (payload: TPayload) => {
      const response = await mutationFn(payload)
      if (!response.success) {
        throw new Error(response.error)
      }
      return response
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: queryKeyToInvalidate })
      toast.success(`Insert successful for : ${getSuccessLabel(result.data)}`)
      closeInput()
    },
    onError: (err) => {
      toast.error(`Insert Failed: ${err.message}`)
      console.log(`Insert Failed: ${err.message}`)
    },
  })

  return {
    dialogInput,
    setDialogInput,
    openInput,
    closeInput,
    confrimInput,
    cancleConfrimInput,
    mutateInsert,
    isPendingInsert,
  }
}
