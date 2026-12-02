"use client";

import { useState, type ReactNode } from "react";
import { useFc } from "@/components/fc-provider";
import { Button, Icon, Modal, Segmented, cx } from "@/components/ui";
import { fmtKorean } from "@/lib/seed";
import type { SectionKey } from "@/lib/types";

export const NAV_ITEMS: { key: SectionKey; label: string; short: string; icon: string; ownerLabel: string }[] = [
  { key: "dashboard", label: "대시보드", short: "홈", icon: "grid", ownerLabel: "내 매장" },
  { key: "stores", label: "가맹점 · 계약", short: "가맹점", icon: "store", ownerLabel: "계약 정보" },
  { key: "qsc", label: "QSC 점검", short: "점검", icon: "clipboard", ownerLabel: "점검 결과" },
  { key: "docs", label: "자료 취합 · 자료실", short: "자료실", icon: "folder", ownerLabel: "서류 · 공문" },
];

const SECTION_TITLES: Record<SectionKey, { title: string; sub: string; ownerTitle: string; ownerSub: string }> = {
  dashboard: {
    title: "본사 운영 대시보드",
    sub: "계약·점검·서류 현황을 한눈에 확인합니다",
    ownerTitle: "내 매장 현황",
    ownerSub: "계약·서류·공문 진행 상황을 확인합니다",
  },
  stores: {
    title: "가맹점 · 계약 대장",
    sub: "지점 정보와 계약서·정보공개서 보관 상태를 관리합니다",
    ownerTitle: "내 계약 정보",
    ownerSub: "계약 조건과 보관 서류를 확인합니다",
  },
  qsc: {
    title: "QSC · SV 현장 점검",
    sub: "모바일 현장 점검 입력과 시정조치를 관리합니다",
    ownerTitle: "점검 결과",
    ownerSub: "우리 매장의 최근 점검과 시정사항입니다",
  },
  docs: {
    title: "자료 취합 · 본사 자료실",
    sub: "점주 필수 서류와 본사 배포 자료 열람 현황을 관리합니다",
    ownerTitle: "서류 · 공문",
    ownerSub: "제출 서류와 본사 공문을 확인합니다",
  },
};

function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-[15px] font-black text-white shadow-[inset_0_-2px_0_rgba(0,0,0,0.15)]">
        한
        <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full border-2 border-ink-950 bg-emerald-400" />
      </span>
      <span className={cx("leading-tight", compact && "hidden sm:block")}>
        <span className="block text-[15px] font-extrabold tracking-tight text-white">한끼분식</span>
        <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-white/40">Franchise HQ</span>
      </span>
    </div>
  );
}

