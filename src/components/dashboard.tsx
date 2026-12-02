"use client";

import { useFc } from "@/components/fc-provider";
import { Badge, Button, Card, CardHeader, Icon, ProgressBar, cx } from "@/components/ui";
import { DOC_META, DOC_STATUS_META, INSPECTION_STATUS_META, type SectionKey } from "@/lib/types";
import { compactWon, ddayLabel, diffDays, fmtDate, fmtDateShort, scoreOf } from "@/lib/seed";

export function scoreTone(score: number): "green" | "blue" | "amber" | "red" {
  if (score >= 90) return "green";
  if (score >= 80) return "blue";
  if (score >= 70) return "amber";
  return "red";
}

function StatCard({
  icon,
  label,
  value,
  unit,
  foot,
  tone,
  onClick,
}: {
  icon: string;
  label: string;
  value: string;
  unit?: string;
  foot: React.ReactNode;
  tone: "brand" | "amber" | "green" | "red";
  onClick?: () => void;
}) {
  const tones = {
    brand: "bg-brand-50 text-brand-600",
    amber: "bg-amber-50 text-amber-600",
    green: "bg-emerald-50 text-emerald-600",
    red: "bg-rose-50 text-rose-600",
  };
  return (
    <button
      type="button"
      onClick={onClick}
      className="group relative overflow-hidden rounded-2xl border border-ink-200/70 bg-white p-4 text-left shadow-card transition hover:-translate-y-0.5 hover:border-ink-300/70 hover:shadow-pop sm:p-5"
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-[12px] font-semibold text-ink-500">{label}</p>
        <span className={cx("flex h-8 w-8 items-center justify-center rounded-xl", tones[tone])}>
          <Icon name={icon} className="h-4 w-4" />
        </span>
      </div>
      <p className="mt-2 flex items-baseline gap-1">
        <span className="text-[26px] font-extrabold leading-none tracking-tight text-ink-900 sm:text-[30px]">{value}</span>
        {unit ? <span className="text-xs font-semibold text-ink-500">{unit}</span> : null}
      </p>
      <div className="mt-2.5 flex items-center gap-1 text-[11px] leading-tight text-ink-500">{foot}</div>
      <Icon
        name="arrowRight"
        className="absolute bottom-4 right-4 h-4 w-4 text-ink-200 transition group-hover:translate-x-0.5 group-hover:text-ink-400"
      />
    </button>
  );
}

