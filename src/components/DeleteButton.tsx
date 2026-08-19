"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function DeleteButton({
  url,
  confirmText,
  label = "מחיקה",
  redirectTo,
  className = "",
}: {
  url: string;
  confirmText: string;
  label?: string;
  redirectTo?: string;
  className?: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleClick() {
    if (!confirm(confirmText)) return;
    setLoading(true);
    try {
      await fetch(url, { method: "DELETE" });
      if (redirectTo) {
        router.push(redirectTo);
      }
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      onClick={handleClick}
      disabled={loading}
      className={`text-sm font-medium text-red-600 hover:text-red-700 disabled:opacity-50 ${className}`}
    >
      {loading ? "מוחק…" : label}
    </button>
  );
}
