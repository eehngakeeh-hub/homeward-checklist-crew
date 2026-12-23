import { createFileRoute } from "@tanstack/react-router";
import { Check } from "lucide-react";

import phone from "@/assets/cat-phone.jpg.asset.json";
import { CheckCircle, Screen, ScreenHeader } from "@/components/app-ui";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useMove } from "@/lib/move-store";
import {
  CALL_KEYS,
  CALLS,
  isCallKey,
  lowestPrice,
  VENDOR_LETTERS,
  vendorPrice,
  won,
  type CallKey,
} from "@/lib/moving";
import { cn } from "@/lib/utils";

type Tab = "q" | "m" | "p";
const TABS: { id: Tab; label: string }[] = [
  { id: "q", label: "추천 질문" },
  { id: "m", label: "답변 메모" },
  { id: "p", label: "견적 비교" },
];

export const Route = createFileRoute("/call")({
  validateSearch: (search: Record<string, unknown>): { cat?: CallKey; tab?: Tab } => {
    const out: { cat?: CallKey; tab?: Tab } = {};
    const c = search["cat"];
    const t = search["tab"];
    if (isCallKey(c)) out.cat = c;
    if (t === "q" || t === "m" || t === "p") out.tab = t;
    return out;
  },
  head: () => ({
    meta: [
      { title: "전화 도우미 | 급해도 이건 보고" },
      { name: "description", content: "업체에 물어볼 질문, 답변 메모, 견적 3개 비교와 결정." },
      { property: "og:title", content: "전화 도우미 | 급해도 이건 보고" },
      { property: "og:description", content: "업체에 물어볼 질문과 견적 3개 비교." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CallScreen,
});

const inputCls =
  "h-12 w-full rounded-2xl border-[1.5px] border-line bg-background px-4 text-[16px] outline-hidden focus:border-primary";

function CallScreen() {
  const { s, update } = useMove();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const k: CallKey = search.cat ?? "move";
  const tab: Tab = search.tab ?? "q";
  const c = CALLS[k];

  const setMemo = (id: string, v: string) =>
    update((p) => ({ ...p, memo: { ...p.memo, [id]: v } }));

  const prices = [0, 1, 2].map((x) => vendorPrice(s, k, x));
  const min = lowestPrice(prices);
  const options = k === "move" ? ["포장 포함", "사다리차 포함"] : ["출장비 포함"];

  return (
    <Screen>
      <ScreenHeader title="전화 도우미" />

      <Select
        value={k}
        onValueChange={(v) => {
          if (isCallKey(v)) void navigate({ to: ".", search: (prev) => ({ ...prev, cat: v }) });
        }}
      >
        <SelectTrigger
          aria-label="업체 종류"
          className="mt-2 h-12 rounded-2xl border-[1.5px] border-line bg-card px-4 font-display text-[17px] shadow-none"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="rounded-2xl">
          {CALL_KEYS.map((x) => (
            <SelectItem key={x} value={x}>
              {CALLS[x].name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <section className="sticker-pink mt-4 flex items-center gap-3 py-3 pr-3 pl-5">
        <div className="min-w-0 flex-1">
          <h2 className="text-[18px]">업체에 이런 걸 물어보세요!</h2>
          <p className="mt-1 text-[14px] text-pink-ink">“{c.ask[0]}”</p>
        </div>
        <img src={phone.url} alt="" width={226} height={216} className="w-[92px] shrink-0 rounded-2xl" />
      </section>

      <div role="tablist" aria-label="전화 도우미 보기" className="mt-5 flex rounded-full bg-secondary p-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => void navigate({ to: ".", search: (prev) => ({ ...prev, tab: t.id }) })}
            className={cn(
              "press h-10 flex-1 rounded-full font-display text-[15px]",
              tab === t.id ? "bg-card text-primary" : "text-secondary-foreground",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "q" && (
        <section className="sticker mt-4 px-4 pt-2 pb-4">
          <ul>
            {c.ask.map((q, x) => {
              const id = `${k}q${x}`;
              return (
                <li key={id} className="flex items-center gap-3 border-b border-border py-3.5">
                  <CheckCircle
                    checked={!!s.asked[id]}
                    label={`${q} 물어봤어요`}
                    onChange={(v) => update((p) => ({ ...p, asked: { ...p.asked, [id]: v } }))}
                  />
                  <span
                    className={cn(
                      "min-w-0 flex-1 text-[16px] leading-snug",
                      s.asked[id] && "text-muted-foreground",
                    )}
                  >
                    {q}
                  </span>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-[13px] text-muted-foreground">물어본 질문에 체크해요.</p>
        </section>
      )}

      {tab === "m" && (
        <section className="sticker mt-4 space-y-5 p-5">
          {c.ask.map((q, x) => {
            const id = `${k}q${x}`;
            return (
              <label key={id} className="block">
                <span className="text-[15px]">{q}</span>
                <input
                  value={s.memo[id] ?? ""}
                  onChange={(e) => setMemo(id, e.target.value)}
                  placeholder="업체의 답변을 메모해요"
                  className={cn(inputCls, "mt-2")}
                />
              </label>
            );
          })}
          <label className="block">
            <span className="text-[15px]">그 밖의 메모</span>
            <textarea
              value={s.memo[`${k}note`] ?? ""}
              onChange={(e) => setMemo(`${k}note`, e.target.value)}
              rows={3}
              placeholder="통화하면서 들은 내용을 적어요"
              className="mt-2 w-full rounded-2xl border-[1.5px] border-line bg-background px-4 py-3 text-[16px] outline-hidden focus:border-primary"
            />
          </label>
        </section>
      )}

      {tab === "p" && (
        <>
          <p className="mt-5 text-center text-[15px] text-muted-foreground">
            받은 견적을 비교하고
            <br />
            마음에 드는 업체를 골라요!
          </p>
          {[0, 1, 2].map((x) => {
            const p = prices[x] ?? 0;
            const on = s.pick[k] === x;
            const letter = VENDOR_LETTERS[x] ?? "";
            const typed = (s.memo[`${k}${x}`] ?? "").trim();
            return (
              <section
                key={x}
                className={cn("sticker mt-4 p-5", on && "border-primary bg-muted")}
              >
                <div className="flex items-center gap-2">
                  <input
                    value={s.memo[`${k}${x}`] ?? ""}
                    onChange={(e) => setMemo(`${k}${x}`, e.target.value)}
                    aria-label={`업체 ${letter} 이름`}
                    placeholder={`예시 업체 ${letter}`}
                    className={cn(inputCls, "min-w-0 flex-1 font-display text-[17px]")}
                  />
                  {!typed && (
                    <span className="shrink-0 rounded-full bg-secondary px-3 py-1 font-display text-[13px] text-secondary-foreground">
                      예시
                    </span>
                  )}
                </div>
                <p className="mt-4 flex flex-wrap items-center gap-2 font-display text-[30px] leading-none">
                  {p ? won(p) : <span className="text-muted-foreground">견적 전</span>}
                  {min > 0 && p === min && (
                    <span className="pop-in rounded-full bg-pink px-3 py-1 text-[13px] text-pink-ink">
                      최저가
                    </span>
                  )}
                </p>
                <input
                  value={s.memo[`${k}p${x}`] ?? ""}
                  onChange={(e) => setMemo(`${k}p${x}`, e.target.value)}
                  inputMode="numeric"
                  aria-label={`업체 ${letter} 견적 금액`}
                  placeholder="금액을 숫자로 입력 (원)"
                  className={cn(inputCls, "mt-3")}
                />
                <div className="mt-3 flex gap-2">
                  {options.map((o, j) => {
                    const id = `${k}${x}o${j}`;
                    const sel = !!s.opt[id];
                    return (
                      <button
                        key={id}
                        type="button"
                        aria-pressed={sel}
                        onClick={() => update((pv) => ({ ...pv, opt: { ...pv.opt, [id]: !sel } }))}
                        className={cn(
                          "press flex h-10 flex-1 items-center justify-center gap-1 rounded-full border-[1.5px] text-[14px]",
                          sel
                            ? "border-primary bg-secondary text-secondary-foreground"
                            : "border-line bg-card text-muted-foreground",
                        )}
                      >
                        {sel && <Check className="pop-in size-3.5" strokeWidth={3} />}
                        {o}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() =>
                    update((pv) => {
                      const pick = { ...pv.pick };
                      if (on) delete pick[k];
                      else pick[k] = x;
                      return { ...pv, pick };
                    })
                  }
                  className={cn(
                    "mt-4 flex h-12 w-full items-center justify-center gap-1.5 text-[17px]",
                    on
                      ? "btn-main"
                      : "press rounded-full border-[1.5px] border-line bg-card font-display text-secondary-foreground",
                  )}
                >
                  {on && <Check className="pop-in size-4" strokeWidth={3} />}
                  {on ? "결정했어요" : "이 업체로 결정하기"}
                </button>
              </section>
            );
          })}
          <p className="mt-5 text-center text-[13px] text-muted-foreground">
            업체 이름은 예시예요. 통화한 업체 이름으로 바꿔 적어 주세요.
          </p>
        </>
      )}
    </Screen>
  );
}
