import type { HTMLAttributes } from "react";
export function Card({ className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={`rounded-[26px] border border-[var(--line)] bg-white p-6 shadow-[0_1px_0_rgba(20,60,62,.04),0_14px_30px_-18px_rgba(20,60,62,.22)] ${className}`} {...props} />;
}
