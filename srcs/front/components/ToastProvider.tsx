"use client";

import dynamic from "next/dynamic";

const Toaster = dynamic(() => import("sonner").then((module) => module.Toaster), { ssr: false });

export function ToastProvider() {
  return <Toaster position="top-right" richColors closeButton />;
}
