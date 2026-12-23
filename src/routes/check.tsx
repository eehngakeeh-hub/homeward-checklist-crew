import { createFileRoute, Link } from "@tanstack/react-router";
import { Camera, Check, ChevronRight, Trash2 } from "lucide-react";
import { toast } from "sonner";

import look from "@/assets/cat-look.jpg.asset.json";
import drain from "@/assets/check-drain.jpg.asset.json";
import drawer from "@/assets/check-drawer.jpg.asset.json";
import lock from "@/assets/check-lock.jpg.asset.json";
import mold from "@/assets/check-mold.jpg.asset.json";
import sink from "@/assets/check-sink.jpg.asset.json";
import water from "@/assets/check-water.jpg.asset.json";
import { Screen, ScreenHeader } from "@/components/app-ui";
import { useMove } from "@/lib/move-store";
import { CATS, defects, DEFECT_TASK_DAYS, ITEMS, whenLabel } from "@/lib/moving";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/check")({
  head: () => ({
    meta: [
      { title: "집 점검 | 급해도 이건 보고" },
      {
        name: "description",
        content: "싱크대 아래, 배수구, 서랍 구석, 곰팡이, 수압, 잠금. 하자는 사진으로 남기고 일정에 추가해요.",
      },
      { property: "og:title", content: "집 점검 | 급해도 이건 보고" },
      { property: "og:description", content: "새 집에서 꼭 볼 여섯 곳과 하자 사진 저장." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CheckScreen,
});

const PICS: Record<string, string> = {
  sink: sink.url,
  drain: drain.url,
  corner: drawer.url,
  mold: mold.url,
  water: water.url,
  lock: lock.url,
};

function shrink(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const im = new Image();
    im.onload = () => {
      const r = Math.min(1, 800 / Math.max(im.width, im.height));
      const c = document.createElement("canvas");
      c.width = im.width * r;
      c.height = im.height * r;
      c.getContext("2d")?.drawImage(im, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL("image/jpeg", 0.7));
    };
    im.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("image"));
    };
    im.src = url;
  });
}

