"use client";

import { useState } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/card";

export default function KidsAchievementsPage() {
  const [note, setNote] = useState(false);
  return <div><Link href="/kids" className="inline-flex min-h-11 items-center rounded-full px-3 text-sm font-bold text-[#57746b] hover:bg-white">← My space</Link><p className="mt-5 text-sm font-semibold text-[#61817a]">Every bit counts</p><h1 className="mt-2 text-3xl font-bold">My wins ⭐</h1><Card className="mt-6 bg-[#fff1d2]"><span className="text-3xl">✨</span><h2 className="mt-3 text-lg font-bold">I made my own breakfast!</h2><p className="mt-2 text-sm text-[#617574]">A proud moment · sample</p><button onClick={() => setNote(true)} className="mt-5 min-h-11 rounded-full bg-white px-5 text-sm font-bold">Shared with my family 💛</button>{note && <p role="status" className="mt-3 text-sm font-semibold text-[#6b5a2c]">This demo moment is already shared with your family.</p>}</Card><p className="mt-4 text-xs text-[#84908b]">Sample achievement only · you can choose what to share.</p></div>;
}
