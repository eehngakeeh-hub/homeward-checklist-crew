import { createFileRoute, Link } from "@tanstack/react-router";
import { format } from "date-fns";
import { ko } from "date-fns/locale";

import mail from "@/assets/cat-mail.jpg.asset.json";
import { SnapshotList } from "@/components/snapshot-list";
import { daysLeft, decodeShare, dLabel, parseDate } from "@/lib/moving";

export const Route = createFileRoute("/view")({
  validateSearch: (search: Record<string, unknown>): { d?: string } => {
    const d = search["d"];
    return typeof d === "string" && d ? { d } : {};
  },
  head: () => ({
    meta: [
      { title: "공유받은 이사 일정 | 급해도 이건 보고" },
      { name: "description", content: "가족이 보낸 이사 일정, 담당자, 결정한 업체를 확인하세요." },
      { property: "og:title", content: "우리 가족 이사 일정 | 급해도 이건 보고" },
      { property: "og:description", content: "이사 일정, 담당자, 결정한 업체를 확인하세요." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ViewScreen,
});

function ViewScreen() {
  const { d } = Route.useSearch();
  const snap = d ? decodeShare(d) : null;
  const date = snap ? parseDate(snap.date) : null;
  const n = snap ? daysLeft(snap.date) : null;

  return (
    <main className="px-5 pt-5 pb-16">
      <img
        src={mail.url}
        alt="편지 봉투 사이에서 얼굴을 내민 고양이"
        width={732}
        height={260}
        className="block w-full rounded-[28px]"
      />
      {snap ? (
        <>
          <p className="mt-6 text-center text-[14px] text-muted-foreground">급해도 이건 보고</p>
          <h1 className="mt-1 text-center text-[26px]">우리 가족 이사 일정</h1>
          {date && n !== null && (
            <p className="mt-3 text-center" suppressHydrationWarning>
              <span className="rounded-full bg-pink px-4 py-1 font-display text-[17px] text-pink-ink">
                {dLabel(n)}
              </span>
              <span className="ml-2 text-[15px] text-muted-foreground">
                {format(date, "yyyy. M. d. (EEE)", { locale: ko })}
              </span>
            </p>
          )}
          <div className="mt-5">
            <SnapshotList snap={snap} />
          </div>
        </>
      ) : (
        <>
          <h1 className="mt-6 text-center text-[24px]">링크를 열 수 없어요</h1>
          <p className="mt-2 text-center text-[15px] text-muted-foreground">
            링크가 잘렸을 수 있어요. 보낸 사람에게 다시 받아 주세요.
          </p>
        </>
      )}
      <Link
        to="/"
        className="btn-main mt-8 flex h-14 items-center justify-center text-[18px]"
      >
        나도 이사 준비 시작하기
      </Link>
    </main>
  );
}
