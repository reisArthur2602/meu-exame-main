"use client";

import { Toaster as Sonner } from "sonner";

export function Toaster() {
  return (
    <Sonner
      position="top-right"
      richColors
      closeButton
      toastOptions={{
        classNames: {
          toast:
            "!bg-surface !border-border-soft !text-text-primary !shadow-card !rounded-md !font-sans",
          title: "!font-sans !font-semibold",
          description: "!text-text-secondary",
        },
      }}
    />
  );
}
