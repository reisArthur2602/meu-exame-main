import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  variant?: "default" | "login";
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, variant = "default", type, ...props }, ref) => {
    return (
      <input
        type={type}
        ref={ref}
        className={cn(
          "w-full border border-border bg-surface/80 px-5 text-[15px] text-text-primary outline-none transition placeholder:text-[#9f988f] focus:border-accent focus:ring-4 focus:ring-accent/10 focus:bg-surface disabled:cursor-not-allowed disabled:opacity-50",
          variant === "login" ? "h-14 rounded-md" : "h-12 rounded-full",
          className
        )}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export { Input };
