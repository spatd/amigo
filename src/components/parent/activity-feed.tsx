"use client";

import { AnimatePresence, motion } from "motion/react";
import { AmiCoin } from "@/components/coins/ami-coin";
import { Sticker } from "@/components/stickers/sticker";
import { taskById } from "@/lib/tasks/catalog";
import type { ActivityEvent, DemoChild } from "@/lib/demo/family-store";
import { useI18n } from "@/lib/i18n/provider";
import type { MessageKey } from "@/lib/i18n/messages";

export function useTimeAgo() {
  const { t } = useI18n();
  return (iso: string) => {
    const min = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
    if (min < 1) return t("track.justNow");
    if (min < 60) return t("track.minAgo", { n: min });
    if (min < 60 * 24) return t("track.hAgo", { n: Math.round(min / 60) });
    return t("track.dAgo", { n: Math.round(min / 1440) });
  };
}

/** Timeline of what children did: tasks, coins, reward requests. */
export function ActivityFeed({ events, kids, limit }: { events: ActivityEvent[]; kids: DemoChild[]; limit?: number }) {
  const { t } = useI18n();
  const ago = useTimeAgo();
  const list = limit ? events.slice(0, limit) : events;
  const nameOf = (id: string) => kids.find((k) => k.id === id)?.name ?? "";
  return <ol className="relative space-y-2 before:absolute before:bottom-3 before:left-[22px] before:top-3 before:w-0.5 before:rounded-full before:bg-[var(--line)]">
    <AnimatePresence initial={false}>
      {list.map((e) => {
        const name = nameOf(e.childId);
        const task = e.taskId && !e.taskId.startsWith("unit-") ? taskById(e.taskId) : undefined;
        const unitBonus = e.taskId?.startsWith("unit-");
        const sticker = e.kind === "task" ? (unitBonus ? "chest" : task?.id ?? "star") : e.kind === "connected" ? "hug" : e.sticker ?? null;
        const text = e.kind === "task"
          ? (unitBonus ? `${name}: ${t(`unit.${e.taskId!.slice(5)}` as MessageKey)} ✦` : t("track.did", { name, task: task ? t(`task.${task.id}` as MessageKey) : e.taskId ?? "" }))
          : e.kind === "reward-request" ? t("track.asked", { name, reward: e.rewardTitle ?? "" })
            : e.kind === "reward-given" ? t("track.given", { reward: e.rewardTitle ?? "" })
              : e.kind === "reward-declined" ? t("track.declined", { reward: e.rewardTitle ?? "" })
                : e.kind === "claim" ? t("track.claim", { name, task: e.title ?? "" })
                  : e.kind === "claim-approved" ? t("track.claimApproved", { task: e.title ?? "" })
                    : e.kind === "claim-rejected" ? t("track.claimRejected", { task: e.title ?? "" })
                      : t("track.connected", { name });
        return <motion.li key={e.id} layout initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: .3, ease: [.23, 1, .32, 1] }} className="relative flex items-center gap-3 rounded-2xl bg-white p-3 shadow-[0_1px_0_var(--line)]">
          <span className="relative z-[1] grid size-11 shrink-0 place-items-center rounded-full bg-[var(--mint-wash)] text-xl"><Sticker id={sticker ?? "gift"} size={30} /></span>
          <div className="min-w-0 flex-1"><p className="font-semibold leading-snug">{text}</p><p className="text-xs text-[#87928b]">{ago(e.at)}{e.kind === "task" && e.coins === 0 ? ` · ${t("track.repeat")}` : ""}</p></div>
          {e.coins !== 0 && <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-sm font-extrabold ${e.coins > 0 ? "bg-[#fff4cf] text-[#6d5216]" : "bg-[#f2f0ea] text-[#6b6b60]"}`}><AmiCoin size={18} />{e.coins > 0 ? `+${e.coins}` : e.coins}</span>}
        </motion.li>;
      })}
    </AnimatePresence>
  </ol>;
}
