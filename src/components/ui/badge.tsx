import * as React from "react";
import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";

const badgeVariants = cva(
  "inline-flex items-center gap-1 min-h-[1.6rem] px-3 rounded-full text-[11px] font-semibold",
  {
    variants: {
      variant: {
        default: "bg-surface-muted text-text-secondary",
        accent: "bg-accent-soft text-accent",
        success: "bg-success-bg text-success-text",
        dark: "bg-dark text-text-inverse",
        outline: "border border-border bg-transparent text-text-secondary",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
