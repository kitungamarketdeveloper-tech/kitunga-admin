import * as Primitive from "@radix-ui/react-dialog";
import type { ComponentProps } from "react";
import { cn } from "./utils";
export const Dialog = Primitive.Root,
  DialogTitle = Primitive.Title,
  DialogDescription = Primitive.Description;
export function DialogContent({
  className,
  ...props
}: ComponentProps<typeof Primitive.Content>) {
  return (
    <Primitive.Portal>
      <Primitive.Overlay
        data-slot="dialog-overlay"
        className="fixed inset-0 z-50 bg-black/40"
      />
      <Primitive.Content
        data-slot="dialog-content"
        className={cn(
          "fixed top-1/2 left-1/2 z-50 -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-white p-6 max-h-[94dvh] overflow-y-auto",
          className,
        )}
        {...props}
      />
    </Primitive.Portal>
  );
}
