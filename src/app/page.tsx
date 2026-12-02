"use client";

import { useState } from "react";
import { FcProvider, useFc } from "@/components/fc-provider";
import { Shell } from "@/components/shell";
import { Dashboard } from "@/components/dashboard";
import { StoresSection } from "@/components/stores";
import { QscSection } from "@/components/qsc";
import { DocsSection } from "@/components/docs";
import { Icon } from "@/components/ui";
import type { DocSubTab, SectionKey } from "@/lib/types";

function LoadingScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-ink-950">
      <div className="flex flex-col items-center gap-4">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-500 text-lg font-black text-white shadow-pop">
          한
        </span>
        <div className="flex items-center gap-2 text-[12px] font-medium text-white/50">
          <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/20 border-t-brand-400" />
          데모 데이터를 불러오는 중…
        </div>
      </div>
    </div>
  );
}

function Workspace() {
  const { ready } = useFc();
  const [section, setSection] = useState<SectionKey>("dashboard");
  const [selectedStore, setSelectedStore] = useState<string | null>(null);
  const [docTab, setDocTab] = useState<DocSubTab>("matrix");

  if (!ready) return <LoadingScreen />;

  const scrollTop = () => window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });

  const navigate = (next: SectionKey) => {
    setSection(next);
    if (next !== "stores") setSelectedStore(null);
    scrollTop();
  };

  const openStore = (storeId: string) => {
    setSelectedStore(storeId);
    setSection("stores");
    scrollTop();
  };

  const openDocTab = (tab: DocSubTab) => {
    setDocTab(tab);
    setSection("docs");
    scrollTop();
  };

  return (
    <Shell section={section} onSection={navigate}>
      {section === "dashboard" ? (
        <Dashboard onSection={navigate} onOpenStore={openStore} onOpenDocTab={openDocTab} />
      ) : null}

      {section === "stores" ? (
        <StoresSection selectedId={selectedStore} onSelect={setSelectedStore} />
      ) : null}

      {section === "qsc" ? <QscSection /> : null}

      {section === "docs" ? <DocsSection tab={docTab} onTab={setDocTab} /> : null}

      <footer className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-ink-200/70 pt-4 text-[10.5px] text-ink-400 sm:flex-row">
        <p>
          한끼분식 본부 · 프랜차이즈 관리 시스템 <span className="mx-1 text-ink-300">v0.9 demo</span>
        </p>
        <p className="flex items-center gap-1.5">
          <Icon name="lock" className="h-3 w-3" />
          데모 데이터 · 실제 매장 정보가 아닙니다
        </p>
      </footer>
    </Shell>
  );
}

export default function Page() {
  return (
    <FcProvider>
      <Workspace />
    </FcProvider>
  );
}
