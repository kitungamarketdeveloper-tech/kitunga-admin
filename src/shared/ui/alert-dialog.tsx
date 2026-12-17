import "./alert-dialog.css";
import * as Dialog from "@radix-ui/react-alert-dialog";
import type { ComponentProps } from "react";
import { cn } from "./utils";
export const AlertDialog = Dialog.Root;
export const AlertDialogTrigger = Dialog.Trigger;
export const AlertDialogCancel = Dialog.Cancel;
export const AlertDialogAction = Dialog.Action;
export const AlertDialogTitle = Dialog.Title;
export const AlertDialogDescription = Dialog.Description;
export function AlertDialogContent({
  className,
  ...props
}: ComponentProps<typeof Dialog.Content>) {
  return (
    <Dialog.Portal>
      <Dialog.Overlay
        data-slot="alert-dialog-overlay"
        className="fixed inset-0 z-50 bg-black/40"
      />
      <Dialog.Content
        data-slot="alert-dialog-content"
        className={cn(
          "fixed left-1/2 top-1/2 z-50 grid w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 gap-4 rounded-xl border bg-white p-6 shadow-lg sm:max-w-lg",
          className,
        )}
        {...props}
      />
    </Dialog.Portal>
  );
}
