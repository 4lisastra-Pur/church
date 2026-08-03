import { Button } from '#/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '#/components/ui/dialog'
import { Input } from '#/components/ui/input'
import type { usePatchAccessDialog } from '#/hooks/access/usePatchAccessDialog'

type EditAccessDialogProps = ReturnType<typeof usePatchAccessDialog>

export function PatchAccessManajement({
  dialogPatch,
  setDialogPatch,
  closePatch,
  confrimPatch,
  cancleConfrimPatch,
  mutatePatch,
  isPendingPatch,
}: EditAccessDialogProps) {
  return (
    <Dialog
      open={dialogPatch.isOpen}
      onOpenChange={(open: boolean) => !open && closePatch()}
    >
      <DialogContent showCloseButton={false} className="sm:max-w-2xl w-fit">
        <DialogTitle>
          <p className="text-2xl">Edit Access</p>
          <p className="text-sm text-gray-400">
            Edit Access name and description.
          </p>
          <p className="text-sm text-gray-400">
            Not recomended to Edit old data, just edit if you make a mistake,
            for new data recomended to insert new one
          </p>
        </DialogTitle>
        <DialogDescription>
          {!dialogPatch.isConfrim ? (
            // Edit Data
            <div>
              <div className="flex flex-col space-y-2">
                <div>
                  <span className="w-32">Access Name</span>
                  <Input
                    type="text"
                    value={dialogPatch.data.newName}
                    onChange={(e) =>
                      setDialogPatch((prev) => ({
                        ...prev,
                        data: { ...prev.data, newName: e.target.value },
                      }))
                    }
                  />
                </div>
                <div>
                  <span className="w-32">Description</span>
                  <Input
                    type="text"
                    value={dialogPatch.data.newDescription}
                    onChange={(e) =>
                      setDialogPatch((prev) => ({
                        ...prev,
                        data: {
                          ...prev.data,
                          newDescription: e.target.value,
                        },
                      }))
                    }
                  />
                </div>
              </div>
              <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 ">
                <Button
                  onClick={() => closePatch()}
                  className="bg-red-400 hover:bg-red-400"
                >
                  Close
                </Button>
                <Button
                  onClick={() => confrimPatch()}
                  className="bg-yellow-400 hover:bg-yellow-500"
                >
                  Edit
                </Button>
              </div>
            </div>
          ) : (
            // Confrim Edit
            <div>
              <div>
                <div className="flex flex-row ">
                  <div className="w-32">Access Name</div>
                  <div>
                    :{' '}
                    {dialogPatch.data.oldName === dialogPatch.data.newName ? (
                      <span className="ml-4">{dialogPatch.data.newName}</span>
                    ) : (
                      <span className="ml-4 text-yellow-400">
                        {dialogPatch.data.oldName} --&gt;{' '}
                        {dialogPatch.data.newName}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex flex-row">
                  <div className="w-32">Description</div>
                  <div>
                    :{' '}
                    {dialogPatch.data.oldDescription ===
                      dialogPatch.data.newDescription ? (
                      <span className="ml-4">
                        {dialogPatch.data.newDescription}
                      </span>
                    ) : (
                      <span className="ml-4 text-yellow-400">
                        {dialogPatch.data.oldDescription} --&gt;{' '}
                        {dialogPatch.data.newDescription}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-row items-center justify-between gap-4">
                <Button
                  onClick={() => cancleConfrimPatch()}
                  className="bg-red-400 hover:bg-red-400"
                >
                  Back
                </Button>
                <Button
                  onClick={() =>
                    !isPendingPatch && mutatePatch(dialogPatch.data)
                  }
                  disabled={isPendingPatch}
                  className="bg-yellow-400 hover:bg-yellow-500"
                >
                  {!isPendingPatch ? (
                    <p>Save</p>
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
                      Saving...
                    </div>
                  )}
                </Button>
              </div>
            </div>
          )}
        </DialogDescription>
      </DialogContent>
    </Dialog>
  )
}
