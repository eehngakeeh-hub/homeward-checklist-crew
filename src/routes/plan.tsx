import { createFileRoute, Link } from "@tanstack/react-router";
import { format } from "date-fns";
import { ko } from "date-fns/locale";
import { ChevronRight, Plus, X } from "lucide-react";
import { useState } from "react";

import mega from "@/assets/cat-mega.jpg.asset.json";
import { CheckCircle, DatePick, Screen, ScreenHeader } from "@/components/app-ui";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useMove } from "@/lib/move-store";
import {
  buildTasks,
  daysLeft,
  dLabel,
  parseDate,
  pickedVendor,
  WHO,
  whenLabel,
  type Task,
} from "@/lib/moving";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/plan")({
  head: () => ({
    meta: [
      { title: "이사 일정 | 급해도 이건 보고" },
      { name: "description", content: "이사일에서 거꾸로 계산한 할 일, 완료 체크, 담당자 정하기." },
      { property: "og:title", content: "이사 일정 | 급해도 이건 보고" },
      { property: "og:description", content: "이사일에서 거꾸로 계산한 할 일과 담당자." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Plan,
});

const WHEN_OPTIONS = [
  { d: 21, label: "3주 전" },
  { d: 14, label: "2주 전" },
  { d: 7, label: "1주 전" },
  { d: 3, label: "3일 전" },
  { d: 0, label: "이사 당일" },
];

function Plan() {
  const { s, update, ready } = useMove();
  const [text, setText] = useState("");
  const [when, setWhen] = useState("7");
  const n = ready ? daysLeft(s.date) : null;
  const date = parseDate(s.date);

  const all = buildTasks(s);
  const open = all.filter((t) => !s.done[t.id]);
  const done = all.filter((t) => s.done[t.id]);
  const now = open.filter((t) => n !== null && n <= t.d);
  const later = open.filter((t) => !now.includes(t));

  const add = () => {
    const t = text.trim();
    if (!t) return;
    update((p) => ({
      ...p,
      extra: [...p.extra, { id: `u${Date.now()}`, d: Number(when), t, custom: true }],
    }));
    setText("");
  };

  const row = (t: Task) => {
    const vendor = pickedVendor(s, t.call);
    const isDone = !!s.done[t.id];
    return (
      <li key={t.id} className="flex items-center gap-3 border-t border-border py-3 first:border-t-0">
        <CheckCircle
          checked={isDone}
          label={`${t.t} 완료`}
          onChange={(v) => update((p) => ({ ...p, done: { ...p.done, [t.id]: v } }))}
        />
        <div className="min-w-0 flex-1">
          <p className={cn("text-[16px] leading-snug", isDone && "text-muted-foreground line-through")}>
            {t.t}
          </p>
          <p className="mt-0.5 text-[13px] text-muted-foreground">
            {whenLabel(s.date, t.d)}
            {vendor && <span className="text-pink-ink"> · {vendor} 결정</span>}
          </p>
        </div>
        <Select
          value={s.who[t.id] || "none"}
          onValueChange={(v) =>
            update((p) => ({ ...p, who: { ...p.who, [t.id]: v === "none" ? "" : v } }))
          }
        >
          <SelectTrigger
            aria-label={`${t.t} 담당자`}
            className={cn(
              "h-8 w-auto shrink-0 gap-1 rounded-full border-0 px-3 font-display text-[13px] shadow-none",
              s.who[t.id] ? "bg-pink text-pink-ink" : "bg-secondary text-secondary-foreground",
            )}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="rounded-2xl">
            <SelectItem value="none">담당자</SelectItem>
            {WHO.map((w) => (
              <SelectItem key={w} value={w}>
                {w}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {t.call ? (
          <Link
            to="/call"
            search={{ cat: t.call }}
            aria-label={`${t.t} 전화 도우미 열기`}
            className="press -mr-2 flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground"
          >
            <ChevronRight className="size-5" />
          </Link>
        ) : t.go ? (
          <Link
            to="/check"
            aria-label="집 점검 열기"
            className="press -mr-2 flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground"
          >
            <ChevronRight className="size-5" />
          </Link>
        ) : t.custom ? (
          <button
            type="button"
            aria-label={`${t.t} 삭제`}
            onClick={() => update((p) => ({ ...p, extra: p.extra.filter((x) => x.id !== t.id) }))}
            className="press -mr-2 flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground"
          >
            <X className="size-4" />
          </button>
        ) : (
          <span className="-mr-2 size-9 shrink-0" />
        )}
      </li>
    );
  };

  const group = (title: string, list: Task[]) =>
    list.length > 0 && (
      <section className="sticker mt-5 px-4 pt-4 pb-1">
        <h2 className="flex items-center gap-2 text-[18px]">
          {title}
          <span className="rounded-full bg-secondary px-2 py-0.5 text-[13px] text-secondary-foreground">
            {list.length}
          </span>
        </h2>
        <ul className="mt-1">{list.map(row)}</ul>
      </section>
    );

  return (
    <Screen>
      <ScreenHeader title="이사 일정" />

      <div className="mt-2 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <span className="inline-block rounded-full bg-pink px-4 py-1 font-display text-[15px] text-pink-ink">
            {n === null
              ? "날짜를 먼저 정해요"
              : n > 0
                ? `이사 ${n}일 전!`
                : n === 0
                  ? "오늘 이사!"
                  : "이사 완료"}
          </span>
          {n !== null && (
            <p className="mt-1 font-display text-[56px] leading-none tracking-tight">
              {dLabel(n)}
              {date && (
                <span className="ml-2 font-sans text-[15px] tracking-normal text-muted-foreground">
                  ({format(date, "M. d. EEE", { locale: ko })})
                </span>
              )}
            </p>
          )}
        </div>
        <img
          src={mega.url}
          alt=""
          width={270}
          height={216}
          className="float-slow w-[128px] shrink-0 rounded-3xl"
        />
      </div>

      <div className="mt-4">
        <DatePick value={s.date} onChange={(d) => update((p) => ({ ...p, date: d }))} />
      </div>

      {group("지금 할 일", now)}
      {group("다음에 할 일", later)}
      {group("끝낸 일", done)}

      <section className="mt-5 rounded-[26px] border-[1.5px] border-dashed border-line bg-card p-4">
        <h2 className="text-[17px]">할 일 추가하기</h2>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") add();
          }}
          aria-label="새 할 일"
          placeholder="예: 엘리베이터 사용 신청"
          className="mt-3 h-12 w-full rounded-2xl border-[1.5px] border-line bg-background px-4 text-[16px] outline-hidden focus:border-primary"
        />
        <div className="mt-3 flex gap-2">
          <Select value={when} onValueChange={setWhen}>
            <SelectTrigger
              aria-label="언제 할 일인지"
              className="h-12 flex-1 rounded-2xl border-[1.5px] border-line bg-background px-4 text-[15px] shadow-none"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="rounded-2xl">
              {WHEN_OPTIONS.map((o) => (
                <SelectItem key={o.d} value={String(o.d)}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <button
            type="button"
            onClick={add}
            disabled={!text.trim()}
            className="btn-main flex h-12 items-center gap-1 px-5 text-[16px]"
          >
            <Plus className="size-4" />
            추가
          </button>
        </div>
      </section>
    </Screen>
  );
}
