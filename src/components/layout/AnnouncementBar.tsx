"use client";

import { useFestive } from "@/components/festive/useFestive";
import { t } from "@/lib/i18n";

export function AnnouncementBar() {
  const festive = useFestive();
  return (
    <div className="bg-ink text-sand px-4 py-[14px] text-center text-[10.5px] font-medium tracking-[0.2em] uppercase">
      {festive ? (
        <>
          <span className="text-gold">✦ {t("layout.festiveGreeting")} ✦</span>
          <span className="hidden sm:inline"> · {t("layout.announcement")}</span>
        </>
      ) : (
        t("layout.announcement")
      )}
    </div>
  );
}
