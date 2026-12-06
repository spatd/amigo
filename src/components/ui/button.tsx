import type { ButtonHTMLAttributes } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { tone?: "primary" | "quiet" | "coral" };
export function Button({ tone = "primary", className = "", ...props }: Props) {
  const colors = { primary: "bg-[#167f78] text-white hover:bg-[#116a64]", quiet: "bg-white text-[#183334] border border-[#e6e8de] hover:bg-[#f4f6ef]", coral: "bg-[#f47f67] text-white hover:bg-[#df6f58]" };
  return <button className={`inline-flex min-h-11 items-center justify-center rounded-full px-5 py-3 text-sm font-semibold transition-colors disabled:opacity-50 ${colors[tone]} ${className}`} {...props} />;
}
