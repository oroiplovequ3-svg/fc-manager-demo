"use client";

import { useMemo, useState } from "react";
import { useFc } from "@/components/fc-provider";
import { Badge, Button, Card, CardHeader, EmptyState, Field, Icon, Modal, Segmented, cx, inputClass } from "@/components/ui";
import { addDays, compactWon, ddayLabel, diffDays, fmtDate, won } from "@/lib/seed";
import type { Store } from "@/lib/types";

type Filter = "all" | "soon" | "normal";

function contractState(store: Store, base: string): { label: string; tone: "green" | "amber" | "red" } {
  const diff = diffDays(store.contractEnd, base);
  if (diff < 0) return { label: "계약 만료", tone: "red" };
  if (diff <= 30) return { label: "만료 임박", tone: "amber" };
  return { label: "정상", tone: "green" };
}

function InfoRow({ label, value, strong }: { label: string; value: React.ReactNode; strong?: boolean }) {
  return (
    <div className="flex items-start justify-between gap-3 py-2">
      <dt className="shrink-0 text-[11px] text-ink-500">{label}</dt>
      <dd className={cx("text-right text-[12px]", strong ? "font-bold text-ink-900" : "font-medium text-ink-700")}>{value}</dd>
    </div>
  );
}

export function ContractPaper({ store, className }: { store: Store; className?: string }) {
  return (
    <div className={cx("overflow-hidden rounded-xl border border-ink-200 bg-ink-100/70", className)}>
      <div className="flex items-center justify-between gap-2 border-b border-ink-200 bg-white px-3 py-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-rose-50 text-rose-600">
            <Icon name="doc" className="h-3.5 w-3.5" />
          </span>
          <p className="truncate text-[11px] font-semibold text-ink-700">가맹계약서_{store.shortName}_v3.pdf</p>
        </div>
        <span className="shrink-0 rounded bg-ink-100 px-1.5 py-0.5 text-[9px] font-bold text-ink-500">PDF · 12쪽</span>
      </div>
      <div className="max-h-[320px] overflow-y-auto p-3">
        <div className="paper mx-auto max-w-[420px] px-6 py-7 text-[10px] leading-[1.85] text-ink-700">
          <div className="flex items-center justify-between border-b border-ink-200 pb-2.5">
            <span className="text-[9px] font-extrabold tracking-tight text-ink-900">한끼분식</span>
            <span className="text-[8px] text-ink-400">표준 가맹계약서 v3.2</span>
          </div>
          <h3 className="mt-5 text-center text-[15px] font-extrabold tracking-[0.28em] text-ink-900">가 맹 계 약 서</h3>
          <p className="mt-3 text-center text-[8.5px] leading-relaxed text-ink-500">
            주식회사 한끼에프앤비(이하 “본사”)와 {store.owner}(이하 “가맹점주”)는
            <br />
            아래와 같이 가맹사업에 관한 계약을 체결한다.
          </p>

          <div className="mt-4 space-y-2.5">
            <p>
              <b className="text-ink-900">제1조 (목적)</b> 본 계약은 본사가 운영하는 외식 브랜드 “한끼분식”의 가맹점
              운영에 관하여 본사와 가맹점주의 권리·의무를 정함을 목적으로 한다.
            </p>
            <p>
              <b className="text-ink-900">제2조 (가맹점 운영)</b> 가맹점주는 본사가 제공하는 표준 운영 매뉴얼, 위생
              기준, QSC 점검 기준을 준수하여 {store.name}을(를) 운영한다.
            </p>
            <p>
              <b className="text-ink-900">제3조 (계약 기간)</b> 계약 기간은 {fmtDate(store.contractStart)}부터{" "}
              {fmtDate(store.contractEnd)}까지로 하며, 갱신은 만료 30일 전까지 상호 협의하여 결정한다.
            </p>
            <p>
              <b className="text-ink-900">제4조 (로열티 및 물류)</b> 가맹점주는 월 매출의 {store.royaltyRate.toFixed(1)}%를
              로열티로, 본사 공급 물류에 대하여 공급가의 {store.logisticsRate.toFixed(1)}%를 물류 마진으로 부담한다.
            </p>
            <p>
              <b className="text-ink-900">제5조 (영업지역)</b> 본사는 {store.area} 일대를 가맹점의 영업지역으로
              인정하며, 영업지역 내 신규 가맹점 출점 시 사전에 협의한다.
            </p>
            <p>
              <b className="text-ink-900">제6조 (정보공개서)</b> 본사는 가맹계약 체결 전 「가맹사업거래의 공정화에
              관한 법률」에 따른 정보공개서를 가맹점주에게 교부한다.
            </p>
          </div>

          <div className="mt-4 rounded border border-brand-300/60 bg-brand-50/60 px-3 py-2.5">
            <p className="text-[8.5px] font-extrabold tracking-wide text-brand-800">특약사항</p>
            {store.specialTerms.length > 0 ? (
              <ul className="mt-1 list-disc space-y-0.5 pl-3.5 text-[8.5px] text-brand-900">
                {store.specialTerms.map((term) => (
                  <li key={term}>{term}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-1 text-[8.5px] text-brand-900/70">해당 없음</p>
            )}
          </div>

          <div className="mt-5 border-t border-ink-200 pt-2.5 text-[8px] text-ink-400">
            <p>2026. 12. 02. · 주식회사 한끼에프앤비 / {store.owner} (인)</p>
            <div className="mt-2 flex justify-between">
              <span>본사 대표이사 김지혁</span>
              <span>가맹점주 {store.owner}</span>
            </div>
          </div>
          <p className="mt-3 text-center text-[7.5px] tracking-widest text-ink-300">- 1 / 12 -</p>
        </div>
      </div>
      <div className="flex items-center justify-between border-t border-ink-200 bg-white px-3 py-1.5">
        <span className="text-[9px] text-ink-400">모의 뷰어 · 실제 계약서가 아닙니다</span>
        <span className="text-[9px] font-semibold text-ink-500">1 / 12</span>
      </div>
    </div>
  );
}

export function StoresSection({
  selectedId,
  onSelect,
  isOwner,
}: {
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  isOwner: boolean;
}) {
  const { data, pushToast, addStore, renewContract, setDisclosure, ownerStore } = useFc();
  const { stores, baseDate } = data;
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [formOpen, setFormOpen] = useState(false);
  const [renewFor, setRenewFor] = useState<Store | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    owner: "",
    phone: "",
    address: "",
    area: "",
    contractStart: baseDate,
    contractEnd: addDays(baseDate, 365),
    renewal: false,
    disclosure: true,
  });

  const selected = stores.find((store) => store.id === selectedId) ?? null;

  const filtered = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    return stores
      .filter((store) => {
        const diff = diffDays(store.contractEnd, baseDate);
        if (filter === "soon" && diff > 30) return false;
        if (filter === "normal" && diff <= 30) return false;
        if (!keyword) return true;
        return [store.name, store.shortName, store.owner, store.phone, store.address]
          .join(" ")
          .toLowerCase()
          .includes(keyword);
      })
      .sort((a, b) => diffDays(a.contractEnd, baseDate) - diffDays(b.contractEnd, baseDate));
  }, [stores, query, filter, baseDate]);

  const soonCount = stores.filter((store) => diffDays(store.contractEnd, baseDate) <= 30).length;

  function submitForm() {
    if (!form.name.trim() || !form.owner.trim() || !form.phone.trim() || !form.address.trim()) {
      setError("지점명, 점주명, 연락처, 주소는 필수입니다.");
      return;
    }
    if (!form.contractStart || !form.contractEnd) {
      setError("계약 기간을 입력해 주세요.");
      return;
    }
    if (form.contractEnd <= form.contractStart) {
      setError("계약 만료일은 시작일 이후여야 합니다.");
      return;
    }
    addStore({
      name: form.name.trim(),
      owner: form.owner.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
      area: form.area.trim(),
      contractStart: form.contractStart,
      contractEnd: form.contractEnd,
      renewal: form.renewal,
      disclosure: form.disclosure,
    });
    setFormOpen(false);
    setError(null);
    setForm({
      name: "",
      owner: "",
      phone: "",
      address: "",
      area: "",
      contractStart: baseDate,
      contractEnd: addDays(baseDate, 365),
      renewal: false,
      disclosure: true,
    });
    pushToast("신규 가맹점이 등록되었습니다.", {
      detail: "계약서·정보공개서 보관 상태와 필수 서류는 미제출로 시작합니다.",
      tone: "success",
    });
  }

  function exportCsv() {
    const header = ["지점명", "점주", "연락처", "주소", "계약시작", "계약만료", "잔여일", "계약서보관", "정보공개서"];
    const rows = filtered.map((store) => [
      store.name,
      store.owner,
      store.phone,
      store.address,
      store.contractStart,
      store.contractEnd,
      String(diffDays(store.contractEnd, baseDate)),
      store.contract.signed ? "보관" : "미보관",
      store.contract.disclosure ? "교부완료" : "미확인",
    ]);
    const csv = [header, ...rows].map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(",")).join("\n");
    const blob = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `한끼분식_가맹점계약대장_${baseDate}.csv`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    pushToast("가맹점 계약 대장을 CSV로 내려받았습니다.", { detail: `${filtered.length}개 지점`, tone: "info" });
  }

  /* 가맹점주 모드 — 내 계약 정보만 */
  if (isOwner) {
    return (
      <div className="space-y-4">
        <Card>
          <CardHeader
            icon="store"
            title={ownerStore.name}
            subtitle={`${ownerStore.owner} 점주 · ${ownerStore.phone}`}
            action={<Badge tone={contractState(ownerStore, baseDate).tone} dot>{contractState(ownerStore, baseDate).label}</Badge>}
          />
          <div className="grid gap-4 px-5 pb-5 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <dl className="divide-y divide-ink-100">
                <InfoRow label="주소" value={ownerStore.address} />
                <InfoRow label="영업지역" value={ownerStore.area} />
                <InfoRow label="개점일" value={fmtDate(ownerStore.openedAt)} />
                <InfoRow label="계약 기간" value={`${fmtDate(ownerStore.contractStart)} ~ ${fmtDate(ownerStore.contractEnd)}`} />
                <InfoRow label="남은 기간" value={ddayLabel(ownerStore.contractEnd, baseDate)} strong />
                <InfoRow label="로열티" value={`월 매출의 ${ownerStore.royaltyRate.toFixed(1)}%`} />
                <InfoRow label="물류 마진" value={`${ownerStore.logisticsRate.toFixed(1)}%`} />
                <InfoRow label="월 평균 매출" value={compactWon(ownerStore.monthlySales)} />
              </dl>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge tone={ownerStore.contract.signed ? "green" : "red"} dot>
                  계약서 원본 {ownerStore.contract.signed ? "보관" : "미보관"}
                </Badge>
                <Badge tone={ownerStore.contract.disclosure ? "green" : "amber"} dot>
                  정보공개서 {ownerStore.contract.disclosure ? "교부 확인" : "미확인"}
                </Badge>
              </div>
            </div>
            <div className="lg:col-span-7">
              <ContractPaper store={ownerStore} />
              <div className="mt-2 flex gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => pushToast("계약서 PDF 다운로드를 요청했습니다.", { detail: "데모에서는 파일이 제공되지 않습니다.", tone: "info" })}
                >
                  <Icon name="download" className="h-3.5 w-3.5" />
                  계약서 PDF
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => pushToast("정보공개서를 다시 받았습니다.", { detail: "교부 확인 일시가 기록됩니다.", tone: "success" })}
                >
                  <Icon name="doc" className="h-3.5 w-3.5" />
                  정보공개서 수령
                </Button>
              </div>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold tracking-tight text-ink-900 sm:text-xl">가맹점 계약 대장</h2>
          <p className="mt-0.5 text-[12.5px] text-ink-500">
            전체 {stores.length}개 지점 · <span className="font-semibold text-amber-600">만료 임박 {soonCount}곳</span> · 최근 갱신 2곳
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="md" onClick={exportCsv}>
            <Icon name="download" className="h-4 w-4" />
            <span className="hidden sm:inline">CSV 내보내기</span>
          </Button>
          <Button variant="primary" size="md" onClick={() => setFormOpen(true)}>
            <Icon name="plus" className="h-4 w-4" />
            가맹점 등록
          </Button>
        </div>
      </div>

      <Card>
        <div className="flex flex-col gap-3 border-b border-ink-100 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="relative w-full sm:max-w-xs">
            <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="지점명, 점주, 연락처 검색"
              className={cx(inputClass, "pl-9")}
              aria-label="가맹점 검색"
            />
          </div>
          <div className="flex items-center justify-between gap-2">
            <Segmented
              value={filter}
              onChange={setFilter}
              options={[
                { value: "all", label: `전체 ${stores.length}` },
                { value: "soon", label: `만료 임박 ${soonCount}` },
                { value: "normal", label: `정상 ${stores.length - soonCount}` },
              ]}
            />
            <span className="text-[11px] text-ink-400 sm:hidden">{filtered.length}건</span>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="p-5">
            <EmptyState icon="search" title="조건에 맞는 가맹점이 없습니다" description="검색어를 지우거나 필터를 전체로 바꿔 보세요." />
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[980px] text-left">
                <thead>
                  <tr className="border-b border-ink-100 bg-ink-50/60 text-[10px] font-bold uppercase tracking-wide text-ink-400">
                    <th className="px-5 py-2.5">가맹점</th>
                    <th className="px-3 py-2.5">점주 · 연락처</th>
                    <th className="px-3 py-2.5">계약 기간</th>
                    <th className="px-3 py-2.5">만료</th>
                    <th className="px-3 py-2.5">계약서 · 정보공개서</th>
                    <th className="px-3 py-2.5">상태</th>
                    <th className="px-5 py-2.5 text-right">관리</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-100">
                  {filtered.map((store) => {
                    const state = contractState(store, baseDate);
                    const diff = diffDays(store.contractEnd, baseDate);
                    return (
                      <tr
                        key={store.id}
                        className="cursor-pointer text-[12.5px] transition hover:bg-brand-50/30"
                        onClick={() => onSelect(store.id)}
                      >
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-2.5">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-ink-100 text-[11px] font-bold text-ink-600">
                              {store.shortName.slice(0, 1)}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate font-bold text-ink-900">{store.name}</p>
                              <p className="truncate text-[10.5px] text-ink-400">{store.area}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-3">
                          <p className="font-semibold text-ink-800">{store.owner}</p>
                          <p className="text-[10.5px] text-ink-400">{store.phone}</p>
                        </td>
                        <td className="px-3 py-3 text-[11.5px] text-ink-600">
                          {fmtDate(store.contractStart)}
                          <span className="mx-1 text-ink-300">~</span>
                          {fmtDate(store.contractEnd)}
                        </td>
                        <td className="px-3 py-3">
                          <span
                            className={cx(
                              "inline-flex rounded-md px-1.5 py-0.5 text-[10.5px] font-bold",
                              diff < 0
                                ? "bg-rose-50 text-rose-700"
                                : diff <= 30
                                  ? "bg-amber-50 text-amber-700"
                                  : "bg-ink-50 text-ink-500",
                            )}
                          >
                            {ddayLabel(store.contractEnd, baseDate)}
                          </span>
                        </td>
                        <td className="px-3 py-3">
                          <div className="flex flex-wrap gap-1">
                            <Badge tone={store.contract.signed ? "green" : "red"} dot>
                              계약서
                            </Badge>
                            <Badge tone={store.contract.disclosure ? "green" : "amber"} dot>
                              정보공개서
                            </Badge>
                          </div>
                        </td>
                        <td className="px-3 py-3">
                          <Badge tone={state.tone} dot>
                            {state.label}
                          </Badge>
                        </td>
                        <td className="px-5 py-3 text-right">
                          <button
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation();
                              onSelect(store.id);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-ink-200 px-2 py-1 text-[11px] font-semibold text-ink-600 transition hover:border-ink-300 hover:bg-ink-50"
                          >
                            상세
                            <Icon name="chevronRight" className="h-3 w-3" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-ink-100 md:hidden">
              {filtered.map((store) => {
                const state = contractState(store, baseDate);
                const diff = diffDays(store.contractEnd, baseDate);
                return (
                  <button
                    key={store.id}
                    type="button"
                    onClick={() => onSelect(store.id)}
                    className="flex w-full items-start gap-3 px-4 py-3.5 text-left transition active:bg-ink-50"
                  >
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ink-100 text-[12px] font-bold text-ink-600">
                      {store.shortName.slice(0, 1)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="truncate text-[13px] font-bold text-ink-900">{store.name}</p>
                        <span
                          className={cx(
                            "shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold",
                            diff <= 30 ? "bg-amber-50 text-amber-700" : "bg-ink-50 text-ink-500",
                          )}
                        >
                          {ddayLabel(store.contractEnd, baseDate)}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-ink-500">
                        {store.owner} · {store.phone}
                      </p>
                      <p className="mt-1 text-[10.5px] text-ink-400">
                        {fmtDate(store.contractStart)} ~ {fmtDate(store.contractEnd)} · {state.label}
                      </p>
                    </div>
                    <Icon name="chevronRight" className="mt-3 h-4 w-4 shrink-0 text-ink-300" />
                  </button>
                );
              })}
            </div>
          </>
        )}
      </Card>

      <Modal
        open={Boolean(selected)}
        onClose={() => onSelect(null)}
        title={selected ? selected.name : ""}
        subtitle={selected ? `${selected.owner} 점주 · ${selected.phone} · ${selected.address}` : ""}
        maxWidth="max-w-5xl"
        footer={
          selected ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-2">
                <Badge tone={selected.contract.signed ? "green" : "red"} dot>
                  계약서 원본 {selected.contract.signed ? "보관 완료" : "미보관"}
                </Badge>
                <Badge tone={selected.contract.disclosure ? "green" : "amber"} dot>
                  정보공개서 {selected.contract.disclosure ? "교부 확인" : "교부 미확인"}
                </Badge>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  onClick={() => {
                    setDisclosure(selected.id, !selected.contract.disclosure);
                    pushToast(selected.contract.disclosure ? "정보공개서 교부 확인을 해제했습니다." : "정보공개서 교부를 확인했습니다.", {
                      detail: selected.name,
                      tone: "info",
                    });
                  }}
                >
                  <Icon name="doc" className="h-4 w-4" />
                  정보공개서 {selected.contract.disclosure ? "확인 해제" : "교부 확인"}
                </Button>
                <Button variant="primary" onClick={() => setRenewFor(selected)}>
                  <Icon name="refresh" className="h-4 w-4" />
                  계약 갱신 등록
                </Button>
              </div>
            </div>
          ) : null
        }
      >
        {selected ? (
          <div className="grid gap-5 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-base font-extrabold text-brand-600">
                  {selected.shortName.slice(0, 1)}
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <Badge tone={contractState(selected, baseDate).tone} dot>
                      {contractState(selected, baseDate).label}
                    </Badge>
                    {selected.renewal ? <Badge tone="gray">갱신 계약</Badge> : null}
                  </div>
                  <p className="mt-1 text-[11px] text-ink-500">개점 {fmtDate(selected.openedAt)} · 월 평균 {compactWon(selected.monthlySales)}</p>
                </div>
              </div>

              <dl className="mt-3 divide-y divide-ink-100">
                <InfoRow label="계약 기간" value={`${fmtDate(selected.contractStart)} ~ ${fmtDate(selected.contractEnd)}`} />
                <InfoRow label="남은 기간" value={ddayLabel(selected.contractEnd, baseDate)} strong />
                <InfoRow label="로열티" value={`월 매출의 ${selected.royaltyRate.toFixed(1)}%`} />
                <InfoRow label="물류 마진" value={`${selected.logisticsRate.toFixed(1)}%`} />
                <InfoRow label="영업지역" value={selected.area} />
                <InfoRow label="주소" value={selected.address} />
                <InfoRow label="연락처" value={selected.phone} />
              </dl>

              <div className="mt-4">
                <p className="mb-1.5 text-[11px] font-bold text-ink-700">특약사항</p>
                {selected.specialTerms.length > 0 ? (
                  <ul className="space-y-1.5">
                    {selected.specialTerms.map((term) => (
                      <li key={term} className="flex gap-2 rounded-lg bg-ink-50 px-2.5 py-2 text-[11px] leading-relaxed text-ink-600">
                        <Icon name="check" className="mt-0.5 h-3 w-3 shrink-0 text-emerald-600" />
                        {term}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="rounded-lg bg-ink-50 px-2.5 py-2 text-[11px] text-ink-400">등록된 특약사항이 없습니다.</p>
                )}
              </div>

              <div className="mt-4 rounded-xl border border-ink-100 p-3">
                <p className="text-[11px] font-bold text-ink-700">보관 파일</p>
                <div className="mt-2 space-y-1.5">
                  {[
                    { name: `가맹계약서_${selected.shortName}_v3.pdf`, ok: selected.contract.signed },
                    { name: "정보공개서_2026.pdf", ok: selected.contract.disclosure },
                  ].map((file) => (
                    <div key={file.name} className="flex items-center gap-2 text-[11px]">
                      <span className={cx("flex h-6 w-6 items-center justify-center rounded", file.ok ? "bg-rose-50 text-rose-600" : "bg-ink-100 text-ink-400")}>
                        <Icon name="doc" className="h-3.5 w-3.5" />
                      </span>
                      <span className={cx("min-w-0 flex-1 truncate", file.ok ? "text-ink-700" : "text-ink-400")}>{file.name}</span>
                      <Badge tone={file.ok ? "green" : "gray"}>{file.ok ? "보관" : "없음"}</Badge>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-[11px] font-bold text-ink-700">계약서 모의 뷰어</p>
                <div className="flex gap-1">
                  <span className="rounded bg-ink-100 px-1.5 py-0.5 text-[9px] font-semibold text-ink-500">조항 요약</span>
                  <span className="rounded bg-ink-100 px-1.5 py-0.5 text-[9px] font-semibold text-ink-500">특약 포함</span>
                </div>
              </div>
              <ContractPaper store={selected} />
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    pushToast("계약서 PDF 다운로드 요청을 기록했습니다.", {
                      detail: "데모 버전에서는 모의 뷰어만 제공됩니다.",
                      tone: "info",
                    })
                  }
                >
                  <Icon name="download" className="h-3.5 w-3.5" />
                  계약서 PDF
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    pushToast("정보공개서 원본을 열람했습니다.", { detail: "교부 이력은 대장에 기록됩니다.", tone: "info" })
                  }
                >
                  <Icon name="eye" className="h-3.5 w-3.5" />
                  정보공개서
                </Button>
              </div>
              <div className="mt-3 flex items-start gap-2 rounded-lg bg-ink-50 px-3 py-2 text-[10.5px] leading-relaxed text-ink-500">
                <Icon name="lock" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-400" />
                계약서는 권한 있는 본사 담당자만 열람할 수 있으며, 열람 이력이 감사 로그에 남습니다.
              </div>
            </div>
          </div>
        ) : null}
      </Modal>

      {/* 신규 가맹점 등록 */}
      <Modal
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setError(null);
        }}
        title="신규 가맹점 · 계약 등록"
        subtitle="계약 유형과 기본 정보를 입력하면 대장에 바로 반영됩니다."
        maxWidth="max-w-2xl"
        footer={
          <div className="flex items-center justify-between gap-2">
            <p className="text-[10.5px] text-ink-400">저장 시 필수 서류 4종은 미제출 상태로 시작합니다.</p>
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => setFormOpen(false)}>
                취소
              </Button>
              <Button variant="primary" onClick={submitForm}>
                <Icon name="check" className="h-4 w-4" />
                등록하기
              </Button>
            </div>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            {[
              { value: false, label: "신규 계약", desc: "새 지점 오픈" },
              { value: true, label: "갱신 계약", desc: "기존 지점 연장" },
            ].map((option) => (
              <button
                key={option.label}
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, renewal: option.value }))}
                className={cx(
                  "rounded-xl border px-3 py-2.5 text-left transition",
                  form.renewal === option.value
                    ? "border-brand-500 bg-brand-50/60 ring-1 ring-brand-500/20"
                    : "border-ink-200 bg-white hover:border-ink-300",
                )}
              >
                <p className="text-[12px] font-bold text-ink-900">{option.label}</p>
                <p className="text-[10px] text-ink-500">{option.desc}</p>
              </button>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="지점명" required className="sm:col-span-2">
              <input
                className={inputClass}
                value={form.name}
                onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
                placeholder="한끼분식 대구죽전점"
              />
            </Field>
            <Field label="점주명" required>
              <input
                className={inputClass}
                value={form.owner}
                onChange={(event) => setForm((prev) => ({ ...prev, owner: event.target.value }))}
                placeholder="홍길동"
              />
            </Field>
            <Field label="연락처" required>
              <input
                className={inputClass}
                value={form.phone}
                onChange={(event) => setForm((prev) => ({ ...prev, phone: event.target.value }))}
                placeholder="010-0000-0000"
                inputMode="tel"
              />
            </Field>
            <Field label="주소" required className="sm:col-span-2">
              <input
                className={inputClass}
                value={form.address}
                onChange={(event) => setForm((prev) => ({ ...prev, address: event.target.value }))}
                placeholder="대구 수성구 ..."
              />
            </Field>
            <Field label="영업지역" hint="선택">
              <input
                className={inputClass}
                value={form.area}
                onChange={(event) => setForm((prev) => ({ ...prev, area: event.target.value }))}
                placeholder="수성구 죽전·범물"
              />
            </Field>
            <Field label="계약 시작일" required>
              <input
                type="date"
                className={inputClass}
                value={form.contractStart}
                onChange={(event) => setForm((prev) => ({ ...prev, contractStart: event.target.value }))}
              />
            </Field>
            <Field label="계약 만료일" required className="sm:col-span-2">
              <input
                type="date"
                className={inputClass}
                value={form.contractEnd}
                onChange={(event) => setForm((prev) => ({ ...prev, contractEnd: event.target.value }))}
              />
            </Field>
          </div>

          <label className="flex items-start gap-2.5 rounded-xl bg-ink-50 px-3 py-2.5">
            <input
              type="checkbox"
              checked={form.disclosure}
              onChange={(event) => setForm((prev) => ({ ...prev, disclosure: event.target.checked }))}
              className="mt-0.5 h-4 w-4 rounded border-ink-300 text-brand-600 focus:ring-brand-500"
            />
            <span className="text-[11px] leading-relaxed text-ink-600">
              정보공개서를 점주에게 교부하고 확인서를 받았습니다.
              <span className="block text-[10px] text-ink-400">체크하지 않으면 대장에 ‘교부 미확인’으로 표시됩니다.</span>
            </span>
          </label>

          {error ? <p className="rounded-lg bg-rose-50 px-3 py-2 text-[11px] font-medium text-rose-700">{error}</p> : null}
        </div>
      </Modal>

      {/* 계약 갱신 */}
      <Modal
        open={Boolean(renewFor)}
        onClose={() => setRenewFor(null)}
        title="계약 갱신 등록"
        subtitle={renewFor ? `${renewFor.name} · 현재 만료 ${fmtDate(renewFor.contractEnd)}` : ""}
        maxWidth="max-w-lg"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setRenewFor(null)}>
              취소
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                if (!renewFor) return;
                const input = document.getElementById("renew-end") as HTMLInputElement | null;
                const end = input?.value ?? "";
                if (!end || end <= baseDate) {
                  pushToast("갱신 만료일을 확인해 주세요.", { detail: "오늘 이후 날짜여야 합니다.", tone: "warn" });
                  return;
                }
                renewContract(renewFor.id, end);
                setRenewFor(null);
                pushToast("계약 갱신이 등록되었습니다.", {
                  detail: `${renewFor.shortName} · ${fmtDate(end)} 만료`,
                  tone: "success",
                });
              }}
            >
              <Icon name="check" className="h-4 w-4" />
              갱신 저장
            </Button>
          </div>
        }
      >
        {renewFor ? (
          <div className="space-y-3">
            <div className="rounded-xl bg-ink-50 px-3.5 py-3">
              <div className="flex items-center justify-between text-[12px]">
                <span className="text-ink-500">현재 계약</span>
                <span className="font-semibold text-ink-800">
                  {fmtDate(renewFor.contractStart)} ~ {fmtDate(renewFor.contractEnd)}
                </span>
              </div>
              <div className="mt-1.5 flex items-center justify-between text-[12px]">
                <span className="text-ink-500">만료까지</span>
                <span className="font-bold text-amber-600">{ddayLabel(renewFor.contractEnd, baseDate)}</span>
              </div>
            </div>
            <Field label="갱신 만료일" required>
              <input id="renew-end" type="date" defaultValue={addDays(renewFor.contractEnd, 365)} className={inputClass} />
            </Field>
            <p className="text-[10.5px] leading-relaxed text-ink-500">
              갱신 저장 시 계약 시작일은 오늘({fmtDate(baseDate)})로, 만료일은 입력한 날짜로 변경됩니다. 계약서·정보공개서
              보관 상태는 유지됩니다.
            </p>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
