import { describe, expect, it } from "vitest";

import {
  buildSnapshot,
  buildTasks,
  daysLeft,
  decodeShare,
  dLabel,
  EMPTY_STATE,
  encodeShare,
  lowestPrice,
  vendorName,
  whenLabel,
} from "@/lib/moving";

describe("이사 일정", () => {
  it("이사일까지 남은 날을 D-day로 센다", () => {
    const today = new Date(2026, 11, 23, 19, 52);
    expect(dLabel(daysLeft("2026-12-25", today) ?? NaN)).toBe("D-2");
    expect(dLabel(daysLeft("2026-12-23", today) ?? NaN)).toBe("D-day");
    expect(daysLeft("", today)).toBeNull();
  });

  it("할 일 날짜를 이사일에서 거꾸로 계산한다", () => {
    expect(whenLabel("2026-12-25", 21)).toBe("12/4");
    expect(whenLabel("2026-12-25", -7)).toBe("1/1");
  });
});

describe("집 점검", () => {
  it("하자를 고르면 해당 업체 알아보기가 일정에 자동으로 들어간다", () => {
    expect(buildTasks(EMPTY_STATE).some((t) => t.id.startsWith("fix_"))).toBe(false);
    const tasks = buildTasks({ ...EMPTY_STATE, bad: { mold: true } });
    expect(tasks.find((t) => t.id === "fix_mold")?.t).toBe("청소·곰팡이 제거 알아보기");
  });

  it("같은 종류의 하자는 할 일을 하나만 만든다", () => {
    const tasks = buildTasks({ ...EMPTY_STATE, bad: { sink: true, drain: true, corner: true } });
    expect(tasks.filter((t) => t.id === "fix_pest")).toHaveLength(1);
  });
});

describe("견적 비교와 공유", () => {
  it("이름을 적지 않은 업체는 예시로 표시한다", () => {
    expect(vendorName(EMPTY_STATE, "move", 1)).toBe("예시 업체 B");
  });

  it("견적이 두 개 이상일 때만 최저가를 알려 준다", () => {
    expect(lowestPrice([1050000, 0, 0])).toBe(0);
    expect(lowestPrice([1050000, 980000, 1120000])).toBe(980000);
  });

  it("공유 링크에 일정, 담당자, 결정한 업체가 담긴다", () => {
    const s = {
      ...EMPTY_STATE,
      date: "2026-12-25",
      who: { movecall: "엄마" },
      done: { movecall: true },
      pick: { move: 0 },
    };
    const back = decodeShare(encodeShare(buildSnapshot(s)));
    const t = back?.tasks.find((x) => x.t === "이삿짐센터 견적 3곳 받기");
    expect(back?.date).toBe("2026-12-25");
    expect(t).toMatchObject({ w: "12/4", who: "엄마", done: true, vendor: "예시 업체 A" });
    expect(decodeShare("깨진 링크")).toBeNull();
  });
});
