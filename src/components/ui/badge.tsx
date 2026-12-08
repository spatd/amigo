import type { HTMLAttributes } from "react";
export function Badge({ className = "", ...props }: HTMLAttributes<HTMLSpanElement>) {
  return <span className={`inline-flex items-center gap-1.5 rounded-full bg-[var(--mint-wash)] px-3 py-1 text-xs font-bold text-[#24645e] ${className}`} {...props} />;
}
