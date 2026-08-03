import { Button } from '#/components/ui/button'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from '#/components/ui/dialog'
import type { useDisEnableAccessDialog } from '#/hooks/access/useDisEnableAccessDialog'

type DisEnableAccessDialogProps = ReturnType<typeof useDisEnableAccessDialog>

export function DisEnableAccessManajement({
    dialogInput,
    closeInput,
    mutateDisEnable,
    isPendingDisEnable,
}: DisEnableAccessDialogProps) {
    return (
        <Dialog
            open={dialogInput.isOpen}
            onOpenChange={(open) => !open && closeInput()}
        >
            <DialogContent showCloseButton={false} className="sm:max-w-2xl w-fit">
                <DialogTitle>
                    <p className="text-2xl">
                        {dialogInput.data.active ? (
                            <span>Disable</span>
                        ) : (
                            <span>Enable</span>
                        )}{' '}
                        Access
                    </p>
                    <p className="text-sm text-gray-400">
                        If this access is disabled, users assigned to it will lose the
                        permissions it grants.
                    </p>
                </DialogTitle>
                <DialogDescription>
                    <div>
                        <div className="flex flex-row ">
                            <div className="w-32">
                                You are{' '}
                                {dialogInput.data.active ? (
                                    <span>Disable</span>
                                ) : (
                                    <span>Enable</span>
                                )}{' '}
                            </div>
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
                            onClick={() => mutateDisEnable(dialogInput.data)}
                            disabled={isPendingDisEnable}
                            className={`${dialogInput.data.active ? 'bg-rose-700 hover:bg-rose-800' : 'bg-green-400 hover:bg-green-500'}`}
                        >
                            {!isPendingDisEnable ? (
                                <span>{dialogInput.data.active ? 'Disable' : 'Enable'}</span>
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
                                    <span>
                                        {dialogInput.data.active
                                            ? 'Disableing...'
                                            : 'Enableing...'}
                                    </span>
                                </div>
                            )}
                        </Button>
                    </div>
                </DialogDescription>
            </DialogContent>
        </Dialog>
    )
}