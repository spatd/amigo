import type { HTMLAttributes } from "react";
export function Badge({ className = "", ...props }: HTMLAttributes<HTMLSpanElement>) {
  return <span className={`inline-flex items-center rounded-full bg-[#e5f4eb] px-3 py-1 text-xs font-semibold text-[#24645e] ${className}`} {...props} />;
}
