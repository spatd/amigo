import type { ButtonHTMLAttributes } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { tone?: "primary" | "quiet" | "coral" | "glow" };
export function Button({ tone = "primary", className = "", ...props }: Props) {
  const tones = {
    primary: "btn-teal",
    glow: "btn-glow",
    quiet: "btn-white border border-[var(--line)]",
    coral: "bg-[#f47f67] text-white [--lip:#c95f49]",
  };
  return <button className={`btn-3d inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 py-3 text-[15px] disabled:opacity-50 ${tones[tone]} ${className}`} {...props} />;
}
