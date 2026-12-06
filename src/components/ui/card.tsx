import type { HTMLAttributes } from "react";
export function Card({ className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={`rounded-[24px] border border-[#e6e8de] bg-white p-6 shadow-[0_10px_35px_rgba(24,51,52,.045)] ${className}`} {...props} />;
}
