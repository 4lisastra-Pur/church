import { useEffect } from 'react'
import { useForm } from '@tanstack/react-form'

import { Button } from '#/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '#/components/ui/dialog'
import { Input } from '#/components/ui/input'
import type { usePostAccessDialog } from '#/hooks/access/usePostAccessDialog'

type PostAccessDialogProps = ReturnType<typeof usePostAccessDialog>

export function PostAccessManajement({
  dialogInput,
  setDialogInput,
  closeInput,
  confrimInput,
  cancleConfrimInput,
  mutateInsert,
  isPendingInsert,
}: PostAccessDialogProps) {
  const form = useForm({
    defaultValues: {
      name: '',
      description: '',
    },
    onSubmit: async ({ value }) => {
      // confrimInput({ ...value, createIdUser: 0 })
      setDialogInput((prev) => ({
        ...prev,
        data: { ...prev.data, ...value, createIdUser: 0 },
      }))
      confrimInput()
    },
  })

  // Every time the dialog closes (manual close, or after a successful
  // insert), wipe the form so the next "Add Data Application" click
  // starts clean instead of showing stale values.
  useEffect(() => {
    if (!dialogInput.isOpen) {
      form.reset()
    }
  }, [dialogInput.isOpen])

  return (
    <Dialog
      open={dialogInput.isOpen}
      onOpenChange={(open: boolean) => !open && closeInput()}
    >
      <DialogContent showCloseButton={false} className="sm:max-w-2xl w-fit">
        <DialogTitle>
          <p className="text-2xl">Insert New Access</p>
        </DialogTitle>
        <DialogDescription>
          Insert new Access data manualy for Access name and the description of
          the Access.
        </DialogDescription>
        {!dialogInput.isConfrim ? (
          // Insert Data
          <form
            onSubmit={(e) => {
              e.preventDefault()
              e.stopPropagation()
              form.handleSubmit()
            }}
          >
            <div className="flex flex-col space-y-2">
              <form.Field
                name="name"
                validators={{
                  onChange: ({ value }) =>
                    !value.trim() ? 'Access name is required' : undefined,
                }}
              >
                {(field) => (
                  <div>
                    <span className="w-32">Access Name</span>
                    <Input
                      type="text"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                    />
                    {field.state.meta.isTouched &&
                      field.state.meta.errors.length > 0 && (
                        <p className="text-xs text-red-500">
                          {field.state.meta.errors.join(', ')}
                        </p>
                      )}
                  </div>
                )}
              </form.Field>

              <form.Field
                name="description"
                validators={{
                  onChange: ({ value }) =>
                    !value.trim() ? 'Description name is required' : undefined,
                }}
              >
                {(field) => (
                  <div>
                    <span className="w-32">Description</span>
                    <Input
                      type="text"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                    />
                    {field.state.meta.isTouched &&
                      field.state.meta.errors.length > 0 && (
                        <p className="text-xs text-red-500">
                          {field.state.meta.errors.join(', ')}
                        </p>
                      )}
                  </div>
                )}
              </form.Field>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 ">
              <Button
                type="button"
                onClick={() => closeInput()}
                className="bg-red-400 hover:bg-red-400"
              >
                Close
              </Button>
              <form.Subscribe
                selector={(state) =>
                  [state.canSubmit, state.isSubmitting] as const
                }
              >
                {([canSubmit, isSubmitting]) => (
                  <Button
                    type="submit"
                    disabled={!canSubmit || isSubmitting}
                    className="bg-green-400 hover:bg-green-500"
                  >
                    Input
                  </Button>
                )}
              </form.Subscribe>
            </div>
          </form>
        ) : (
          // Confrim Insert
          <div>
            <div>
              <div className="flex flex-row ">
                <div className="w-32">Access Name</div>
                <div>
                  :<span className="ml-4">{dialogInput.data.name}</span>
                </div>
              </div>
              <div className="flex flex-row">
                <div className="w-32">Description</div>
                <div>
                  :<span className="ml-4">{dialogInput.data.description}</span>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-row items-center justify-between gap-4">
              <Button
                onClick={() => cancleConfrimInput()}
                className="bg-red-400 hover:bg-red-400"
              >
                Back
              </Button>
              <Button
                onClick={() =>
                  !isPendingInsert && mutateInsert(dialogInput.data)
                }
                disabled={isPendingInsert}
                className="bg-green-400 hover:bg-green-500"
              >
                {!isPendingInsert ? (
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
      </DialogContent>
    </Dialog>
  )
}
