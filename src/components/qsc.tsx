"use client";

import { useMemo, useRef, useState } from "react";
import { useFc } from "@/components/fc-provider";
import { Badge, Button, Card, CardHeader, EmptyState, Icon, ProgressBar, cx, inputClass, textareaClass } from "@/components/ui";
import { scoreTone } from "@/components/dashboard";
import { ALL_ITEMS, INSPECTION_STATUS_META, QSC_GROUPS, RATING_LABEL, type Inspection, type Rating } from "@/lib/types";
import { fmtDate, fmtKorean, scoreOf } from "@/lib/seed";

const RATING_STYLES: Record<Rating, { idle: string; active: string; dot: string }> = {
  3: { idle: "text-emerald-700 hover:bg-emerald-50", active: "bg-emerald-600 text-white shadow-sm", dot: "bg-emerald-500" },
  2: { idle: "text-amber-700 hover:bg-amber-50", active: "bg-amber-500 text-white shadow-sm", dot: "bg-amber-500" },
  1: { idle: "text-rose-700 hover:bg-rose-50", active: "bg-rose-600 text-white shadow-sm", dot: "bg-rose-500" },
};

function ScoreRing({ value }: { value: number }) {
  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;
  const color = value >= 90 ? "#059669" : value >= 80 ? "#0284c7" : value >= 70 ? "#f59e0b" : "#e11d48";
  return (
    <div className="relative h-[86px] w-[86px] shrink-0">
      <svg viewBox="0 0 80 80" className="h-full w-full -rotate-90">
        <circle cx="40" cy="40" r={radius} fill="none" stroke="#eceef2" strokeWidth="7" />
        <circle
          cx="40"
          cy="40"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-500"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[20px] font-extrabold leading-none tracking-tight text-ink-900">{value}</span>
        <span className="mt-0.5 text-[9px] font-semibold text-ink-400">예상 점수</span>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: Inspection["status"] }) {
  const meta = INSPECTION_STATUS_META[status];
  return (
    <Badge tone={meta.tone} dot>
      {meta.label}
    </Badge>
  );
}

