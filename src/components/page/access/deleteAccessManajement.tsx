import { Button } from '#/components/ui/button'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from '#/components/ui/dialog'
import type { useDeleteAccessDialog } from '#/hooks/access/useDeleteAccessDialog'

type DeleteAccessDialogProps = ReturnType<typeof useDeleteAccessDialog>

export function DeleteAccessManajement({
    dialogInput,
    closeInput,
    mutateDelete,
    isPendingDelete,
}: DeleteAccessDialogProps) {
    return (
        <Dialog
            open={dialogInput.isOpen}
            onOpenChange={(open) => !open && closeInput()}
        >
            <DialogContent showCloseButton={false} className="sm:max-w-2xl w-fit">
                <DialogTitle>
                    <p className="text-2xl">Delete</p>
                    <p className="text-sm text-gray-400">
                        This Data will Permanent Delete
                    </p>
                </DialogTitle>
                <DialogDescription>
                    <div>
                        <div className="flex flex-row ">
                            <div className="w-32">You are Delete</div>
                            <div>: {dialogInput.data.name}</div>
                        </div>
                        <div className="flex flex-row">
                            <div className="w-32">Description</div>
                            <div>: {dialogInput.data.description}</div>
                        </div>
                    </div>
                    <div className="mt-6 flex flex-row items-center justify-between gap-4">
                        <Button
                            onClick={() => closeInput()}
                            className="bg-red-400 hover:bg-red-400"
                        >
                            Close
                        </Button>
                        <Button
                            onClick={() => mutateDelete(dialogInput.data)}
                            disabled={isPendingDelete}
                        >
                            {!isPendingDelete ? (
                                <span>Delete</span>
                            ) : (
                                <div className="flex flex-row ">
                                    <svg
                                        className="mr-2 size-4 animate-spin"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                    >
                                        <circle
                                            className="opacity-25"
                                            cx="12"
                                            cy="12"
                                            r="10"
                                            stroke="currentColor"
                                            strokeWidth="4"
                                        />
                                        <path
                                            className="opacity-75"
                                            fill="currentColor"
                                            d="M4 12a8 8 0 018-8v8z"
                                        />
                                    </svg>
                                    <span>Deleteing...</span>
                                </div>
                            )}
                        </Button>
                    </div>
                </DialogDescription>
            </DialogContent>
        </Dialog>
    )
}