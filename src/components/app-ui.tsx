import { Link, useRouterState } from "@tanstack/react-router";
import { format } from "date-fns";
import { ko } from "date-fns/locale";
import { CalendarDays, Check, ChevronDown, ChevronLeft } from "lucide-react";
import { useState, type ReactNode } from "react";

import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { parseDate } from "@/lib/moving";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/", label: "홈", d: "M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6" },
  { to: "/plan", label: "일정", d: "M4 5h16v15H4zM4 10h16M8 3v4M16 3v4" },
  { to: "/check", label: "집 점검", d: "M3 11l9-8 9 8M5 10v10h14V10M9 14l2 2 4-4" },
  {
    to: "/call",
    label: "전화 도우미",
    d: "M5 4h4l2 5-3 2a12 12 0 0 0 5 5l2-3 5 2v4c-9 2-17-6-15-15z",
  },
  { to: "/share", label: "공유하기", d: "M12 15V3M8 7l4-4 4 4M5 12v8h14v-8" },
] as const;

export function BottomNav() {
  const path = useRouterState({ select: (r) => r.location.pathname });
  return (
    <nav
      aria-label="주 메뉴"
      className="fixed inset-x-0 bottom-0 z-40 mx-auto flex max-w-[430px] border-t-[1.5px] border-line bg-card px-1 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))]"
    >
      {NAV.map((n) => {
        const on = path === n.to;
        return (
          <Link
            key={n.to}
            to={n.to}
            aria-current={on ? "page" : undefined}
            className={cn(
              "press flex flex-1 flex-col items-center gap-1 rounded-2xl py-1 font-display text-[12px] leading-none",
              on ? "text-primary" : "text-muted-foreground",
            )}
          >
            <span
              className={cn(
                "flex h-8 w-12 items-center justify-center rounded-full transition-colors",
                on && "bg-secondary",
              )}
            >
              <svg
                viewBox="0 0 24 24"
                className="size-6"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d={n.d} />
              </svg>
            </span>
            {n.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function ScreenHeader({ title }: { title: string }) {
  return (
    <header className="grid grid-cols-[44px_1fr_44px] items-center pt-3 pb-2">
      <Link
        to="/"
        aria-label="홈으로"
        className="press flex size-11 items-center justify-center rounded-full text-foreground"
      >
        <ChevronLeft className="size-6" />
      </Link>
      <h1 className="text-center text-[22px]">{title}</h1>
      <span />
    </header>
  );
}

export function Screen({ children, className }: { children: ReactNode; className?: string }) {
  return <main className={cn("px-5 pb-32", className)}>{children}</main>;
}

export function CheckCircle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        "press flex size-7 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
        checked ? "border-primary bg-primary text-primary-foreground" : "border-line bg-card",
      )}
    >
      {checked && <Check className="pop-in size-4" strokeWidth={3} />}
    </button>
  );
}

export function DatePick({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const date = parseDate(value);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label="이사 날짜"
          className="press flex h-14 w-full items-center gap-3 rounded-2xl border-[1.5px] border-line bg-card px-4 text-left text-[18px]"
        >
          <CalendarDays className="size-5 shrink-0 text-primary" />
          <span className={cn("min-w-0 flex-1 truncate", !date && "text-muted-foreground")}>
            {date ? format(date, "yyyy. M. d. (EEE)", { locale: ko }) : "날짜를 골라 주세요"}
          </span>
          <ChevronDown className="size-5 shrink-0 text-muted-foreground" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-auto rounded-3xl border-[1.5px] border-line p-1" align="center">
        <Calendar
          mode="single"
          locale={ko}
          {...(date ? { selected: date, defaultMonth: date } : {})}
          onSelect={(d) => {
            if (d) {
              onChange(format(d, "yyyy-MM-dd"));
              setOpen(false);
            }
          }}
          className="pointer-events-auto p-3"
        />
      </PopoverContent>
    </Popover>
  );
}
