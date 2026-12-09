"use client";

import { Card } from "@/components/ui/card";
import { ActivityFeed } from "@/components/parent/activity-feed";
import { useDemoFamily } from "@/components/demo/use-demo-family";
import { useI18n } from "@/lib/i18n/provider";

/** Full history of what the children did and what the family decided. */
export default function HistoryPage() {
  const { t } = useI18n();
  const { family, ready } = useDemoFamily();
  const events = family.activity ?? [];
  return <div>
    <h1 className="text-3xl md:text-4xl">{t("pnav.history")}</h1>
    <p className="mt-2 text-[#617574]">{t("track.feed")}</p>
    <Card className="mt-6">{!ready ? <div className="h-16 animate-pulse rounded bg-[#edf0e9]" /> : events.length ? <ActivityFeed events={events} kids={family.children} /> : <p className="text-[#718078]">{t("track.empty", { name: family.children[0]?.name ?? "" })}</p>}</Card>
  </div>;
}
