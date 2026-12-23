import { Check } from "lucide-react";

import type { Snapshot } from "@/lib/moving";
import { cn } from "@/lib/utils";

/** 공유 화면과 공유받은 화면이 같이 쓰는 읽기 전용 목록 */
export function SnapshotList({ snap }: { snap: Snapshot }) {
  return (
    <>
      <section className="sticker mt-3 px-4 py-1">
        <ul>
          {snap.tasks.map((t, i) => (
            <li
              key={`${t.t}-${i}`}
              className="flex items-start gap-3 border-t border-border py-3 first:border-t-0"
            >
              <span
                className={cn(
                  "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border-2",
                  t.done ? "border-primary bg-primary text-primary-foreground" : "border-line",
                )}
              >
                {t.done && <Check className="size-3" strokeWidth={3.5} />}
              </span>
              <div className="min-w-0 flex-1">
                <p className={cn("text-[15px] leading-snug", t.done && "text-muted-foreground")}>
                  {t.t}
                </p>
                <p className="mt-0.5 text-[13px] text-muted-foreground">
                  {t.w}
                  {t.vendor && <span className="text-pink-ink"> · {t.vendor} 결정</span>}
                </p>
              </div>
              {t.who && (
                <span className="shrink-0 rounded-full bg-pink px-3 py-0.5 font-display text-[13px] text-pink-ink">
                  {t.who}
                </span>
              )}
            </li>
          ))}
        </ul>
      </section>
      {snap.bad.length > 0 && (
        <section className="sticker-pink mt-4 p-5">
          <h3 className="text-[16px]">집 점검에서 찾은 하자</h3>
          <p className="mt-1 text-[15px] text-pink-ink">{snap.bad.join(", ")}</p>
        </section>
      )}
    </>
  );
}
