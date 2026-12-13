"use client";

import type { ComponentProps } from "react";
import * as Primitive from "radix-ui/tooltip";

export const TooltipProvider = Primitive.Provider;
export const Tooltip = Primitive.Root;
export const TooltipTrigger = Primitive.Trigger;

export function TooltipContent({
  className,
  sideOffset = 7,
  ...props
}: ComponentProps<typeof Primitive.Content>) {
  return (
    <Primitive.Portal>
      <Primitive.Content
        className={["signature-tooltip", className].filter(Boolean).join(" ")}
        sideOffset={sideOffset}
        {...props}
      />
    </Primitive.Portal>
  );
}
