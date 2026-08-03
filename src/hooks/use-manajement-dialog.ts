import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { toast } from 'sonner'

interface ManajementDialogState<TRow, TItem> {
    isOpen: boolean
    isConfrim: boolean
    isError: boolean
    editData: TRow | undefined
    selectedIds: TItem[]
    tempSelectedIds: TItem[]
    changeSummary: { toAdd: TItem[]; toDelete: TItem[] }
}

type MutationResponse<TResult> =
    | { success: true; data: TResult; error: null }
    | { success: false; data: any; error: string }

interface UseManajementDialogOptions<
    TRow,
    TItem,
    TOption,
    TInsertPayload,
    TDeletePayload,
    TInsertResult,
    TDeleteResult,
> {
    initState: ManajementDialogState<TRow, TItem>
    getRowItems: (row: TRow) => TItem[]
    getItemKey: (item: TItem) => number
    buildItemFromOption: (option: TOption) => TItem
    buildInsertPayload: (row: TRow, item: TItem) => TInsertPayload
    buildDeletePayload: (row: TRow, item: TItem) => TDeletePayload
    insertMutationFn: (payload: TInsertPayload) => Promise<MutationResponse<TInsertResult>>
    deleteMutationFn: (payload: TDeletePayload) => Promise<MutationResponse<TDeleteResult>>
    queryKeyToInvalidate: unknown[]
    getItemLabel: (item: TItem) => string
}

export function useManajementDialog<
    TRow,
    TItem,
    TOption,
    TInsertPayload,
    TDeletePayload,
    TInsertResult = unknown,
    TDeleteResult = unknown,
>({
    initState,
    getRowItems,
    getItemKey,
    buildItemFromOption,
    buildInsertPayload,
    buildDeletePayload,
    insertMutationFn,
    deleteMutationFn,
    queryKeyToInvalidate,
    getItemLabel,
}: UseManajementDialogOptions<
    TRow,
    TItem,
    TOption,
    TInsertPayload,
    TDeletePayload,
    TInsertResult,
    TDeleteResult
>) {
    const queryClient = useQueryClient()
    const [dialog, setDialog] = useState(initState)

    const openManajement = (row: TRow) => {
        const items = getRowItems(row)
        setDialog({
            ...initState,
            isOpen: true,
            editData: row,
            selectedIds: items,
            tempSelectedIds: items,
        })
    }

    const closeManajement = () => {
        setDialog(initState)
    }

    // options passed at call-time so this hook stays unaware of where the
    // combobox's option list (apps / accessDetail / etc.) comes from
    const handleComboChange = (newKeys: number[], options: TOption[]) => {
        const currentKeys = dialog.tempSelectedIds.map(getItemKey)
        const added = newKeys.filter((k) => !currentKeys.includes(k))
        const removed = currentKeys.filter((k) => !newKeys.includes(k))

        const updated = dialog.tempSelectedIds.filter(
            (item) => !removed.includes(getItemKey(item)),
        )

        for (const key of added) {
            const option = options.find(
                (o) => getItemKey(buildItemFromOption(o)) === key,
            )
            if (option) {
                updated.push(buildItemFromOption(option))
            }
        }

        setDialog((prev) => ({ ...prev, tempSelectedIds: updated }))
    }

    const handleConfirm = () => {
        const toAdd = dialog.tempSelectedIds.filter(
            (item) =>
                !dialog.selectedIds.some((s) => getItemKey(s) === getItemKey(item)),
        )
        const toDelete = dialog.selectedIds.filter(
            (item) =>
                !dialog.tempSelectedIds.some((t) => getItemKey(t) === getItemKey(item)),
        )
        setDialog((prev) => ({
            ...prev,
            changeSummary: { toAdd, toDelete },
            isConfrim: true,
        }))
    }

    const cancleConfirm = () => {
        setDialog((prev) => ({ ...prev, isConfrim: false }))
    }

    const { mutate: mutateInsert, isPending: isPendingInsert } = useMutation({
        mutationFn: async (payload: TInsertPayload) => {
            const response = await insertMutationFn(payload)
            if (!response.success) throw new Error(response.error)
            return response
        },
    })

    const { mutate: mutateDelete, isPending: isPendingDelete } = useMutation({
        mutationFn: async (payload: TDeletePayload) => {
            const response = await deleteMutationFn(payload)
            if (!response.success) throw new Error(response.error)
            return response
        },
    })

    const handleCommit = async () => {
        const row = dialog.editData
        if (!row) return

        for (const item of dialog.changeSummary.toDelete) {
            try {
                await new Promise<void>((resolve, reject) => {
                    mutateDelete(buildDeletePayload(row, item), {
                        onSuccess: () => resolve(),
                        onError: (err) => reject(err),
                    })
                })
            } catch (err) {
                toast.error(
                    `Delete failed: ${err instanceof Error ? err.message : String(err)}`,
                )
                setDialog((prev) => ({ ...prev, isError: true }))
                return
            }
        }

        for (const item of dialog.changeSummary.toAdd) {
            try {
                await new Promise<void>((resolve, reject) => {
                    mutateInsert(buildInsertPayload(row, item), {
                        onSuccess: () => resolve(),
                        onError: (err) => reject(err),
                    })
                })
            } catch (err) {
                toast.error(
                    `Insert failed: ${err instanceof Error ? err.message : String(err)}`,
                )
                setDialog((prev) => ({ ...prev, isError: true }))
                return
            }
        }

        queryClient.invalidateQueries({ queryKey: queryKeyToInvalidate })
        toast.success('Changes saved successfully')
        closeManajement()
    }

    const backFromError = () => {
        setDialog((prev) => ({ ...prev, isError: false }))
    }

    return {
        dialog,
        setDialog,
        openManajement,
        closeManajement,
        handleComboChange,
        handleConfirm,
        cancleConfirm,
        handleCommit,
        backFromError,
        isPendingCommit: isPendingInsert || isPendingDelete,
        getItemLabel,
    }
}