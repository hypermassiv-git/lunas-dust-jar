"use client";

import { useEffect, useRef, useState } from "react";
import { LegendaryDemo } from "@/components/LegendaryDemo";
import { RevenueDemo } from "@/components/RevenueDemo";
import { ShopDemo } from "@/components/ShopDemo";
import { VoteDemo } from "@/components/VoteDemo";
import { Page } from "@/components/ui";

const TABS = [
  { id: "revenue", label: "Share the revenue", View: RevenueDemo },
  { id: "vote", label: "Vote", View: VoteDemo },
  { id: "legendary", label: "Make a Legendary", View: LegendaryDemo },
  { id: "shop", label: "Shop with Nadette", View: ShopDemo },
];

export function Uses() {
  const [tab, setTab] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  // The home page links straight to a tab, such as /uses#vote.
  useEffect(() => {
    const i = TABS.findIndex((t) => t.id === location.hash.slice(1));
    if (i >= 0) setTab(i);
  }, []);

  const onKey = (e: React.KeyboardEvent) => {
    const to = { ArrowRight: (tab + 1) % TABS.length, ArrowLeft: (tab + TABS.length - 1) % TABS.length, Home: 0, End: TABS.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    setTab(to);
    refs.current[to]?.focus();
  };

  return (
    <Page href="/uses" title="Four things DUST can do" says="Dust that just sits there is only pretty. Here's what it can do for you, and you can try all four.">
      <div role="tablist" aria-label="Uses for DUST" className="grid grid-cols-2 gap-2 sm:grid-cols-4" onKeyDown={onKey}>
        {TABS.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => { refs.current[i] = el; }}
            type="button"
            role="tab"
            id={`tab-${t.id}`}
            aria-controls={`panel-${t.id}`}
            aria-selected={i === tab}
            tabIndex={i === tab ? 0 : -1}
            className="chip !px-2"
            onClick={() => setTab(i)}
          >
            {t.label}
          </button>
        ))}
      </div>
      {/* Every tab stays mounted, so switching away and back keeps what you did. */}
      {TABS.map(({ id, View }, i) => (
        <div key={id} role="tabpanel" id={`panel-${id}`} aria-labelledby={`tab-${id}`} hidden={i !== tab}>
          <View />
        </div>
      ))}
    </Page>
  );
}
