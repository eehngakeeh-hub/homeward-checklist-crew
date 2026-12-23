// 이사 도우미의 규칙(일정 역산, 하자 → 할 일, 견적 비교, 공유)을 모아 둔 곳.

export type CatKey = "pest" | "mold" | "pipe" | "lock";
export type CallKey = CatKey | "move" | "net" | "waste";

export interface CheckItem {
  id: string;
  short: string;
  hint: string;
  how: string;
  cat: CatKey;
}

export const ITEMS: CheckItem[] = [
  {
    id: "sink",
    short: "싱크대 아래",
    hint: "틈·누수",
    how: "문을 열고 배관 주변에 틈이 있는지, 검은 점이 있는지 보세요.",
    cat: "pest",
  },
  {
    id: "drain",
    short: "배수구",
    hint: "막힘·냄새",
    how: "화장실과 베란다 배수구에 덮개가 있는지, 냄새가 올라오는지 확인하세요.",
    cat: "pest",
  },
  {
    id: "corner",
    short: "서랍 구석",
    hint: "벌레 흔적",
    how: "서랍과 붙박이장 구석에 후추 같은 점이나 벌레 껍질이 있는지 비춰 보세요.",
    cat: "pest",
  },
  {
    id: "mold",
    short: "곰팡이",
    hint: "벽·창틀",
    how: "벽 모서리와 창틀의 얼룩, 들뜬 벽지, 새로 덧바른 자국을 보세요.",
    cat: "mold",
  },
  {
    id: "water",
    short: "수압",
    hint: "물 나오는지",
    how: "물을 틀고 변기를 함께 내려 수압과 배수를 확인하세요.",
    cat: "pipe",
  },
  {
    id: "lock",
    short: "잠금",
    hint: "문·창문",
    how: "현관문과 창문을 직접 잠그고 열어 보세요.",
    cat: "lock",
  },
];

export const CATS: Record<CatKey, { name: string; ask: string[]; call: string[] }> = {
  pest: {
    name: "방역·해충방제",
    ask: ["최근에 방역한 적이 있나요?", "벌레가 나오면 방역비는 누가 내나요?"],
    call: [
      "방문 점검비가 따로 있나요?",
      "입주 전 빈집 상태에서 작업할 수 있나요?",
      "다시 나오면 추가 비용 없이 와 주나요?",
    ],
  },
  mold: {
    name: "청소·곰팡이 제거",
    ask: ["누수나 결로가 있었나요?", "입주 전에 수리해 주실 수 있나요?"],
    call: ["원인 확인도 해 주나요?", "견적에 포함되지 않는 작업이 있나요?"],
  },
  pipe: {
    name: "배관·수도 설비",
    ask: ["배수가 막힌 적이 있나요?", "수리비는 누가 부담하나요?"],
    call: ["출장비는 얼마인가요?", "고쳐지지 않아도 비용이 드나요?"],
  },
  lock: {
    name: "열쇠·도어락",
    ask: ["입주 전에 잠금장치를 바꿔도 되나요?"],
    call: ["출장비를 포함한 총액이 얼마인가요?"],
  },
};

export const CALLS: Record<CallKey, { name: string; ask: string[] }> = {
  move: {
    name: "이삿짐센터",
    ask: [
      "사다리차 비용이 포함인가요?",
      "파손되면 어떻게 보상하나요?",
      "당일에 추가 요금이 붙는 경우가 있나요?",
    ],
  },
  net: {
    name: "인터넷 이전",
    ask: ["새 주소에서 설치할 수 있나요?", "이전 설치비가 있나요?", "언제 방문할 수 있나요?"],
  },
  waste: {
    name: "폐기물 수거",
    ask: ["이 품목들의 총 비용은 얼마인가요?", "집 안에서 내려 주나요?"],
  },
  pest: { name: CATS.pest.name, ask: CATS.pest.call },
  mold: { name: CATS.mold.name, ask: CATS.mold.call },
  pipe: { name: CATS.pipe.name, ask: CATS.pipe.call },
  lock: { name: CATS.lock.name, ask: CATS.lock.call },
};