function CheckScreen() {
  const { s, update, photos, setPhotos } = useMove();
  const bad = defects(s);

  const addPhoto = async (id: string, file: File | undefined) => {
    if (!file) return;
    try {
      const u = await shrink(file);
      const x = new Date();
      const next = {
        ...photos,
        [id]: [...(photos[id] ?? []), { u, d: `${x.getMonth() + 1}/${x.getDate()}` }],
      };
      if (setPhotos(next)) toast.success("사진을 이 휴대폰에 저장했어요.");
      else toast.error("저장 공간이 부족해요. 화면을 닫으면 방금 사진은 사라져요.");
    } catch {
      toast.error("이 사진은 열 수 없어요. 다른 사진을 골라 주세요.");
    }
  };

  return (
    <Screen>
      <ScreenHeader title="집 점검" />

      <section className="sticker-pink mt-2 flex items-center gap-3 py-3 pr-3 pl-5">
        <div className="min-w-0 flex-1">
          <h2 className="text-[18px]">이런 부분을 꼭 확인해보세요!</h2>
          <p className="mt-1 text-[14px] text-pink-ink">하자가 있는 곳을 눌러 표시해요.</p>
        </div>
        <img src={look.url} alt="" width={162} height={176} className="w-[84px] shrink-0 rounded-2xl" />
      </section>

      <div className="mt-5 grid grid-cols-3 gap-2.5">
        {ITEMS.map((i) => {
          const on = !!s.bad[i.id];
          const count = photos[i.id]?.length ?? 0;
          return (
            <button
              key={i.id}
              type="button"
              aria-pressed={on}
              onClick={() => update((p) => ({ ...p, bad: { ...p.bad, [i.id]: !on } }))}
              className={cn(
                "press relative rounded-[20px] border-[1.5px] p-1.5 pb-2.5 text-left",
                on ? "wiggle border-pink-ink bg-pink" : "border-line bg-card",
              )}
            >
              <img
                src={PICS[i.id]}
                alt=""
                width={206}
                height={152}
                loading="lazy"
                className="block aspect-[4/3] w-full rounded-[14px] object-cover"
              />
              <span className="mt-2 block px-1 font-display text-[15px] leading-tight">{i.short}</span>
              <span className="block px-1 text-[12px] text-muted-foreground">({i.hint})</span>
              <span className="mt-1 flex items-center justify-between px-1">
                <span className="min-h-[18px] font-display text-[13px] text-pink-ink">
                  {on ? `하자${count ? ` · 사진 ${count}` : ""}` : ""}
                </span>
                <span
                  className={cn(
                    "flex size-5 shrink-0 items-center justify-center rounded-full border-2",
                    on ? "border-pink-ink bg-pink-ink text-primary-foreground" : "border-line bg-card",
                  )}
                >
                  {on && <Check className="pop-in size-3" strokeWidth={3.5} />}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {bad.length === 0 && (
        <section className="sticker-pink mt-5 flex items-center gap-4 p-5">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-card text-primary">
            <Camera className="size-6" />
          </span>
          <div className="min-w-0">
            <h2 className="text-[17px]">하자를 선택하면?</h2>
            <p className="mt-1 text-[14px] text-pink-ink">
              사진을 찍어 저장하고, 물어볼 말을 알려드려요. 일정에도 자동으로 넣어요.
            </p>
          </div>
        </section>
      )}

      {bad.map((i) => {
        const cat = CATS[i.cat];
        const shots = photos[i.id] ?? [];
        return (
          <section key={i.id} className="sticker pop-in mt-5 p-5">
            <h2 className="text-[19px]">
              {i.short} <span className="text-pink-ink">하자</span>
            </h2>
            <p className="mt-1 text-[14px] text-muted-foreground">{i.how}</p>

            <label className="btn-main mt-4 flex h-12 cursor-pointer items-center justify-center gap-2 text-[17px]">
              <Camera className="size-5" />
              사진 찍어 저장하기
              <input
                type="file"
                accept="image/*"
                capture="environment"
                className="sr-only"
                aria-label={`${i.short} 하자 사진 찍기`}
                onChange={(e) => {
                  void addPhoto(i.id, e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </label>

            {shots.length > 0 && (
              <ul className="mt-4 grid grid-cols-3 gap-2">
                {shots.map((p, j) => (
                  <li key={`${p.d}-${j}`} className="relative">
                    <img
                      src={p.u}
                      alt={`${i.short} 하자 사진 ${j + 1}`}
                      className="aspect-square w-full rounded-2xl object-cover"
                    />
                    <span className="mt-1 block text-center text-[12px] text-muted-foreground">
                      {p.d}
                    </span>
                    <button
                      type="button"
                      aria-label={`${i.short} 하자 사진 ${j + 1} 삭제`}
                      onClick={() =>
                        setPhotos({ ...photos, [i.id]: shots.filter((_, k) => k !== j) })
                      }
                      className="press absolute top-1 right-1 flex size-7 items-center justify-center rounded-full bg-card text-pink-ink"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <h3 className="mt-5 text-[16px]">이렇게 물어보세요</h3>
            <ul className="mt-2 space-y-2">
              {cat.ask.map((q) => (
                <li key={q} className="rounded-2xl bg-muted px-4 py-2.5 text-[15px]">
                  “{q}”
                </li>
              ))}
            </ul>

            <p className="mt-4 flex items-start gap-2 text-[14px] text-muted-foreground">
              <Check className="mt-0.5 size-4 shrink-0 text-primary" strokeWidth={3} />
              일정에 “{cat.name} 알아보기”를 넣었어요 ({whenLabel(s.date, DEFECT_TASK_DAYS)})
            </p>

            <Link
              to="/call"
              search={{ cat: i.cat }}
              className="press mt-4 flex h-12 items-center justify-center gap-1 rounded-full border-[1.5px] border-line bg-card font-display text-[16px] text-secondary-foreground"
            >
              {cat.name} 전화 도우미
              <ChevronRight className="size-4" />
            </Link>
          </section>
        );
      })}
    </Screen>
  );
}
