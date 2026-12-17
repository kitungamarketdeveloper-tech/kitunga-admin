import * as Primitive from "@radix-ui/react-switch";
import type { ComponentProps } from "react";
import { cn } from "./utils";
export function Switch({
  className,
  ...props
}: ComponentProps<typeof Primitive.Root>) {
  return (
    <Primitive.Root
      data-slot="switch"
      className={cn(
        "inline-flex h-7 w-12 shrink-0 items-center rounded-full bg-input data-[state=checked]:bg-primary disabled:opacity-60 focus-visible:ring-2",
        className,
      )}
      {...props}
    >
      <Primitive.Thumb
        data-slot="switch-thumb"
        className="block size-5 rounded-full bg-white shadow-sm translate-x-1 transition-transform data-[state=checked]:translate-x-6"
      />
    </Primitive.Root>
  );
}
