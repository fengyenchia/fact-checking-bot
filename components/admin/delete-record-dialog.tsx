"use client"

import { AlertDialog } from "@base-ui/react/alert-dialog"
import { useRef, useState, useTransition } from "react"
import { Button } from "@/components/ui/button"
import type { AdminFormState } from "./form"

type DeleteRecordProps = {
  itemLabel: "帳號" | "案例"
  description: string
  action: () => Promise<AdminFormState>
}

export function DeleteRecordDialog({ itemLabel, description, action }: DeleteRecordProps) {
  const cancel = useRef<HTMLButtonElement>(null)
  const [error, setError] = useState<string>()
  const [pending, startTransition] = useTransition()

  function confirmDeletion() {
    if (pending) return
    setError(undefined)
    startTransition(async () => {
      const result = await action()
      setError(result.error)
    })
  }

  return (
    <AlertDialog.Root onOpenChange={(open, details) => {
      if (!open && pending) details.cancel()
      if (open) setError(undefined)
    }}>
      <AlertDialog.Trigger render={<Button type="button" variant="outline" className="min-h-11 px-4 text-destructive hover:text-destructive" />}>
        刪除{itemLabel}
      </AlertDialog.Trigger>
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="fixed inset-0 z-50 bg-black/40" />
        <AlertDialog.Popup
          initialFocus={cancel}
          aria-busy={pending}
          className="fixed top-1/2 left-1/2 z-50 w-[min(24rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 space-y-3 rounded-xl border border-border bg-background p-5 shadow-xl"
        >
          <AlertDialog.Title className="text-lg font-semibold">確認刪除{itemLabel}</AlertDialog.Title>
          <AlertDialog.Description className="text-sm break-words text-muted-foreground">
            {description}
          </AlertDialog.Description>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <div className="flex flex-wrap justify-end gap-2 pt-1">
            <AlertDialog.Close
              ref={cancel}
              disabled={pending}
              render={<Button type="button" variant="outline" className="min-h-11 px-4" />}
            >
              取消
            </AlertDialog.Close>
            <Button
              type="button"
              disabled={pending}
              onClick={confirmDeletion}
              className="min-h-11 bg-destructive px-4 text-white hover:bg-destructive/90 active:bg-destructive/90"
            >
              {pending ? "刪除中…" : "確認刪除"}
            </Button>
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}
