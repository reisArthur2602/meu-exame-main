"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap font-bold transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none",
  {
    variants: {
      variant: {
        primary: "bg-dark text-text-inverse hover:bg-black hover:-translate-y-px",
        accent: "bg-accent text-white hover:bg-accent-hover hover:-translate-y-px",
        secondary:
          "bg-surface border border-border-soft text-text-primary hover:border-border-strong hover:-translate-y-px",
        ghost: "bg-transparent text-text-primary hover:bg-surface-muted",
        danger: "bg-danger text-white hover:opacity-90",
        outline:
          "bg-transparent border border-border text-text-primary hover:bg-surface",
      },
      size: {
        sm: "h-9 px-3 text-xs rounded-full",
        md: "h-11 px-5 text-[13px] rounded-full",
        lg: "h-12 px-6 text-sm rounded-full",
        icon: "h-10 w-10 rounded-full",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