export function QscSection({ isOwner }: { isOwner: boolean }) {
  const { data, ownerStore, pushToast, addInspection, setInspectionStatus } = useFc();
  const { stores, inspections, baseDate } = data;
  const [storeId, setStoreId] = useState(stores[0]?.id ?? "");
  const [inspector, setInspector] = useState("김슬기 SV");
  const [scores, setScores] = useState<Record<string, Rating>>({});
  const [memo, setMemo] = useState("");
  const [photoName, setPhotoName] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | Inspection["status"]>("all");
  const [expanded, setExpanded] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const visibleInspections = useMemo(() => {
    const source = isOwner ? inspections.filter((inspection) => inspection.storeId === ownerStore.id) : inspections;
    return [...source]
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
      .filter((inspection) => (filter === "all" ? true : inspection.status === filter));
  }, [inspections, filter, isOwner, ownerStore.id]);

  const answered = ALL_ITEMS.filter((item) => scores[item.key] !== undefined).length;
  const previewScore = scoreOf(scores);
  const allAnswered = answered === ALL_ITEMS.length;
  const badCount = ALL_ITEMS.filter((item) => scores[item.key] === 1).length;
  const midCount = ALL_ITEMS.filter((item) => scores[item.key] === 2).length;

  function setRating(key: string, rating: Rating) {
    setScores((prev) => ({ ...prev, [key]: rating }));
  }

  function fillAll(rating: Rating) {
    const next: Record<string, Rating> = {};
    ALL_ITEMS.forEach((item) => {
      next[item.key] = rating;
    });
    setScores(next);
  }

  function handleSave() {
    if (!storeId) {
      pushToast("점검할 가맹점을 선택해 주세요.", { tone: "warn" });
      return;
    }
    if (!allAnswered) {
      pushToast(`아직 ${ALL_ITEMS.length - answered}개 항목이 비어 있습니다.`, {
        detail: "모든 체크항목을 입력해야 저장할 수 있습니다.",
        tone: "warn",
      });
      return;
    }
    addInspection({ storeId, inspector, scores, memo: memo.trim(), photoName: photoName ?? undefined });
    const status = badCount > 0 ? "시정조치 필요" : midCount > 0 ? "개선 진행" : "시정 완료";
    const store = stores.find((item) => item.id === storeId);
    pushToast("점검 리포트가 저장되었습니다.", {
      detail: `${store?.shortName ?? ""} · ${previewScore}점 · ${status}로 이력에 반영`,
      tone: "success",
    });
    setScores({});
    setMemo("");
    setPhotoName(null);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold tracking-tight text-ink-900 sm:text-xl">
            {isOwner ? "우리 매장 점검 이력" : "QSC · SV 현장 점검"}
          </h2>
          <p className="mt-0.5 text-[12.5px] text-ink-500">
            {isOwner
              ? "본사 SV가 등록한 점검 결과와 시정조치 진행 상태입니다."
              : "모바일에서 바로 누르는 현장 점검 입력 · 저장 즉시 이력에 반영됩니다."}
          </p>
        </div>
        {!isOwner ? (
          <div className="flex items-center gap-2 rounded-full border border-ink-200 bg-white px-3 py-1.5 text-[11px] font-medium text-ink-500">
            <Icon name="calendar" className="h-3.5 w-3.5 text-ink-400" />
            {fmtKorean(baseDate)}
          </div>
        ) : null}
      </div>

      <div className={cx("grid gap-4", !isOwner && "xl:grid-cols-12")}>
        {!isOwner ? (
          <Card className="xl:col-span-6">
            <CardHeader
              icon="clipboard"
              title="현장 점검 입력"
              subtitle={`${answered}/${ALL_ITEMS.length}개 항목 입력 완료`}
              action={
                <Button size="sm" variant="secondary" onClick={() => fillAll(3)}>
                  <Icon name="check" className="h-3 w-3" />
                  전체 양호
                </Button>
              }
            />
            <div className="px-4 pb-5 sm:px-5">
              <div className="flex items-center gap-4 rounded-xl border border-ink-100 bg-ink-50/50 p-3">
                <ScoreRing value={previewScore} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-ink-600">항목 입력</span>
                    <span className="font-bold text-ink-900">
                      {answered}/{ALL_ITEMS.length}
                    </span>
                  </div>
                  <ProgressBar value={(answered / ALL_ITEMS.length) * 100} className="mt-1.5" tone={answered === ALL_ITEMS.length ? "green" : "brand"} />
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <Badge tone="green">양호 {ALL_ITEMS.filter((item) => scores[item.key] === 3).length}</Badge>
                    <Badge tone="amber">보통 {midCount}</Badge>
                    <Badge tone="red">미흡 {badCount}</Badge>
                  </div>
                </div>
              </div>

              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1 block text-[11px] font-semibold text-ink-600">점검 매장</span>
                  <select value={storeId} onChange={(event) => setStoreId(event.target.value)} className={inputClass}>
                    <option value="">지점 선택</option>
                    {stores.map((store) => (
                      <option key={store.id} value={store.id}>
                        {store.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1 block text-[11px] font-semibold text-ink-600">담당 SV</span>
                  <select value={inspector} onChange={(event) => setInspector(event.target.value)} className={inputClass}>
                    <option>김슬기 SV</option>
                    <option>박준영 SV</option>
                    <option>이다은 SV</option>
                  </select>
                </label>
              </div>

              <div className="mt-4 space-y-4">
                {QSC_GROUPS.map((group) => {
                  const groupAnswered = group.items.filter((item) => scores[item.key] !== undefined).length;
                  return (
                    <div key={group.key}>
                      <div className="mb-1.5 flex items-baseline justify-between">
                        <div className="flex items-baseline gap-2">
                          <span
                            className={cx(
                              "flex h-5 w-5 items-center justify-center rounded-md text-[10px] font-extrabold",
                              group.key === "Q"
                                ? "bg-sky-100 text-sky-700"
                                : group.key === "S"
                                  ? "bg-violet-100 text-violet-700"
                                  : "bg-emerald-100 text-emerald-700",
                            )}
                          >
                            {group.key}
                          </span>
                          <span className="text-[12.5px] font-bold text-ink-800">{group.title}</span>
                        </div>
                        <span className="text-[10px] text-ink-400">
                          {groupAnswered}/{group.items.length}
                        </span>
                      </div>
                      <div className="overflow-hidden rounded-xl border border-ink-100">
                        {group.items.map((item, index) => (
                          <div
                            key={item.key}
                            className={cx(
                              "flex flex-col gap-2 px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between",
                              index > 0 && "border-t border-ink-100",
                              scores[item.key] === 1 && "bg-rose-50/40",
                            )}
                          >
                            <p className="text-[12px] leading-snug text-ink-700">{item.label}</p>
                            <div className="flex shrink-0 gap-1">
                              {([3, 2, 1] as Rating[]).map((rating) => (
                                <button
                                  key={rating}
                                  type="button"
                                  onClick={() => setRating(item.key, rating)}
                                  aria-pressed={scores[item.key] === rating}
                                  className={cx(
                                    "h-8 flex-1 rounded-lg border px-2.5 text-[11px] font-bold transition sm:flex-none",
                                    scores[item.key] === rating
                                      ? cx("border-transparent", RATING_STYLES[rating].active)
                                      : cx("border-ink-200 bg-white", RATING_STYLES[rating].idle),
                                  )}
                                >
                                  {RATING_LABEL[rating]}
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4">
                <span className="mb-1 block text-[11px] font-semibold text-ink-600">특이사항 메모</span>
                <textarea
                  value={memo}
                  onChange={(event) => setMemo(event.target.value)}
                  rows={3}
                  placeholder="예) 조리대 하부 기름때 발견, 2주 내 재점검 요청"
                  className={textareaClass}
                />
              </div>

              <div className="mt-3">
                <span className="mb-1 block text-[11px] font-semibold text-ink-600">현장 사진</span>
                {photoName ? (
                  <div className="flex items-center gap-3 rounded-xl border border-ink-200 bg-white p-2.5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-ink-200 to-ink-300 text-white">
                      <Icon name="camera" className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11.5px] font-semibold text-ink-800">{photoName}</p>
                      <p className="text-[10px] text-ink-400">첨부됨 · 리포트에 함께 저장됩니다</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPhotoName(null)}
                      className="p-1.5 text-ink-400 transition hover:text-rose-600"
                      aria-label="사진 삭제"
                    >
                      <Icon name="x" className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => fileRef.current?.click()}
                      className="flex h-[58px] items-center justify-center gap-1.5 rounded-xl border border-dashed border-ink-300 bg-ink-50/50 text-[11px] font-semibold text-ink-500 transition hover:border-brand-400 hover:text-brand-600"
                    >
                      <Icon name="upload" className="h-4 w-4" />
                      사진 첨부
                    </button>
                    <button
                      type="button"
                      onClick={() => setPhotoName("샘플_현장사진_조리대.jpg")}
                      className="flex h-[58px] items-center justify-center gap-1.5 rounded-xl border border-dashed border-brand-300 bg-brand-50/50 text-[11px] font-semibold text-brand-600 transition hover:bg-brand-50"
                    >
                      <Icon name="camera" className="h-4 w-4" />
                      샘플 사진 넣기
                    </button>
                  </div>
                )}
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) {
                      setPhotoName(file.name);
                      pushToast("현장 사진이 첨부되었습니다.", { detail: file.name, tone: "info" });
                    }
                    event.target.value = "";
                  }}
                />
              </div>

              <Button variant="primary" size="lg" className="mt-4 w-full" onClick={handleSave}>
                <Icon name="check" className="h-4 w-4" />
                {allAnswered ? "점검 리포트 저장" : `항목 ${ALL_ITEMS.length - answered}개 남음 · 저장`}
              </Button>
              <p className="mt-2 text-center text-[10px] text-ink-400">
                저장하면 이력에 즉시 반영되고, 미흡 항목이 있으면 ‘시정조치 필요’로 분류됩니다.
              </p>
            </div>
          </Card>
        ) : null}

        <div className={cx("space-y-3", !isOwner && "xl:col-span-6")}>
          <Card>
            <CardHeader
              icon="clock"
              title={isOwner ? "점검 이력" : "점검 이력 · 시정조치"}
              subtitle={`${visibleInspections.length}건`}
              action={<Badge tone="gray">{isOwner ? ownerStore.shortName : "전체 지점"}</Badge>}
            />
            <div className="flex gap-1.5 overflow-x-auto px-4 pb-3">
              {(
                [
                  { value: "all", label: `전체 ${isOwner ? inspections.filter((i) => i.storeId === ownerStore.id).length : inspections.length}` },
                  { value: "action", label: "시정조치 필요" },
                  { value: "progress", label: "개선 진행" },
                  { value: "done", label: "완료" },
                ] as const
              ).map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setFilter(option.value)}
                  className={cx(
                    "shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition",
                    filter === option.value
                      ? "border-ink-900 bg-ink-900 text-white"
                      : "border-ink-200 bg-white text-ink-500 hover:border-ink-300",
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>

            <div className="space-y-2 px-4 pb-4">
              {visibleInspections.length === 0 ? (
                <EmptyState icon="clipboard" title="조건에 맞는 점검 이력이 없습니다" description="필터를 전체로 바꾸거나 새 점검을 저장해 보세요." />
              ) : (
                visibleInspections.map((inspection) => {
                  const store = stores.find((item) => item.id === inspection.storeId);
                  const score = scoreOf(inspection.scores);
                  const badItems = ALL_ITEMS.filter((item) => inspection.scores[item.key] === 1);
                  const improveItems = ALL_ITEMS.filter((item) => (inspection.scores[item.key] ?? 3) < 3);
                  const open = expanded === inspection.id;
                  return (
                    <div key={inspection.id} className="overflow-hidden rounded-xl border border-ink-100">
                      <button
                        type="button"
                        onClick={() => setExpanded(open ? null : inspection.id)}
                        className="flex w-full items-center gap-3 px-3 py-3 text-left transition hover:bg-ink-50/50"
                      >
                        <span
                          className={cx(
                            "flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl text-[15px] font-extrabold",
                            score >= 90
                              ? "bg-emerald-50 text-emerald-700"
                              : score >= 80
                                ? "bg-sky-50 text-sky-700"
                                : score >= 70
                                  ? "bg-amber-50 text-amber-700"
                                  : "bg-rose-50 text-rose-700",
                          )}
                        >
                          {score}
                          <span className="text-[8px] font-semibold opacity-60">점</span>
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <p className="text-[12.5px] font-bold text-ink-900">{store?.shortName ?? "지점"}</p>
                            <StatusBadge status={inspection.status} />
                          </div>
                          <p className="mt-0.5 truncate text-[10.5px] text-ink-400">
                            {fmtDate(inspection.date)} · {inspection.inspector}
                            {badItems.length > 0 ? ` · 미흡 ${badItems.length}건` : ""}
                          </p>
                          <p className="mt-1 line-clamp-1 text-[11px] text-ink-500">{inspection.memo || "메모 없음"}</p>
                        </div>
                        <Icon
                          name="chevronDown"
                          className={cx("h-4 w-4 shrink-0 text-ink-300 transition", open && "rotate-180")}
                        />
                      </button>

                      {open ? (
                        <div className="border-t border-ink-100 bg-ink-50/40 px-3 py-3">
                          <div className="grid grid-cols-3 gap-2">
                            {QSC_GROUPS.map((group) => {
                              const groupScore = Math.round(
                                (group.items.reduce((sum, item) => sum + (inspection.scores[item.key] ?? 0), 0) /
                                  (group.items.length * 3)) *
                                  100,
                              );
                              return (
                                <div key={group.key} className="rounded-lg bg-white px-2 py-2 ring-1 ring-inset ring-ink-100">
                                  <p className="text-[9.5px] font-semibold text-ink-400">
                                    {group.key} · {group.title.split(" ")[0]}
                                  </p>
                                  <div className="mt-1 flex items-baseline gap-1">
                                    <span className="text-[14px] font-bold text-ink-900">{groupScore}</span>
                                    <span className="text-[9px] text-ink-400">점</span>
                                  </div>
                                  <ProgressBar
                                    value={groupScore}
                                    tone={groupScore >= 90 ? "green" : groupScore >= 70 ? "amber" : "red"}
                                    className="mt-1"
                                  />
                                </div>
                              );
                            })}
                          </div>

                          {improveItems.length > 0 ? (
                            <div className="mt-2.5">
                              <p className="text-[10px] font-bold text-ink-500">개선 필요 항목</p>
                              <ul className="mt-1 space-y-1">
                                {improveItems.map((item) => (
                                  <li key={item.key} className="flex items-start gap-1.5 text-[10.5px] text-ink-600">
                                    <span
                                      className={cx(
                                        "mt-1 h-1.5 w-1.5 shrink-0 rounded-full",
                                        inspection.scores[item.key] === 1 ? "bg-rose-500" : "bg-amber-400",
                                      )}
                                    />
                                    {item.label}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ) : null}

                          {inspection.photoName ? (
                            <div className="mt-2.5 flex items-center gap-2 rounded-lg bg-white px-2.5 py-2 ring-1 ring-inset ring-ink-100">
                              <span className="flex h-8 w-8 items-center justify-center rounded bg-gradient-to-br from-ink-200 to-ink-300 text-white">
                                <Icon name="camera" className="h-4 w-4" />
                              </span>
                              <div className="min-w-0">
                                <p className="truncate text-[10.5px] font-semibold text-ink-700">{inspection.photoName}</p>
                                <p className="text-[9px] text-ink-400">현장 사진 1장</p>
                              </div>
                            </div>
                          ) : null}

                          <div className="mt-3 flex flex-wrap items-center gap-2">
                            {inspection.status !== "done" ? (
                              <Button
                                size="sm"
                                variant={inspection.status === "action" ? "primary" : "dark"}
                                onClick={() => {
                                  const next = inspection.status === "action" ? "progress" : "done";
                                  setInspectionStatus(inspection.id, next);
                                  pushToast(
                                    next === "progress" ? "개선 진행 상태로 변경했습니다." : "시정 완료 처리했습니다.",
                                    { detail: `${store?.shortName ?? ""} · 점주 앱에 알림이 발송됩니다(데모).`, tone: "success" },
                                  );
                                }}
                              >
                                <Icon name={inspection.status === "action" ? "arrowRight" : "check"} className="h-3.5 w-3.5" />
                                {inspection.status === "action" ? "개선 진행으로 변경" : "시정 완료 처리"}
                              </Button>
                            ) : (
                              <Badge tone="green" dot>
                                시정조치 완료 · {fmtDate(inspection.date)}
                              </Badge>
                            )}
                            {!isOwner ? (
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() =>
                                  pushToast("재점검을 요청했습니다.", {
                                    detail: `${store?.shortName ?? ""} · 담당 SV 일정에 추가(데모)`,
                                    tone: "info",
                                  })
                                }
                              >
                                <Icon name="calendar" className="h-3.5 w-3.5" />
                                재점검 요청
                              </Button>
                            ) : null}
                          </div>
                        </div>
                      ) : null}
                    </div>
                  );
                })
              )}
            </div>
          </Card>

          {!isOwner ? (
            <Card>
              <div className="flex items-start gap-3 p-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  <Icon name="spark" className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-[12px] font-bold text-ink-800">SV 현장 팁</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-ink-500">
                    모바일에서는 항목별 버튼이 한 줄에 배치되어 한 손으로 입력할 수 있습니다. 사진은 촬영 후 바로 첨부하고,
                    미흡 항목이 있으면 메모에 재점검 희망일을 남겨 주세요.
                  </p>
                </div>
              </div>
            </Card>
          ) : null}
        </div>
      </div>
    </div>
  );
}
