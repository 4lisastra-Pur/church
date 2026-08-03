import { useQuery } from '@tanstack/react-query'
import { useManajementDialog } from '../use-manajement-dialog'
import { getAccessDetail } from '#/db/access/accessDetail'
import { postAccessList, deleteAccessList } from '#/db/access/accessList'
import type {
    iManajementAccess,
    iPostAccessList,
    iDelAccessList,
} from '#/data/interface/access'
import {
    initDialogAccessListManajement,
    type Data,
} from '#/lib/dialog/accessListManajementDialog'

type AccessDetailOption = Awaited<ReturnType<typeof getAccessDetail>>['data'][number]

export function useAccessListManajementDialog() {
    const { data: accessDetailResponse, isLoading: isLoadingOptions } = useQuery(
        {
            queryKey: ['accessDetailOptions'],
            queryFn: async () => {
                const res = await getAccessDetail()
                if (!res.success) throw new Error(res.error)
                return res.data
            },
        },
    )
    const options = accessDetailResponse ?? []

    const dialog = useManajementDialog<
        Data,
        iManajementAccess,
        AccessDetailOption,
        iPostAccessList,
        iDelAccessList
    >({
        initState: initDialogAccessListManajement,
        getRowItems: (row) => row.accessList,
        getItemKey: (item) => item.accessDetailId,
        buildItemFromOption: (option) => ({
            accessListId: 0, // not in DB yet — placeholder until commit
            accessDetailId: option.id,
            accessDetailName: option.name,
        }),
        buildInsertPayload: (row, item) => ({
            access: row.id,
            accessDetail: item.accessDetailId,
            createIdUser: 0, // TODO: wire actual logged-in user id
        }),
        buildDeletePayload: (row, item) => ({
            id: item.accessListId,
            createIdUser: 0, // TODO: wire actual logged-in user id
        }),
        insertMutationFn: (payload) => postAccessList({ data: payload }),
        deleteMutationFn: (payload) => deleteAccessList({ data: payload }),
        queryKeyToInvalidate: ['getAccessListGroup'],
        getItemLabel: (item) => item.accessDetailName,
    })

    const handleComboChange = (newIds: number[]) => {
        dialog.handleComboChange(newIds, options)
    }

    return {
        ...dialog,
        handleComboChange, // overrides the generic one — closes over `options`
        options,
        isLoadingOptions,
    }
}