function Toasts() {
  const { toasts, dismissToast } = useFc();
  const toneStyle = {
    success: { icon: "check", className: "bg-emerald-500" },
    info: { icon: "spark", className: "bg-sky-500" },
    warn: { icon: "alert", className: "bg-amber-500" },
  } as const;

  return (
    <div className="pointer-events-none fixed inset-x-4 bottom-20 z-[60] flex flex-col items-stretch gap-2 sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-[340px]">
      {toasts.map((toast) => {
        const tone = toneStyle[toast.tone];
        return (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-start gap-3 rounded-2xl border border-ink-800/10 bg-ink-900 px-4 py-3 text-white shadow-pop animate-toast-in"
            role="status"
          >
            <span className={cx("mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-white", tone.className)}>
              <Icon name={tone.icon} className="h-3.5 w-3.5" strokeWidth={2.4} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold leading-snug">{toast.message}</p>
              {toast.detail ? <p className="mt-0.5 text-[11px] leading-snug text-white/60">{toast.detail}</p> : null}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="-mr-1 -mt-1 p-1 text-white/40 transition hover:text-white"
              aria-label="알림 닫기"
            >
              <Icon name="x" className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

export function Shell({
  section,
  onSection,
  children,
}: {
  section: SectionKey;
  onSection: (section: SectionKey) => void;
  children: ReactNode;
}) {
  const { role, setRole, data, ownerStore, ownerStoreId, setOwnerStoreId, resetDemo } = useFc();
  const [resetOpen, setResetOpen] = useState(false);
  const isOwner = role === "owner";
  const meta = SECTION_TITLES[section];

  const roleSwitcher = (
    <div className="flex items-center gap-2">
      {isOwner ? (
        <div className="relative hidden sm:block">
          <select
            aria-label="내 매장 선택"
            value={ownerStoreId}
            onChange={(event) => setOwnerStoreId(event.target.value)}
            className="h-8 appearance-none rounded-lg border border-ink-200 bg-white pl-8 pr-7 text-xs font-semibold text-ink-800 focus:border-brand-500 focus:outline-none"
          >
            {data.stores.map((store) => (
              <option key={store.id} value={store.id}>
                {store.shortName}
              </option>
            ))}
          </select>
          <Icon name="store" className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-400" />
          <Icon
            name="chevronDown"
            className="pointer-events-none absolute right-1.5 top-1/2 h-3 w-3 -translate-y-1/2 text-ink-400"
          />
        </div>
      ) : null}
      <Segmented
        size="sm"
        value={role}
        onChange={(next) => setRole(next)}
        options={[
          { value: "hq", label: "본사 관리자", icon: "building" },
          { value: "owner", label: "가맹점주", icon: "store" },
        ]}
      />
    </div>
  );

  return (
    <div className="min-h-screen lg:flex">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[236px] flex-col bg-ink-950 px-4 py-5 lg:flex">
        <div className="px-1.5">
          <BrandMark />
        </div>

        <nav className="mt-8 flex flex-col gap-1">
          <p className="mb-1 px-2.5 text-[10px] font-bold uppercase tracking-[0.16em] text-white/30">
            {isOwner ? "My Store" : "Workspace"}
          </p>
          {NAV_ITEMS.map((item) => {
            const active = item.key === section;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onSection(item.key)}
                className={cx(
                  "group relative flex items-center gap-3 rounded-xl px-2.5 py-2.5 text-left text-[13px] font-semibold transition",
                  active ? "bg-white/10 text-white" : "text-white/55 hover:bg-white/5 hover:text-white/90",
                )}
              >
                <span
                  className={cx(
                    "absolute left-0 h-5 w-[3px] rounded-full bg-brand-500 transition-opacity",
                    active ? "opacity-100" : "opacity-0",
                  )}
                />
                <Icon name={item.icon} className={cx("h-[18px] w-[18px]", active ? "text-brand-400" : "text-white/40")} />
                {isOwner ? item.ownerLabel : item.label}
                {item.key === "qsc" && !isOwner ? (
                  <span className="ml-auto rounded-full bg-brand-500/20 px-1.5 py-0.5 text-[10px] font-bold text-brand-300">
                    2
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto space-y-2">
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3.5">
            <div className="flex items-center gap-2 text-[11px] font-semibold text-white/80">
              <Icon name="spark" className="h-3.5 w-3.5 text-brand-400" />
              영업 시연용 데모
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-white/45">
              모든 데이터는 샘플이며, 변경 사항은 이 브라우저에만 저장됩니다.
            </p>
            <button
              type="button"
              onClick={() => setResetOpen(true)}
              className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-semibold text-white/60 underline-offset-2 transition hover:text-white hover:underline"
            >
              <Icon name="refresh" className="h-3 w-3" />
              데모 데이터 초기화
            </button>
          </div>
          <div className="flex items-center gap-2.5 rounded-2xl bg-white/[0.03] px-3 py-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ink-800 text-[11px] font-bold text-white/80">
              김지
            </span>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-[12px] font-semibold text-white/85">김지혁 팀장</p>
              <p className="text-[10px] text-white/40">가맹사업팀 · 본사</p>
            </div>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col lg:pl-[236px]">
        <header className="sticky top-0 z-20 border-b border-ink-200/70 bg-white/85 backdrop-blur-md">
          <div className="flex h-14 items-center justify-between gap-3 px-4 sm:h-16 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <div className="lg:hidden">
                <BrandMark compact />
              </div>
              <div className="hidden min-w-0 sm:block">
                <div className="flex items-center gap-2">
                  <h1 className="truncate text-[17px] font-bold tracking-tight text-ink-900">
                    {isOwner ? meta.ownerTitle : meta.title}
                  </h1>
                  <span className="hidden rounded-md bg-ink-100 px-1.5 py-0.5 text-[10px] font-bold text-ink-500 xl:inline">
                    DEMO
                  </span>
                </div>
                <p className="truncate text-[11px] text-ink-500">{isOwner ? meta.ownerSub : meta.sub}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <div className="hidden items-center gap-2 rounded-full border border-ink-200 bg-white px-3 py-1.5 text-[11px] font-medium text-ink-500 md:flex">
                <Icon name="calendar" className="h-3.5 w-3.5 text-ink-400" />
                기준일 {fmtKorean(data.baseDate)}
              </div>
              <div className="hidden h-6 w-px bg-ink-200 md:block" />
              {roleSwitcher}
              <button
                type="button"
                className="relative flex h-9 w-9 items-center justify-center rounded-full border border-ink-200 bg-white text-ink-500 transition hover:bg-ink-50"
                aria-label="알림"
                onClick={() => onSection("dashboard")}
              >
                <Icon name="bell" className="h-[18px] w-[18px]" />
                <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-brand-500 ring-2 ring-white" />
              </button>
            </div>
          </div>

          {isOwner ? (
            <div className="flex items-center justify-between gap-2 border-t border-ink-100 bg-brand-50/70 px-4 py-2 sm:px-6 lg:px-8">
              <div className="flex min-w-0 items-center gap-2 text-[12px] text-brand-900">
                <Icon name="store" className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">
                  <b className="font-bold">{ownerStore?.shortName}</b> · {ownerStore?.owner} 점주 · 가맹점주 모드로 보는 중
                </span>
              </div>
              <div className="sm:hidden">
                <select
                  aria-label="내 매장 선택"
                  value={ownerStoreId}
                  onChange={(event) => setOwnerStoreId(event.target.value)}
                  className="h-7 rounded-lg border border-brand-200 bg-white px-2 text-[11px] font-semibold text-brand-800"
                >
                  {data.stores.map((store) => (
                    <option key={store.id} value={store.id}>
                      {store.shortName}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ) : null}
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 pb-28 pt-5 sm:px-6 sm:pt-7 lg:px-8 lg:pb-12">{children}</main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-ink-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden">
        <div className="grid grid-cols-4">
          {NAV_ITEMS.map((item) => {
            const active = item.key === section;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onSection(item.key)}
                className={cx(
                  "flex flex-col items-center gap-1 py-2.5 text-[10px] font-semibold transition",
                  active ? "text-brand-600" : "text-ink-400",
                )}
              >
                <span
                  className={cx(
                    "flex h-7 w-10 items-center justify-center rounded-full transition",
                    active ? "bg-brand-50" : "bg-transparent",
                  )}
                >
                  <Icon name={item.icon} className="h-[19px] w-[19px]" strokeWidth={active ? 2 : 1.7} />
                </span>
                {item.short}
              </button>
            );
          })}
        </div>
      </nav>

      <Toasts />

      <Modal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title="데모 데이터 초기화"
        subtitle="지금까지 입력한 점검·서류·계약 변경이 모두 사라집니다."
        maxWidth="max-w-md"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setResetOpen(false)}>
              취소
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                resetDemo();
                setResetOpen(false);
                onSection("dashboard");
              }}
            >
              초기 상태로 되돌리기
            </Button>
          </div>
        }
      >
        <div className="rounded-xl bg-amber-50 px-4 py-3 text-[13px] leading-relaxed text-amber-900 ring-1 ring-inset ring-amber-600/15">
          초기화하면 8개 가맹점, 최근 QSC 점검 8건, 배포 자료 5건의 샘플 데이터로 돌아갑니다. 이 브라우저에 저장된
          변경 내용은 복구할 수 없습니다.
        </div>
        <p className="mt-3 text-xs leading-relaxed text-ink-500">
          시연을 처음부터 다시 보여주고 싶을 때 사용하세요. 실제 서비스에서는 권한 있는 관리자만 실행할 수 있는
          기능입니다.
        </p>
      </Modal>
    </div>
  );
}