export const CALL_KEYS = Object.keys(CALLS) as CallKey[];

export function isCallKey(v: unknown): v is CallKey {
  return typeof v === "string" && (CALL_KEYS as string[]).includes(v);
}

export interface Task {
  id: string;
  /** 이사일로부터 며칠 전에 할 일인지 (음수는 이사 후) */
  d: number;
  t: string;
  call?: CallKey;
  go?: "check";
  custom?: boolean;
}

export const BASE_TASKS: Task[] = [
  { id: "movecall", d: 21, t: "이삿짐센터 견적 3곳 받기", call: "move" },
  { id: "house", d: 20, t: "새 집 점검하기", go: "check" },
  { id: "waste", d: 10, t: "버릴 가구 정하고 수거 예약", call: "waste" },
  { id: "net", d: 7, t: "인터넷 이전 신청", call: "net" },
  { id: "addr", d: 5, t: "택배·카드 주소 바꿀 곳 적기" },
  { id: "pack", d: 2, t: "첫날 쓸 짐 따로 싸기" },
  { id: "meter", d: 0, t: "전기·수도·가스 계량기 사진 찍기" },
  { id: "photo", d: 0, t: "짐 들이기 전 집 상태 사진 남기기" },
  { id: "report", d: -7, t: "전입신고 했는지 확인하기" },
];

export const WHO = ["나", "엄마", "아빠", "가족"] as const;
export const VENDOR_LETTERS = ["A", "B", "C"] as const;
export const DEFECT_TASK_DAYS = 10;

export interface MoveState {
  date: string;
  /** 하자로 표시한 점검 항목 */
  bad: Record<string, boolean>;
  memo: Record<string, string>;
  done: Record<string, boolean>;
  who: Record<string, string>;
  asked: Record<string, boolean>;
  pick: Record<string, number>;
  opt: Record<string, boolean>;
  extra: Task[];
}

export const EMPTY_STATE: MoveState = {
  date: "",
  bad: {},
  memo: {},
  done: {},
  who: {},
  asked: {},
  pick: {},
  opt: {},
  extra: [],
};

function startOfDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

