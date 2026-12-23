import { createFileRoute } from "@tanstack/react-router";
import { Copy, Link2, Send } from "lucide-react";
import { toast } from "sonner";

import mail from "@/assets/cat-mail.jpg.asset.json";
import { Screen, ScreenHeader } from "@/components/app-ui";
import { SnapshotList } from "@/components/snapshot-list";
import { useMove } from "@/lib/move-store";
import { buildSnapshot, encodeShare, summaryText } from "@/lib/moving";

export const Route = createFileRoute("/share")({
  head: () => ({
    meta: [
      { title: "가족에게 보내기 | 급해도 이건 보고" },
      { name: "description", content: "이사 일정, 담당자, 결정한 업체를 링크로 가족에게 보내요." },
      { property: "og:title", content: "가족에게 보내기 | 급해도 이건 보고" },
      { property: "og:description", content: "이사 일정과 결정한 업체를 링크로 공유." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ShareScreen,
});

async function copy(text: string, ok: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(ok);
  } catch {
    toast.error("복사하지 못했어요. 아래 내용을 길게 눌러 직접 복사해 주세요.");
  }
}

function ShareScreen() {
  const { s, photos } = useMove();
  const counts: Record<string, number> = {};
  for (const [id, list] of Object.entries(photos)) counts[id] = list.length;
  const snap = buildSnapshot(s, counts);

  const link = () => `${window.location.origin}/view?d=${encodeShare(snap)}`;

  const send = async () => {
    const url = link();
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: "급해도 이건 보고", text: "우리 이사 일정이에요.", url });
      } catch {
        // 공유 창을 닫은 경우
      }
    } else {
      await copy(url, "링크를 복사했어요. 가족 대화방에 붙여 넣으세요.");
    }
  };

  return (
    <Screen>
      <ScreenHeader title="가족에게 보내기" />

      <img
        src={mail.url}
        alt="편지 봉투 사이에서 얼굴을 내민 고양이"
        width={732}
        height={260}
        className="mt-2 block w-full rounded-[28px]"
      />

      <h2 className="mt-6 text-center text-[26px]">우리 가족과 함께해요!</h2>
      <p className="mt-2 text-center text-[15px] text-muted-foreground">
        이사 일정과 결정한 업체를
        <br />
        링크로 공유해보세요.
      </p>

      <section className="sticker mt-6 p-5">
        <div className="flex items-center gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
            <Link2 className="size-5" />
          </span>
          <div className="min-w-0">
            <h3 className="text-[17px]">공유할 링크가 준비되었어요!</h3>
            <p className="text-[13px] text-muted-foreground">
              일정, 담당자, 결정한 업체가 담겨요. 사진은 담기지 않아요.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void copy(link(), "링크를 복사했어요. 가족 대화방에 붙여 넣으세요.")}
          className="btn-main mt-4 flex h-14 w-full items-center justify-center gap-2 text-[18px]"
        >
          <Copy className="size-5" />
          링크 복사하기
        </button>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => void send()}
            className="press flex h-12 items-center justify-center gap-1.5 rounded-full border-[1.5px] border-line bg-card font-display text-[15px] text-secondary-foreground"
          >
            <Send className="size-4" />
            다른 앱으로 보내기
          </button>
          <button
            type="button"
            onClick={() => void copy(summaryText(snap), "내용을 글로 복사했어요.")}
            className="press flex h-12 items-center justify-center rounded-full border-[1.5px] border-line bg-card font-display text-[15px] text-secondary-foreground"
          >
            글로 복사하기
          </button>
        </div>
      </section>

      <h3 className="mt-8 text-[18px]">가족에게 이렇게 보여요</h3>
      <SnapshotList snap={snap} />
    </Screen>
  );
}
