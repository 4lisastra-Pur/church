import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { toast } from 'sonner'

interface DialogPatchState<TPayload> {
  isOpen: boolean
  isConfrim: boolean
  data: TPayload
}

type MutationResponse<TResult> =
  | { success: true; data: TResult; error: null }
  | { success: false; data: any; error: string }

interface UsePatchDialogOptions<TPayload, TRow, TResult> {
  initData: TPayload
  buildPatchData: (row: TRow) => TPayload
  mutationFn: (payload: TPayload) => Promise<MutationResponse<TResult>>
  queryKeyToInvalidate: unknown[]
  getSuccessLabel: (result: TResult) => string
}

export function usePatchDialog<TPayload, TRow, TResult>({
  initData,
  buildPatchData,
  mutationFn,
  queryKeyToInvalidate,
  getSuccessLabel,
}: UsePatchDialogOptions<TPayload, TRow, TResult>) {
  const queryClient = useQueryClient()

  const initDialogPatch: DialogPatchState<TPayload> = {
    isOpen: false,
    isConfrim: false,
    data: initData,
  }

  const [dialogPatch, setDialogPatch] = useState(initDialogPatch)

  const openPatch = (row: TRow) => {
    setDialogPatch({
      ...initDialogPatch,
      isOpen: true,
      data: buildPatchData(row),
    })
  }
  const closePatch = () => {
    setDialogPatch(initDialogPatch)
  }
  const confrimPatch = () => {
    setDialogPatch((prev) => ({ ...prev, isConfrim: true }))
  }
  const cancleConfrimPatch = () => {
    setDialogPatch((prev) => ({ ...prev, isConfrim: false }))
  }

  const { mutate: mutatePatch, isPending: isPendingPatch } = useMutation({
    mutationFn: async (payload: TPayload) => {
      const response = await mutationFn(payload)
      if (!response.success) {
        throw new Error(response.error)
      }
      return response
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: queryKeyToInvalidate })
      toast.success(`Edit successful for : ${getSuccessLabel(result.data)}`)
      closePatch()
    },
    onError: (err) => {
      toast.error(`Edit Failed: ${err.message}`)
      console.log(`Edit Failed: ${err.message}`)
    },
  })

  return {
    dialogPatch,
    setDialogPatch,
    openPatch,
    closePatch,
    confrimPatch,
    cancleConfrimPatch,
    mutatePatch,
    isPendingPatch,
  }
}
