"use client";

import { AlertDialog } from "@base-ui/react/alert-dialog";
import { digiatReportUrl } from "./types";

export function ReportLinkDialog({ className }: { className: string }) {
  return (
    <AlertDialog.Root>
      <AlertDialog.Trigger className={className}>前往通報</AlertDialog.Trigger>
      <AlertDialog.Portal className="w-screen h-screen bg-black/30 fixed inset-0 z-100">
        <AlertDialog.Backdrop className="fixed inset-0 z-100" />
        <AlertDialog.Popup className="widget-font fixed top-1/2 left-1/2 z-101 w-[min(24rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 space-y-6 rounded-widget border border-border bg-white p-6 text-center text-black shadow-xl">
          <AlertDialog.Title className="text-widget-body font-semibold">
            您即將前往【數發部網路詐騙通報查詢網】，進行詐騙通報。
          </AlertDialog.Title>
          <div className="grid grid-cols-2 gap-3">
            <AlertDialog.Close className="btn btn-black min-h-11 focus-visible:outline-2 focus-visible:outline-ring">
              取消
            </AlertDialog.Close>
            <a href={digiatReportUrl} target="_blank" rel="noopener noreferrer" className="btn btn-yellow min-h-11 focus-visible:outline-2 focus-visible:outline-ring">
              確認
            </a>
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