export function parseDate(date: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const d = new Date(`${date}T00:00`);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** 이사일까지 남은 날 수. 날짜가 없으면 null */
export function daysLeft(date: string, today: Date = new Date()): number | null {
  const d = parseDate(date);
  if (!d) return null;
  return Math.round((d.getTime() - startOfDay(today).getTime()) / 864e5);
}

export function dLabel(n: number): string {
  if (n > 0) return `D-${n}`;
  if (n < 0) return `D+${-n}`;
  return "D-day";
}

/** 할 일의 날짜를 이사일에서 거꾸로 계산 */
export function taskDate(date: string, d: number): Date | null {
  const base = parseDate(date);
  if (!base) return null;
  base.setDate(base.getDate() - d);
  return base;
}

export function whenLabel(date: string, d: number): string {
  const x = taskDate(date, d);
  if (!x) return d === 0 ? "이사 당일" : d > 0 ? `이사 ${d}일 전` : `이사 ${-d}일 후`;
  return `${x.getMonth() + 1}/${x.getDate()}`;
}

export function defects(s: MoveState): CheckItem[] {
  return ITEMS.filter((i) => s.bad[i.id]);
}

/** 기본 할 일 + 직접 추가한 일 + 하자 때문에 자동으로 생긴 일. 이른 날짜부터 */
export function buildTasks(s: MoveState): Task[] {
  const all: Task[] = [...BASE_TASKS, ...s.extra];
  const seen = new Set<CatKey>();
  for (const item of defects(s)) {
    if (seen.has(item.cat)) continue;
    seen.add(item.cat);
    all.push({
      id: `fix_${item.cat}`,
      d: DEFECT_TASK_DAYS,
      t: `${CATS[item.cat].name} 알아보기`,
      call: item.cat,
    });
  }
  return all.sort((a, b) => b.d - a.d);
}

export function vendorName(s: MoveState, k: CallKey, x: number): string {
  const typed = (s.memo[`${k}${x}`] ?? "").trim();
  return typed || `예시 업체 ${VENDOR_LETTERS[x] ?? ""}`;
}

export function vendorPrice(s: MoveState, k: CallKey, x: number): number {
  return parseInt((s.memo[`${k}p${x}`] ?? "").replace(/\D/g, ""), 10) || 0;
}

/** 견적이 2개 이상 입력됐을 때만 가장 싼 금액을 알려 준다 */
export function lowestPrice(prices: number[]): number {
  const filled = prices.filter((p) => p > 0);
  return filled.length > 1 ? Math.min(...filled) : 0;
}

export function pickedVendor(s: MoveState, k: CallKey | undefined): string | null {
  if (!k) return null;
  const x = s.pick[k];
  return x === undefined ? null : vendorName(s, k, x);
}

export interface Snapshot {
  v: 1;
  date: string;
  tasks: { t: string; w: string; done: boolean; who: string; vendor: string }[];
  bad: string[];
}

export function buildSnapshot(s: MoveState, photoCount: Record<string, number> = {}): Snapshot {
  return {
    v: 1,
    date: s.date,
    tasks: buildTasks(s).map((t) => ({
      t: t.t,
      w: whenLabel(s.date, t.d),
      done: !!s.done[t.id],
      who: s.who[t.id] ?? "",
      vendor: pickedVendor(s, t.call) ?? "",
    })),
    bad: defects(s).map((i) => {
      const c = photoCount[i.id] ?? 0;
      return c ? `${i.short} (사진 ${c}장)` : i.short;
    }),
  };
}

export function summaryText(snap: Snapshot, today: Date = new Date()): string {
  const n = daysLeft(snap.date, today);
  const lines = [
    `[급해도 이건 보고]${snap.date ? ` 이사일 ${snap.date}${n !== null ? ` (${dLabel(n)})` : ""}` : ""}`,
  ];
  for (const t of snap.tasks) {
    lines.push(
      `${t.done ? "[완료]" : "[ ]"} ${t.w} ${t.t}${t.who ? ` - ${t.who}` : ""}${t.vendor ? ` / ${t.vendor}` : ""}`,
    );
  }
  if (snap.bad.length) lines.push(`하자: ${snap.bad.join(", ")}`);
  return lines.join("\n");
}

export function encodeShare(snap: Snapshot): string {
  const bytes = new TextEncoder().encode(JSON.stringify(snap));
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeShare(code: string): Snapshot | null {
  try {
    const b64 = code.replace(/-/g, "+").replace(/_/g, "/");
    const bin = atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4));
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    const raw: unknown = JSON.parse(new TextDecoder().decode(bytes));
    if (typeof raw !== "object" || raw === null) return null;
    const o = raw as Record<string, unknown>;
    const tasks = Array.isArray(o["tasks"]) ? o["tasks"] : [];
    const bad = Array.isArray(o["bad"]) ? o["bad"] : [];
    const str = (v: unknown) => (typeof v === "string" ? v.slice(0, 200) : "");
    return {
      v: 1,
      date: str(o["date"]),
      tasks: tasks.slice(0, 200).map((x) => {
        const t = (typeof x === "object" && x !== null ? x : {}) as Record<string, unknown>;
        return {
          t: str(t["t"]),
          w: str(t["w"]),
          done: t["done"] === true,
          who: str(t["who"]),
          vendor: str(t["vendor"]),
        };
      }),
      bad: bad.slice(0, 20).map(str).filter(Boolean),
    };
  } catch {
    return null;
  }
}

export function won(n: number): string {
  return `${n.toLocaleString("ko-KR")}원`;
}
