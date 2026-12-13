"use client";

import type { ComponentProps } from "react";
import * as Dialog from "radix-ui/dialog";

export const Sheet = Dialog.Root;
export const SheetTrigger = Dialog.Trigger;
export const SheetClose = Dialog.Close;
export const SheetTitle = Dialog.Title;
export const SheetDescription = Dialog.Description;

export function SheetContent({
  className,
  children,
  ...props
}: ComponentProps<typeof Dialog.Content>) {
  return (
    <Dialog.Portal>
      <Dialog.Overlay className="signature-sheet-overlay" />
      <Dialog.Content
        className={["signature-sheet", className].filter(Boolean).join(" ")}
        {...props}
      >
        {children}
      </Dialog.Content>
    </Dialog.Portal>
  );
}
