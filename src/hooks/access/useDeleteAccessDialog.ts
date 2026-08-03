import { useDeleteDialog } from '#/hooks/use-delete-dialog'
import type { iDelAccess } from '#/data/interface/access'
import { deleteAccess } from '#/db/access/access'

type DeleteAccessResponse = Awaited<ReturnType<typeof deleteAccess>>
type DeleteAccessResult = Extract<
    DeleteAccessResponse,
    { success: true }
>['data']


interface DeleteAccessPayload extends iDelAccess {
    name: string
    description: string
}

export function useDeleteAccessDialog() {
    const { dialogInput, openInput, closeInput, mutateDelete, isPendingDelete } =
        useDeleteDialog<DeleteAccessPayload, DeleteAccessResult>({
            initData: {
                id: -1,
                createIdUser: 0,
                name: '',
                description: '',
            },
            mutationFn: (payload) =>
                deleteAccess({
                    data: {
                        id: payload.id,
                        createIdUser: payload.createIdUser,
                    },
                }),
            queryKeyToInvalidate: ['getAccessGroup'],
            getSuccessLabel: (result) => result.name,
        })


    // onClick={() => deleteDialog.openDelete(row.original)}
    const openDelete = (
        accessData: { id: number; name: string; description: string },
        createIdUser = 0,
    ) => {
        openInput({
            id: accessData.id,
            createIdUser,
            name: accessData.name,
            description: accessData.description,
        })
    }

    return {
        dialogInput,
        openDelete,
        closeInput,
        mutateDelete,
        isPendingDelete,
    }
}