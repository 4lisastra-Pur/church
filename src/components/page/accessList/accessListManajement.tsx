import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '#/components/ui/dialog'
import { Button } from '#/components/ui/button'
import {
    Combobox,
    ComboboxChip,
    ComboboxChips,
    ComboboxChipsInput,
    ComboboxContent,
    ComboboxEmpty,
    ComboboxItem,
    ComboboxList,
    ComboboxValue,
} from '#/components/ui/combobox'
import type { useAccessListManajementDialog } from '#/hooks/accessList/useAccessListManajementDialog'

type AccessListManajementProps = ReturnType<
    typeof useAccessListManajementDialog
>

export function AccessListManajement({
    dialog,
    closeManajement,
    handleComboChange,
    handleConfirm,
    cancleConfirm,
    handleCommit,
    backFromError,
    isPendingCommit,
    options,
    isLoadingOptions,
}: AccessListManajementProps) {
    const tempKeys = dialog.tempSelectedIds.map((item) => item.accessDetailId)

    return (
        <>
            {dialog.isOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/50"
                    onClick={closeManajement}
                />
            )}
            <Dialog open={dialog.isOpen} modal={false}>
                <DialogContent showCloseButton={false}>
                    <DialogHeader>
                        <DialogTitle>
                            <p className="text-2xl">Manajement Access</p>
                            <p className="text-2xl">[ {dialog.editData?.name} ]</p>
                            <p className="text-sm mt-4 text-gray-400">
                                Assign access details here, changes are applied after commit.
                            </p>
                        </DialogTitle>
                        <DialogDescription asChild>
                            <div>
                                {dialog.isError ? (
                                    <div>
                                        <p className="text-red-500 font-bold">
                                            Something went wrong.
                                        </p>
                                        <p className="text-sm text-gray-400">
                                            Check the toast for details. Review your changes and try
                                            again.
                                        </p>
                                        <div className="mt-6 flex justify-between">
                                            <Button
                                                onClick={backFromError}
                                                className="bg-gray-400 hover:bg-gray-500"
                                            >
                                                Back
                                            </Button>
                                            <Button onClick={handleCommit} disabled={isPendingCommit}>
                                                Retry
                                            </Button>
                                        </div>
                                    </div>
                                ) : !dialog.isConfrim ? (
                                    <div>
                                        {isLoadingOptions ? (
                                            <div>Loading Data ...</div>
                                        ) : (
                                            <Combobox
                                                items={options}
                                                multiple
                                                value={tempKeys}
                                                onValueChange={handleComboChange}
                                            >
                                                <ComboboxChips>
                                                    <ComboboxValue>
                                                        {dialog.tempSelectedIds.map((item) => (
                                                            <ComboboxChip key={item.accessDetailId}>
                                                                {item.accessDetailName}
                                                            </ComboboxChip>
                                                        ))}
                                                    </ComboboxValue>
                                                    <ComboboxChipsInput placeholder="Add access detail..." />
                                                </ComboboxChips>
                                                <ComboboxContent>
                                                    <ComboboxEmpty>No access details found.</ComboboxEmpty>
                                                    <ComboboxList>
                                                        {(option) => (
                                                            <ComboboxItem key={option.id} value={option.id}>
                                                                {option.name}
                                                            </ComboboxItem>
                                                        )}
                                                    </ComboboxList>
                                                </ComboboxContent>
                                            </Combobox>
                                        )}

                                        <div className="mt-6 flex justify-between">
                                            <Button
                                                onClick={closeManajement}
                                                className="bg-red-400 hover:bg-red-500"
                                            >
                                                Close
                                            </Button>
                                            <Button
                                                onClick={handleConfirm}
                                                className="bg-yellow-400 hover:bg-yellow-500"
                                            >
                                                Confirm
                                            </Button>
                                        </div>
                                    </div>
                                ) : (
                                    <div>
                                        {dialog.changeSummary.toAdd.length > 0 && (
                                            <div className="mb-3">
                                                <p className="font-bold text-green-500">Adding:</p>
                                                {dialog.changeSummary.toAdd.map((item) => (
                                                    <div
                                                        key={item.accessDetailId}
                                                        className="text-sm text-gray-500"
                                                    >
                                                        + {item.accessDetailName}
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                        {dialog.changeSummary.toDelete.length > 0 && (
                                            <div className="mb-3">
                                                <p className="font-bold text-red-500">Removing:</p>
                                                {dialog.changeSummary.toDelete.map((item) => (
                                                    <div
                                                        key={item.accessListId}
                                                        className="text-sm text-gray-500"
                                                    >
                                                        - {item.accessDetailName}
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                        {dialog.changeSummary.toAdd.length === 0 &&
                                            dialog.changeSummary.toDelete.length === 0 && (
                                                <p className="text-gray-400 text-sm">
                                                    No changes made.
                                                </p>
                                            )}

                                        <div className="mt-6 flex justify-between">
                                            <Button
                                                onClick={cancleConfirm}
                                                className="bg-red-400 hover:bg-red-500"
                                            >
                                                Back
                                            </Button>
                                            <Button
                                                onClick={handleCommit}
                                                disabled={
                                                    isPendingCommit ||
                                                    (dialog.changeSummary.toAdd.length === 0 &&
                                                        dialog.changeSummary.toDelete.length === 0)
                                                }
                                                className="bg-green-400 hover:bg-green-500"
                                            >
                                                {isPendingCommit ? 'Saving...' : 'Commit'}
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </DialogDescription>
                    </DialogHeader>
                </DialogContent>
            </Dialog>
        </>
    )
}