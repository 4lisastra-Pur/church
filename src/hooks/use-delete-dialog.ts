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

interface UseDeleteDialogOptions<TPayload, TResult> {
    initData: TPayload
    mutationFn: (payload: TPayload) => Promise<MutationResponse<TResult>>
    queryKeyToInvalidate: unknown[]
    getSuccessLabel: (result: TResult) => string
}

// Same single-step shape as disenable: open showing the row, click Delete,
// done. No confirm step needed at this layer.
export function useDeleteDialog<TPayload, TResult>({
    initData,
    mutationFn,
    queryKeyToInvalidate,
    getSuccessLabel,
}: UseDeleteDialogOptions<TPayload, TResult>) {
    const queryClient = useQueryClient()

    const initDialogInput: DialogInputState<TPayload> = {
        isOpen: false,
        data: initData,
    }

    const [dialogInput, setDialogInput] = useState(initDialogInput)

    const openInput = (data: TPayload) => {
        setDialogInput({ ...initDialogInput, isOpen: true, data })
    }
    const closeInput = () => {
        setDialogInput(initDialogInput)
    }

    const { mutate: mutateDelete, isPending: isPendingDelete } = useMutation({
        mutationFn: async (payload: TPayload) => {
            const response = await mutationFn(payload)
            if (!response.success) {
                throw new Error(response.error)
            }
            return response
        },
        onSuccess: (result) => {
            queryClient.invalidateQueries({ queryKey: queryKeyToInvalidate })
            toast.success(`Delete successful for : ${getSuccessLabel(result.data)}`)
            closeInput()
        },
        onError: (err) => {
            toast.error(`Delete Failed: ${err.message}`)
            console.log(`Delete Failed: ${err.message}`)
        },
    })

    return {
        dialogInput,
        setDialogInput,
        openInput,
        closeInput,
        mutateDelete,
        isPendingDelete,
    }
}