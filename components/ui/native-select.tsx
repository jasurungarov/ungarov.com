import type { ComponentProps } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "../../lib/utils";

export function NativeSelect({
  className,
  ...props
}: ComponentProps<"select">) {
  return (
    <span className="relative inline-flex min-w-0 items-center">
      <select
        data-slot="native-select"
        className={cn(
          "min-h-11 w-full min-w-0 appearance-none rounded-md border border-input bg-background py-2 pr-8 pl-3 text-base text-foreground outline-none hover:border-ring/70 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/25 disabled:opacity-50 md:text-sm",
          className,
        )}
        {...props}
      />
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute right-2.5 size-4 text-muted-foreground"
      />
    </span>
  );
}