export function Dashboard({
  onSection,
  onOpenStore,
  onOpenDocTab,
}: {
  onSection: (section: SectionKey) => void;
  onOpenStore: (storeId: string) => void;
  onOpenDocTab: (tab: "matrix" | "library") => void;
}) {
  const { data, pushToast } = useFc();
  const { baseDate, stores, inspections, materials } = data;
  const monthPrefix = baseDate.slice(0, 7);

  const contractSoon = stores
    .filter((store) => diffDays(store.contractEnd, baseDate) <= 30)
    .sort((a, b) => diffDays(a.contractEnd, baseDate) - diffDays(b.contractEnd, baseDate));

  const monthInspections = inspections.filter((inspection) => inspection.date.startsWith(monthPrefix));
  const avgQsc =
    monthInspections.length > 0
      ? Math.round(monthInspections.reduce((sum, item) => sum + scoreOf(item.scores), 0) / monthInspections.length)
      : 0;

  const docIssues = stores.flatMap((store) =>
    DOC_META.filter((meta) => store.docs[meta.key].status !== "done").map((meta) => ({
      store,
      doc: meta,
      status: store.docs[meta.key].status,
    })),
  );

  const actionReports = inspections.filter((inspection) => inspection.status === "action");
  const recentInspections = [...inspections]
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
    .slice(0, 4);

  const totalReads = materials.reduce((sum, material) => sum + material.readBy.length, 0);
  const totalReadSlots = materials.length * stores.length;
  const readRate = totalReadSlots > 0 ? Math.round((totalReads / totalReadSlots) * 100) : 0;

  const priorities = [
    ...contractSoon.slice(0, 2).map((store) => ({
      id: `contract-${store.id}`,
      tag: "계약",
      tone: "amber" as const,
      title: `${store.shortName} 계약 만료 ${ddayLabel(store.contractEnd, baseDate)}`,
      desc: `${store.owner} 점주 · ${fmtDate(store.contractEnd)} 만료 · 갱신 미등록`,
      cta: "계약 확인",
      onClick: () => onOpenStore(store.id),
    })),
    ...actionReports.slice(0, 2).map((inspection) => {
      const store = stores.find((item) => item.id === inspection.storeId);
      return {
        id: `action-${inspection.id}`,
        tag: "QSC",
        tone: "red" as const,
        title: `${store?.shortName ?? "지점"} 시정조치 필요`,
        desc: `${fmtDate(inspection.date)} 점검 · ${inspection.memo.slice(0, 34)}…`,
        cta: "시정 관리",
        onClick: () => onSection("qsc"),
      };
    }),
    ...docIssues
      .filter((issue) => issue.doc.key === "health")
      .slice(0, 2)
      .map((issue) => ({
        id: `doc-${issue.store.id}-${issue.doc.key}`,
        tag: "서류",
        tone: "blue" as const,
        title: `${issue.store.shortName} 보건증 ${DOC_STATUS_META[issue.status].label}`,
        desc:
          issue.status === "missing"
            ? "점주 서류 취합 매트릭스에서 미제출 상태입니다"
            : `${fmtDate(issue.store.docs[issue.doc.key].expiresAt)} 만료 예정`,
        cta: "독촉하기",
        onClick: () => onOpenDocTab("matrix"),
      })),
  ].slice(0, 6);

  const docCompletion = Math.round(
    (stores.reduce(
      (sum, store) => sum + DOC_META.filter((meta) => store.docs[meta.key].status === "done").length,
      0,
    ) /
      (stores.length * DOC_META.length)) *
      100,
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-extrabold tracking-tight text-ink-900 sm:text-2xl">안녕하세요, 김지혁 팀장님</h2>
            <span className="hidden rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 ring-1 ring-inset ring-emerald-600/15 sm:inline">
              정상 운영 중
            </span>
          </div>
          <p className="mt-1 text-[13px] text-ink-500">
            {fmtDate(baseDate)} 기준 · 가맹점 {stores.length}개 지점의 계약·점검·서류 현황입니다.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="md" onClick={() => onSection("qsc")}>
            <Icon name="plus" className="h-4 w-4" />
            현장 점검 입력
          </Button>
          <Button variant="primary" size="md" onClick={() => onSection("stores")}>
            <Icon name="store" className="h-4 w-4" />
            가맹점 대장
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard
          icon="store"
          tone="brand"
          label="전체 가맹점"
          value={String(stores.length)}
          unit="개 지점"
          foot={
            <>
              <span className="font-semibold text-emerald-600">+1</span> 이번 분기 신규 · 직영 1
            </>
          }
          onClick={() => onSection("stores")}
        />
        <StatCard
          icon="calendar"
          tone="amber"
          label="계약 만료 임박"
          value={String(contractSoon.length)}
          unit="건"
          foot={
            <>
              <span className="font-semibold text-amber-600">D-30 이내</span> · 최단 {contractSoon[0] ? ddayLabel(contractSoon[0].contractEnd, baseDate) : "-"}
            </>
          }
          onClick={() => onSection("stores")}
        />
        <StatCard
          icon="clipboard"
          tone="green"
          label="이번 달 평균 QSC"
          value={avgQsc > 0 ? String(avgQsc) : "-"}
          unit="점"
          foot={
            <>
              <span className="font-semibold text-ink-700">{monthInspections.length}건 점검</span> · 90점 이상 1곳
            </>
          }
          onClick={() => onSection("qsc")}
        />
        <StatCard
          icon="shield"
          tone="red"
          label="미제출 · 만료 서류"
          value={String(docIssues.length)}
          unit="건"
          foot={
            <>
              <span className="font-semibold text-rose-600">미제출 {docIssues.filter((item) => item.status === "missing").length}</span>{" "}
              · 만료임박 {docIssues.filter((item) => item.status === "expiring").length}
            </>
          }
          onClick={() => onOpenDocTab("matrix")}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-12">
        <Card className="xl:col-span-7">
          <CardHeader
            icon="spark"
            title="오늘의 우선 처리"
            subtitle={`${priorities.length}건 · 계약 갱신과 시정조치를 먼저 확인하세요`}
            action={
              <Badge tone="brand" dot>
                우선순위 순
              </Badge>
            }
          />
          <ul className="divide-y divide-ink-100 px-2 pb-2">
            {priorities.map((item, index) => (
              <li key={item.id}>
                <div className="flex items-center gap-3 rounded-xl px-3 py-3 transition hover:bg-ink-50/70">
                  <span className="w-4 text-center text-[11px] font-bold text-ink-300">{index + 1}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge tone={item.tone}>{item.tag}</Badge>
                      <p className="truncate text-[13px] font-bold text-ink-900">{item.title}</p>
                    </div>
                    <p className="mt-1 truncate text-[11.5px] text-ink-500">{item.desc}</p>
                  </div>
                  <Button size="sm" variant="secondary" className="shrink-0" onClick={item.onClick}>
                    {item.cta}
                    <Icon name="chevronRight" className="h-3 w-3" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
          <div className="flex items-center justify-between border-t border-ink-100 px-5 py-3">
            <p className="text-[11px] text-ink-400">알림은 본사·점주 앱 푸시로 발송되는 것으로 가정합니다.</p>
            <button
              type="button"
              onClick={() =>
                pushToast("우선 처리 6건을 담당 SV에게 배분했습니다.", {
                  detail: "데모 알림 · 실제 발송은 이루어지지 않습니다.",
                  tone: "info",
                })
              }
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-600 hover:text-brand-700"
            >
              <Icon name="send" className="h-3 w-3" />
              담당자 배분
            </button>
          </div>
        </Card>

        <div className="space-y-4 xl:col-span-5">
          <Card>
            <CardHeader
              icon="calendar"
              title="계약 만료 타임라인"
              subtitle="D-30 이내 갱신 대상"
              action={
                <button
                  type="button"
                  onClick={() => onSection("stores")}
                  className="text-[11px] font-semibold text-brand-600 hover:text-brand-700"
                >
                  전체 보기
                </button>
              }
            />
            <div className="space-y-3 px-5 pb-5">
              {contractSoon.map((store) => {
                const days = diffDays(store.contractEnd, baseDate);
                return (
                  <button
                    key={store.id}
                    type="button"
                    onClick={() => onOpenStore(store.id)}
                    className="block w-full rounded-xl border border-ink-100 bg-ink-50/40 px-3 py-2.5 text-left transition hover:border-ink-200 hover:bg-white"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-[13px] font-bold text-ink-800">{store.shortName}</span>
                      <span
                        className={cx(
                          "rounded-md px-1.5 py-0.5 text-[10px] font-bold",
                          days <= 10 ? "bg-rose-100 text-rose-700" : "bg-amber-100 text-amber-700",
                        )}
                      >
                        {ddayLabel(store.contractEnd, baseDate)}
                      </span>
                    </div>
                    <div className="mt-2 flex items-center gap-2">
                      <ProgressBar value={Math.max(8, Math.min(100, (days / 90) * 100))} tone={days <= 10 ? "red" : "amber"} />
                      <span className="w-16 shrink-0 text-right text-[10px] text-ink-400">{fmtDate(store.contractEnd)}</span>
                    </div>
                  </button>
                );
              })}
              <div className="flex items-center gap-2 rounded-xl bg-brand-50/60 px-3 py-2.5 text-[11px] leading-relaxed text-brand-900 ring-1 ring-inset ring-brand-600/10">
                <Icon name="alert" className="h-4 w-4 shrink-0 text-brand-500" />
                갱신 계약은 만료 30일 전까지 본사 승인이 필요합니다.
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader
              icon="folder"
              title="점주 서류 제출률"
              subtitle={`${docCompletion}% · ${stores.length * DOC_META.length}건 중 완료 ${Math.round(
                (docCompletion / 100) * stores.length * DOC_META.length,
              )}건`}
              action={<Badge tone={docCompletion >= 80 ? "green" : "amber"}>{docCompletion}%</Badge>}
            />
            <div className="space-y-2.5 px-5 pb-5">
              {DOC_META.map((meta) => {
                const done = stores.filter((store) => store.docs[meta.key].status === "done").length;
                return (
                  <div key={meta.key}>
                    <div className="mb-1 flex items-center justify-between text-[11px]">
                      <span className="font-medium text-ink-600">{meta.label}</span>
                      <span className="text-ink-400">
                        {done}/{stores.length}
                      </span>
                    </div>
                    <ProgressBar value={(done / stores.length) * 100} tone={done === stores.length ? "green" : "amber"} />
                  </div>
                );
              })}
              <button
                type="button"
                onClick={() => onOpenDocTab("matrix")}
                className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-brand-600 hover:text-brand-700"
              >
                서류 취합 매트릭스 열기
                <Icon name="chevronRight" className="h-3 w-3" />
              </button>
            </div>
          </Card>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-12">
        <Card className="xl:col-span-7">
          <CardHeader
            icon="clipboard"
            title="최근 QSC 점검"
            subtitle="현장 SV 리포트 · 최신순"
            action={
              <Button size="sm" variant="secondary" onClick={() => onSection("qsc")}>
                점검 이력
              </Button>
            }
          />
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-left">
              <thead>
                <tr className="border-y border-ink-100 bg-ink-50/60 text-[10px] font-bold uppercase tracking-wide text-ink-400">
                  <th className="px-5 py-2">지점</th>
                  <th className="px-3 py-2">점검일</th>
                  <th className="px-3 py-2">담당 SV</th>
                  <th className="px-3 py-2">점수</th>
                  <th className="px-5 py-2">시정 상태</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {recentInspections.map((inspection) => {
                  const store = stores.find((item) => item.id === inspection.storeId);
                  const score = scoreOf(inspection.scores);
                  return (
                    <tr key={inspection.id} className="text-[12px] transition hover:bg-ink-50/60">
                      <td className="px-5 py-2.5 font-semibold text-ink-800">{store?.shortName ?? "-"}</td>
                      <td className="px-3 py-2.5 text-ink-500">{fmtDate(inspection.date)}</td>
                      <td className="px-3 py-2.5 text-ink-500">{inspection.inspector}</td>
                      <td className="px-3 py-2.5">
                        <span className="inline-flex items-baseline gap-0.5 font-bold text-ink-900">
                          {score}
                          <span className="text-[10px] font-medium text-ink-400">점</span>
                        </span>
                      </td>
                      <td className="px-5 py-2.5">
                        <Badge tone={INSPECTION_STATUS_META[inspection.status].tone} dot>
                          {INSPECTION_STATUS_META[inspection.status].label}
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="xl:col-span-5">
          <CardHeader
            icon="doc"
            title="본사 자료 열람률"
            subtitle={`최근 배포 ${materials.length}건 · 평균 ${readRate}%`}
            action={
              <Button size="sm" variant="secondary" onClick={() => onOpenDocTab("library")}>
                자료실
              </Button>
            }
          />
          <div className="space-y-3 px-5 pb-5">
            {materials.slice(0, 3).map((material) => {
              const rate = Math.round((material.readBy.length / stores.length) * 100);
              return (
                <div key={material.id} className="rounded-xl border border-ink-100 px-3 py-2.5">
                  <div className="flex items-center gap-1.5">
                    <Badge tone={material.kind === "공문" ? "dark" : material.kind === "레시피" ? "brand" : "gray"}>
                      {material.kind}
                    </Badge>
                    <p className="truncate text-[12px] font-semibold text-ink-800">{material.title}</p>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <ProgressBar value={rate} tone={rate === 100 ? "green" : "brand"} />
                    <span className="shrink-0 text-[10px] font-semibold text-ink-500">
                      {material.readBy.length}/{stores.length}
                    </span>
                  </div>
                </div>
              );
            })}
            <div className="flex items-start gap-2 rounded-xl bg-ink-50 px-3 py-2.5 text-[11px] leading-relaxed text-ink-600">
              <Icon name="eye" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-400" />
              열람 확인이 안 된 지점에는 자료실에서 한 번에 알림을 보낼 수 있습니다.
            </div>
          </div>
        </Card>
      </div>

      <div className="grid gap-3 rounded-2xl border border-ink-200/70 bg-white p-4 shadow-card sm:grid-cols-3 sm:p-5">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ink-900 text-white">
            <Icon name="chart" className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[11px] text-ink-500">이번 달 본사 매출(로열티 기준 추정)</p>
            <p className="text-sm font-bold text-ink-900">
              {compactWon(stores.reduce((sum, store) => sum + (store.monthlySales * store.royaltyRate) / 100, 0))}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ink-100 text-ink-600">
            <Icon name="users" className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[11px] text-ink-500">현장 SV</p>
            <p className="text-sm font-bold text-ink-900">3명 · 담당 8개 지점</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ink-100 text-ink-600">
            <Icon name="spark" className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[11px] text-ink-500">최근 공지 열람 마감</p>
            <p className="text-sm font-bold text-ink-900">{fmtDateShort(materials[0]?.date ?? baseDate)} 배포 · 미확인 2곳</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function OwnerDashboard({
  onSection,
  onOpenDocTab,
}: {
  onSection: (section: SectionKey) => void;
  onOpenDocTab: (tab: "matrix" | "library") => void;
}) {
  const { ownerStore, data, markRead, pushToast } = useFc();
  const store = ownerStore;
  const myInspections = data.inspections
    .filter((inspection) => inspection.storeId === store.id)
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  const latest = myInspections[0];
  const doneDocs = DOC_META.filter((meta) => store.docs[meta.key].status === "done").length;
  const unread = data.materials.filter((material) => !material.readBy.includes(store.id));

  return (
    <div className="space-y-5">
      <div className="overflow-hidden rounded-2xl bg-ink-950 p-5 text-white shadow-pop sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/40">Franchise Owner</p>
            <h2 className="mt-1 text-xl font-extrabold tracking-tight sm:text-2xl">
              {store.owner} 점주님, 안녕하세요
            </h2>
            <p className="mt-1 text-[12.5px] text-white/55">
              {store.name} · {store.address}
            </p>
          </div>
          <div className="flex items-center gap-4 rounded-xl bg-white/[0.06] px-4 py-3 ring-1 ring-inset ring-white/10">
            <div>
              <p className="text-[10px] text-white/45">계약 만료</p>
              <p className="mt-0.5 text-lg font-extrabold leading-none text-brand-300">
                {ddayLabel(store.contractEnd, data.baseDate)}
              </p>
            </div>
            <div className="h-8 w-px bg-white/10" />
            <div>
              <p className="text-[10px] text-white/45">월 평균 매출</p>
              <p className="mt-0.5 text-sm font-bold leading-none">{compactWon(store.monthlySales)}</p>
            </div>
          </div>
        </div>
        <div className="mt-5 grid grid-cols-3 gap-2 sm:max-w-md">
          <button
            type="button"
            onClick={() => onOpenDocTab("matrix")}
            className="rounded-xl bg-white/[0.07] px-3 py-2.5 text-left transition hover:bg-white/[0.12]"
          >
            <p className="text-[10px] text-white/45">제출 서류</p>
            <p className="mt-0.5 text-sm font-bold">
              {doneDocs}/{DOC_META.length}
            </p>
          </button>
          <button
            type="button"
            onClick={() => onOpenDocTab("library")}
            className="rounded-xl bg-white/[0.07] px-3 py-2.5 text-left transition hover:bg-white/[0.12]"
          >
            <p className="text-[10px] text-white/45">미확인 공문</p>
            <p className="mt-0.5 text-sm font-bold">{unread.length}건</p>
          </button>
          <button
            type="button"
            onClick={() => onSection("qsc")}
            className="rounded-xl bg-white/[0.07] px-3 py-2.5 text-left transition hover:bg-white/[0.12]"
          >
            <p className="text-[10px] text-white/45">최근 QSC</p>
            <p className="mt-0.5 text-sm font-bold">{latest ? `${scoreOf(latest.scores)}점` : "-"}</p>
          </button>
        </div>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader
            icon="doc"
            title="확인하지 않은 본사 자료"
            subtitle={`${unread.length}건 · 열람 확인을 눌러 주세요`}
            action={<Badge tone={unread.length > 0 ? "brand" : "green"}>{unread.length}건</Badge>}
          />
          <div className="divide-y divide-ink-100 px-2 pb-2">
            {unread.length === 0 ? (
              <p className="px-4 py-8 text-center text-[12px] text-ink-400">새로 확인할 자료가 없습니다.</p>
            ) : (
              unread.slice(0, 4).map((material) => (
                <div key={material.id} className="flex items-start gap-3 px-3 py-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-ink-50 text-ink-500">
                    <Icon name={material.kind === "공문" ? "send" : material.kind === "레시피" ? "spark" : "doc"} className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <Badge tone={material.kind === "공문" ? "dark" : material.kind === "레시피" ? "brand" : "gray"}>
                        {material.kind}
                      </Badge>
                      <p className="truncate text-[12.5px] font-semibold text-ink-800">{material.title}</p>
                    </div>
                    <p className="mt-1 line-clamp-1 text-[11px] text-ink-500">{material.summary}</p>
                  </div>
                  <Button
                    size="sm"
                    variant="primary"
                    className="shrink-0"
                    onClick={() => {
                      markRead(material.id, store.id);
                      pushToast("열람 확인이 완료되었습니다.", { detail: material.title, tone: "success" });
                    }}
                  >
                    <Icon name="check" className="h-3 w-3" />
                    확인
                  </Button>
                </div>
              ))
            )}
          </div>
          <div className="border-t border-ink-100 px-5 py-3">
            <button
              type="button"
              onClick={() => onOpenDocTab("library")}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-600 hover:text-brand-700"
            >
              자료실 전체 보기
              <Icon name="chevronRight" className="h-3 w-3" />
            </button>
          </div>
        </Card>

        <div className="space-y-4 lg:col-span-5">
          <Card>
            <CardHeader icon="shield" title="필수 서류 제출 현황" subtitle={`${doneDocs}/${DOC_META.length} 완료`} />
            <div className="space-y-2 px-5 pb-5">
              {DOC_META.map((meta) => {
                const doc = store.docs[meta.key];
                return (
                  <div key={meta.key} className="flex items-center justify-between gap-2 rounded-xl border border-ink-100 px-3 py-2.5">
                    <div className="min-w-0">
                      <p className="text-[12px] font-semibold text-ink-800">{meta.label}</p>
                      <p className="text-[10px] text-ink-400">
                        {doc.expiresAt ? `만료 ${fmtDate(doc.expiresAt)}` : doc.uploadedAt ? `제출 ${fmtDate(doc.uploadedAt)}` : "제출 이력 없음"}
                      </p>
                    </div>
                    <Badge tone={DOC_STATUS_META[doc.status].tone} dot>
                      {DOC_STATUS_META[doc.status].label}
                    </Badge>
                  </div>
                );
              })}
              <Button variant="secondary" className="mt-1 w-full" onClick={() => onOpenDocTab("matrix")}>
                <Icon name="upload" className="h-4 w-4" />
                서류 제출하기
              </Button>
            </div>
          </Card>

          {latest ? (
            <Card>
              <CardHeader
                icon="clipboard"
                title="최근 점검 결과"
                subtitle={`${fmtDate(latest.date)} · ${latest.inspector}`}
                action={<Badge tone={scoreTone(scoreOf(latest.scores))}>{scoreOf(latest.scores)}점</Badge>}
              />
              <div className="px-5 pb-5">
                <p className="rounded-xl bg-ink-50 px-3 py-2.5 text-[11.5px] leading-relaxed text-ink-600">{latest.memo}</p>
                <div className="mt-2.5 flex items-center justify-between">
                  <Badge tone={INSPECTION_STATUS_META[latest.status].tone} dot>
                    {INSPECTION_STATUS_META[latest.status].label}
                  </Badge>
                  <button
                    type="button"
                    onClick={() => onSection("qsc")}
                    className="text-[11px] font-semibold text-brand-600 hover:text-brand-700"
                  >
                    점검 상세 보기 →
                  </button>
                </div>
              </div>
            </Card>
          ) : null}
        </div>
      </div>
    </div>
  );
}
