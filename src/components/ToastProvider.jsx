"use client";

import { Toaster, toast } from "sonner";

export function useToast() {
  return {
    success: (message) => toast.success(message),
    error: (message) => toast.error(message),
    info: (message) => toast.info(message),
    warning: (message) => toast.warning(message),
  };
}

export default function ToastProvider({ children }) {
  return (
    <>
      {children}
      <Toaster position="top-right" richColors closeButton expand visibleToasts={4} />
    </>
  );
}
