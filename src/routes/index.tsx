import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";

import hero from "@/assets/cat-hero.jpg.asset.json";
import { DatePick } from "@/components/app-ui";
import { useMove } from "@/lib/move-store";
import { daysLeft, dLabel } from "@/lib/moving";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "급해도 이건 보고 | 급한 이사도 빠뜨림 없이" },
      {
        name: "description",
        content:
          "이사 날짜만 넣으면 할 일을 거꾸로 계산해 주는 이사 도우미. 집 점검, 업체 전화 질문, 견적 비교, 가족 공유까지.",
      },
      { property: "og:title", content: "급해도 이건 보고 | 급한 이사도 빠뜨림 없이" },
      {
        property: "og:description",
        content: "이사 날짜만 넣으면 할 일을 거꾸로 계산해 주는 이사 도우미.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Home,
});

function Home() {
  const { s, update, ready } = useMove();
  const navigate = useNavigate();
  const n = ready ? daysLeft(s.date) : null;

  return (
    <main className="pb-32">
      <div className="rounded-b-[44px] bg-card pb-7">
        <img
          src={hero.url}
          alt="급해도 이건 보고. 마을 언덕 위에서 윙크하는 고양이"
          width={746}
          height={452}
          fetchPriority="high"
          className="block w-full"
        />
        <h1 className="sr-only">급해도 이건 보고</h1>
        <p className="mt-4 text-center font-display text-[28px] leading-[1.35]">
          급한 이사도
          <br />
          <span className="text-primary">빠뜨림 없이</span>
        </p>
        <p className="mt-2 px-8 text-center text-[15px] text-muted-foreground">
          날짜만 넣으면 할 일을 거꾸로 계산해 드려요.
        </p>
      </div>

      <section className="sticker mx-5 mt-6 p-5">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-[19px]">이사 날짜를 입력하세요!</h2>
          {n !== null && (
            <span className="pop-in rounded-full bg-pink px-3 py-0.5 font-display text-[15px] text-pink-ink">
              {dLabel(n)}
            </span>
          )}
        </div>
        <div className="mt-3">
          <DatePick value={s.date} onChange={(date) => update((p) => ({ ...p, date }))} />
        </div>
        <button
          type="button"
          onClick={() => navigate({ to: "/plan" })}
          className="btn-main mt-5 flex h-14 w-full items-center justify-center gap-1 text-[20px]"
        >
          시작하기
          <ChevronRight className="size-5" />
        </button>
        {ready && !s.date && (
          <p className="mt-3 text-center text-[13px] text-muted-foreground">
            날짜가 아직 없어도 할 일 목록은 먼저 볼 수 있어요.
          </p>
        )}
      </section>
    </main>
  );
}
