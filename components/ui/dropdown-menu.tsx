"use client";

import type { ComponentProps } from "react";
import * as Dropdown from "radix-ui/dropdown-menu";

export const DropdownMenu = Dropdown.Root;
export const DropdownMenuTrigger = Dropdown.Trigger;

export function DropdownMenuContent({
  className,
  sideOffset = 8,
  ...props
}: ComponentProps<typeof Dropdown.Content>) {
  return (
    <Dropdown.Portal>
      <Dropdown.Content
        className={["signature-dropdown", className].filter(Boolean).join(" ")}
        sideOffset={sideOffset}
        {...props}
      />
    </Dropdown.Portal>
  );
}

export function DropdownMenuItem({
  className,
  ...props
}: ComponentProps<typeof Dropdown.Item>) {
  return (
    <Dropdown.Item
      className={["signature-dropdown-item", className]
        .filter(Boolean)
        .join(" ")}
      {...props}
    />
  );
}
