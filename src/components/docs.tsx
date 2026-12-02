"use client";

import { useMemo, useState } from "react";
import { useFc } from "@/components/fc-provider";
import {
  Badge,
  Button,
  Card,
  CardHeader,
  EmptyState,
  Field,
  Icon,
  Modal,
  ProgressBar,
  Segmented,
  cx,
  inputClass,
  textareaClass,
} from "@/components/ui";
import { DOC_META, DOC_STATUS_META, type DocKey, type DocSubTab, type Material } from "@/lib/types";
import { fmtDate, fmtKorean } from "@/lib/seed";

const KIND_TONE: Record<Material["kind"], "dark" | "brand" | "gray"> = {
  공문: "dark",
  레시피: "brand",
  매뉴얼: "gray",
};

const KIND_ICON: Record<Material["kind"], string> = {
  공문: "send",
  레시피: "spark",
  매뉴얼: "doc",
};

function DocChip({ status, onClick }: { status: "done" | "expiring" | "missing"; onClick: () => void }) {
  const meta = DOC_STATUS_META[status];
  return (
    <button
      type="button"
      onClick={onClick}
      className={cx(
        "group inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-[10.5px] font-bold transition ring-1 ring-inset",
        status === "done"
          ? "bg-emerald-50 text-emerald-700 ring-emerald-600/15 hover:bg-emerald-100"
          : status === "expiring"
            ? "bg-amber-50 text-amber-700 ring-amber-600/20 hover:bg-amber-100"
            : "bg-rose-50 text-rose-700 ring-rose-600/15 hover:bg-rose-100",
      )}
      title="클릭하여 서류 업로드"
    >
      <span
        className={cx(
          "h-1.5 w-1.5 rounded-full",
          status === "done" ? "bg-emerald-500" : status === "expiring" ? "bg-amber-500" : "bg-rose-500",
        )}
      />
      {meta.label}
      <Icon name="upload" className="h-2.5 w-2.5 opacity-0 transition group-hover:opacity-60" />
    </button>
  );
}

function UploadModal({
  target,
  onClose,
}: {
  target: { storeId: string; docKey: DocKey } | null;
  onClose: () => void;
}) {
  const { data, uploadDoc, pushToast } = useFc();
  const [fileName, setFileName] = useState("");
  const store = data.stores.find((item) => item.id === target?.storeId);
  const meta = DOC_META.find((item) => item.key === target?.docKey);
  const current = store && target ? store.docs[target.docKey] : undefined;

  return (
    <Modal
      open={Boolean(target && store)}
      onClose={() => {
        setFileName("");
        onClose();
      }}
      title="점주 서류 업로드"
      subtitle={store && meta ? `${store.name} · ${meta.label}` : ""}
      maxWidth="max-w-lg"
      footer={
        <div className="flex items-center justify-between gap-2">
          <p className="text-[10px] text-ink-400">업로드 즉시 ‘완료’로 반영됩니다.</p>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={onClose}>
              취소
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                if (!store || !meta) return;
                uploadDoc(store.id, meta.key, fileName || undefined);
                pushToast(`${meta.label} 제출이 확인되었습니다.`, {
                  detail: `${store.shortName} · 서류 취합 매트릭스에 반영`,
                  tone: "success",
                });
                setFileName("");
                onClose();
              }}
            >
              <Icon name="check" className="h-4 w-4" />
              업로드 확정
            </Button>
          </div>
        </div>
      }
    >
      {store && meta ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-xl bg-ink-50 px-3.5 py-3">
            <div>
              <p className="text-[10px] text-ink-400">현재 상태</p>
              <p className="mt-0.5 text-[13px] font-bold text-ink-900">{current ? DOC_STATUS_META[current.status].label : "-"}</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-ink-400">갱신 주기</p>
              <p className="mt-0.5 text-[13px] font-bold text-ink-900">{meta.cycle}</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-ink-400">만료일</p>
              <p className="mt-0.5 text-[13px] font-bold text-ink-900">{fmtDate(current?.expiresAt) === "-" ? "미등록" : fmtDate(current?.expiresAt)}</p>
            </div>
          </div>

          <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-ink-200 bg-ink-50/50 px-4 py-8 text-center transition hover:border-brand-400 hover:bg-brand-50/40">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-ink-500 shadow-sm">
              <Icon name="upload" className="h-5 w-5" />
            </span>
            <span className="text-[12px] font-semibold text-ink-700">{fileName || "파일을 끌어오거나 클릭해 선택"}</span>
            <span className="text-[10px] text-ink-400">PDF · JPG · PNG, 최대 10MB (데모)</span>
            <input
              type="file"
              accept="image/*,.pdf"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) setFileName(file.name);
                event.target.value = "";
              }}
            />
          </label>

          <button
            type="button"
            onClick={() => setFileName(`${meta.label}_샘플_${data.baseDate.replaceAll("-", "")}.pdf`)}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-brand-200 bg-brand-50/60 px-3 py-2.5 text-[11px] font-semibold text-brand-700 transition hover:bg-brand-50"
          >
            <Icon name="spark" className="h-3.5 w-3.5" />
            데모용 샘플 파일 첨부
          </button>

          <div className="flex items-start gap-2 rounded-xl bg-amber-50 px-3 py-2.5 text-[10.5px] leading-relaxed text-amber-900 ring-1 ring-inset ring-amber-600/15">
            <Icon name="alert" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            만료임박 서류는 본사 검토 후 반려될 수 있습니다. 반려 시 점주 앱으로 사유가 전송됩니다(데모).
          </div>
        </div>
      ) : null}
    </Modal>
  );
}

function MaterialModal({
  material,
  onClose,
  isOwner,
}: {
  material: Material | null;
  onClose: () => void;
  isOwner: boolean;
}) {
  const { data, ownerStore, markRead, pushToast } = useFc();
  if (!material) return null;
  const read = material.readBy.includes(ownerStore.id);
  const unreadStores = data.stores.filter((store) => !material.readBy.includes(store.id));

  return (
    <Modal
      open={Boolean(material)}
      onClose={onClose}
      title={material.title}
      subtitle={`${material.kind} · ${fmtDate(material.date)} 배포 · ${material.readBy.length}/${data.stores.length}개 지점 열람`}
      maxWidth="max-w-2xl"
      footer={
        isOwner ? (
          <div className="flex items-center justify-between gap-2">
            <p className="text-[10.5px] text-ink-400">{read ? "열람 확인이 완료되었습니다." : "확인을 누르면 본사에 열람 이력이 전달됩니다."}</p>
            <Button
              variant={read ? "secondary" : "primary"}
              disabled={read}
              onClick={() => {
                markRead(material.id, ownerStore.id);
                pushToast("열람 확인이 완료되었습니다.", { detail: material.title, tone: "success" });
              }}
            >
              <Icon name="check" className="h-4 w-4" />
              {read ? "확인 완료" : "열람 확인"}
            </Button>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2">
            <p className="text-[10.5px] text-ink-400">미확인 지점 {unreadStores.length}곳</p>
            <Button
              variant="primary"
              disabled={unreadStores.length === 0}
              onClick={() =>
                pushToast(`미확인 ${unreadStores.length}개 지점에 열람 알림을 발송했습니다.`, {
                  detail: unreadStores.map((store) => store.shortName).join(", "),
                  tone: "success",
                })
              }
            >
              <Icon name="send" className="h-4 w-4" />
              미확인 지점 알림
            </Button>
          </div>
        )
      }
    >
      <div className="space-y-4">
        <div className="rounded-xl border border-ink-100 bg-ink-50/40 px-4 py-3 text-[11.5px] font-medium text-ink-600">
          {material.summary}
        </div>
        <div className="space-y-2.5">
          {material.body.map((paragraph) => (
            <p key={paragraph} className="text-[12.5px] leading-relaxed text-ink-700">
              {paragraph}
            </p>
          ))}
        </div>

        <div>
          <p className="mb-2 text-[11px] font-bold text-ink-700">지점별 열람 현황</p>
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {data.stores.map((store) => {
              const didRead = material.readBy.includes(store.id);
              return (
                <div
                  key={store.id}
                  className={cx(
                    "flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[10.5px] ring-1 ring-inset",
                    didRead ? "bg-emerald-50 text-emerald-800 ring-emerald-600/15" : "bg-white text-ink-500 ring-ink-200",
                  )}
                >
                  <Icon name={didRead ? "check" : "clock"} className="h-3 w-3 shrink-0" />
                  <span className="truncate">{store.shortName}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </Modal>
  );
}

export function DocsSection({
  tab,
  onTab,
  isOwner,
}: {
  tab: DocSubTab;
  onTab: (tab: DocSubTab) => void;
  isOwner: boolean;
}) {
  const { data, ownerStore, pushToast, uploadDoc, addMaterial, markRead } = useFc();
  const { stores, materials, baseDate } = data;
  const [uploadTarget, setUploadTarget] = useState<{ storeId: string; docKey: DocKey } | null>(null);
  const [selectedStores, setSelectedStores] = useState<string[]>([]);
  const [materialOpen, setMaterialOpen] = useState<Material | null>(null);
  const [newMaterialOpen, setNewMaterialOpen] = useState(false);
  const [form, setForm] = useState<{ kind: Material["kind"]; title: string; summary: string; body: string }>({
    kind: "공문",
    title: "",
    summary: "",
    body: "",
  });

  const issues = useMemo(
    () =>
      stores.flatMap((store) =>
        DOC_META.filter((meta) => store.docs[meta.key].status !== "done").map((meta) => ({
          store,
          meta,
          status: store.docs[meta.key].status,
        })),
      ),
    [stores],
  );
  const missingCount = issues.filter((issue) => issue.status === "missing").length;
  const expiringCount = issues.filter((issue) => issue.status === "expiring").length;
  const totalCells = stores.length * DOC_META.length;
  const doneCells = totalCells - issues.length;
  const completion = Math.round((doneCells / totalCells) * 100);
  const storesWithIssues = stores.filter((store) =>
    DOC_META.some((meta) => store.docs[meta.key].status !== "done"),
  );

  const myDocs = DOC_META.map((meta) => ({ meta, doc: ownerStore.docs[meta.key] }));
  const myDone = myDocs.filter((item) => item.doc.status === "done").length;

  function remind(storeIds: string[]) {
    if (storeIds.length === 0) {
      pushToast("독촉할 지점을 먼저 선택해 주세요.", { tone: "warn" });
      return;
    }
    const names = stores.filter((store) => storeIds.includes(store.id)).map((store) => store.shortName);
    setSelectedStores([]);
    pushToast(`${storeIds.length}개 지점에 서류 제출 독촉 알림을 발송했습니다.`, {
      detail: `${names.slice(0, 4).join(", ")}${names.length > 4 ? ` 외 ${names.length - 4}곳` : ""} · 점주 앱 알림(데모)`,
      tone: "success",
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold tracking-tight text-ink-900 sm:text-xl">
            {isOwner ? "서류 · 공문" : "자료 취합 · 본사 자료실"}
          </h2>
          <p className="mt-0.5 text-[12.5px] text-ink-500">
            {isOwner ? `${ownerStore.shortName}의 제출 서류와 본사 배포 자료를 확인합니다.` : "점주 필수 서류 취합과 본사 자료 배포·열람 현황입니다."}
          </p>
        </div>
        <Segmented
          value={tab}
          onChange={onTab}
          options={[
            { value: "matrix", label: isOwner ? "내 서류" : "점주 서류 취합", icon: "shield" },
            { value: "library", label: "매뉴얼 · 공문", icon: "doc" },
          ]}
        />
      </div>

      {tab === "matrix" ? (
        isOwner ? (
          <div className="grid gap-4 lg:grid-cols-12">
            <Card className="lg:col-span-7">
              <CardHeader
                icon="shield"
                title="필수 서류 제출 현황"
                subtitle={`${myDone}/${DOC_META.length} 완료 · 갱신 주기 1년`}
                action={<Badge tone={myDone === DOC_META.length ? "green" : "amber"}>{Math.round((myDone / DOC_META.length) * 100)}%</Badge>}
              />
              <div className="space-y-2 px-4 pb-5 sm:px-5">
                {myDocs.map(({ meta, doc }) => (
                  <div key={meta.key} className="flex items-center gap-3 rounded-xl border border-ink-100 px-3 py-3">
                    <span
                      className={cx(
                        "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
                        doc.status === "done"
                          ? "bg-emerald-50 text-emerald-600"
                          : doc.status === "expiring"
                            ? "bg-amber-50 text-amber-600"
                            : "bg-rose-50 text-rose-600",
                      )}
                    >
                      <Icon name="doc" className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[12.5px] font-bold text-ink-900">{meta.label}</p>
                      <p className="text-[10.5px] text-ink-400">
                        {doc.expiresAt ? `만료 ${fmtDate(doc.expiresAt)}` : doc.uploadedAt ? `제출 ${fmtDate(doc.uploadedAt)}` : "제출 이력 없음"}
                      </p>
                    </div>
                    <Badge tone={DOC_STATUS_META[doc.status].tone} dot>
                      {DOC_STATUS_META[doc.status].label}
                    </Badge>
                    <Button
                      size="sm"
                      variant={doc.status === "done" ? "secondary" : "primary"}
                      onClick={() => setUploadTarget({ storeId: ownerStore.id, docKey: meta.key })}
                    >
                      {doc.status === "done" ? "갱신" : "제출"}
                    </Button>
                  </div>
                ))}
                <div className="flex items-start gap-2 rounded-xl bg-ink-50 px-3 py-2.5 text-[10.5px] leading-relaxed text-ink-500">
                  <Icon name="alert" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-400" />
                  만료 30일 전부터 점주 앱으로 갱신 알림이 발송됩니다. 사진 촬영본도 제출할 수 있습니다.
                </div>
              </div>
            </Card>
            <Card className="lg:col-span-5">
              <CardHeader icon="spark" title="제출 안내" subtitle="본사 서류 담당자 기준" />
              <div className="space-y-3 px-5 pb-5 text-[11.5px] leading-relaxed text-ink-600">
                <p>
                  <b className="text-ink-800">보건증</b>은 1년마다 갱신되며, 만료일이 지나면 QSC 점검에서 감점됩니다.
                </p>
                <p>
                  <b className="text-ink-800">소방안전필증</b>은 관할 소방서 발급 후 사본을 제출해 주세요. 원본은 매장에
                  보관합니다.
                </p>
                <p>
                  <b className="text-ink-800">위생교육 수료증</b>은 매년 1회 이수 후 수료증을 업로드하면 됩니다.
                </p>
                <div className="rounded-xl bg-brand-50/70 px-3 py-2.5 text-[10.5px] text-brand-900 ring-1 ring-inset ring-brand-600/10">
                  제출 서류는 본사 가맹사업팀 검토 후 승인됩니다. 반려 시 사유와 함께 다시 제출할 수 있습니다.
                </div>
              </div>
            </Card>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: "제출 완료", value: `${doneCells}/${totalCells}`, tone: "green" as const, icon: "check" },
                { label: "만료 임박", value: `${expiringCount}건`, tone: "amber" as const, icon: "clock" },
                { label: "미제출", value: `${missingCount}건`, tone: "red" as const, icon: "alert" },
                { label: "제출률", value: `${completion}%`, tone: "brand" as const, icon: "chart" },
              ].map((item) => (
                <div key={item.label} className="rounded-xl border border-ink-200/70 bg-white px-3.5 py-3 shadow-card">
                  <div className="flex items-center gap-1.5">
                    <Icon name={item.icon} className="h-3.5 w-3.5 text-ink-400" />
                    <p className="text-[10.5px] font-medium text-ink-500">{item.label}</p>
                  </div>
                  <p className="mt-1 text-lg font-extrabold tracking-tight text-ink-900">{item.value}</p>
                </div>
              ))}
            </div>

            <Card>
              <CardHeader
                icon="shield"
                title="점주 서류 취합 매트릭스"
                subtitle="셀을 누르면 해당 서류를 업로드할 수 있습니다"
                action={
                  <div className="flex gap-2">
                    <Button size="sm" variant="secondary" disabled={selectedStores.length === 0} onClick={() => remind(selectedStores)}>
                      <Icon name="send" className="h-3 w-3" />
                      선택 {selectedStores.length > 0 ? `${selectedStores.length}곳 ` : ""}독촉
                    </Button>
                    <Button size="sm" variant="primary" onClick={() => remind(storesWithIssues.map((store) => store.id))}>
                      <Icon name="bell" className="h-3 w-3" />
                      미제출 일괄 독촉
                    </Button>
                  </div>
                }
              />

              <div className="hidden overflow-x-auto lg:block">
                <table className="w-full min-w-[880px] text-left">
                  <thead>
                    <tr className="border-y border-ink-100 bg-ink-50/60 text-[10.5px] text-ink-500">
                      <th className="w-8 px-4 py-2.5">
                        <input
                          type="checkbox"
                          aria-label="전체 선택"
                          checked={storesWithIssues.length > 0 && selectedStores.length === storesWithIssues.length}
                          onChange={(event) =>
                            setSelectedStores(event.target.checked ? storesWithIssues.map((store) => store.id) : [])
                          }
                          className="h-3.5 w-3.5 rounded border-ink-300 text-brand-600 focus:ring-brand-500"
                        />
                      </th>
                      <th className="px-3 py-2.5 font-bold">가맹점</th>
                      {DOC_META.map((meta) => (
                        <th key={meta.key} className="px-2 py-2.5 text-center font-bold">
                          {meta.label}
                          <span className="mt-0.5 block text-[9px] font-normal text-ink-400">{meta.cycle}</span>
                        </th>
                      ))}
                      <th className="px-4 py-2.5 text-right font-bold">보관율</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ink-100">
                    {stores.map((store) => {
                      const done = DOC_META.filter((meta) => store.docs[meta.key].status === "done").length;
                      const hasIssue = done < DOC_META.length;
                      return (
                        <tr key={store.id} className={cx("text-[12px] transition hover:bg-ink-50/50", hasIssue && "bg-amber-50/10")}>
                          <td className="px-4 py-2.5">
                            <input
                              type="checkbox"
                              aria-label={`${store.shortName} 선택`}
                              disabled={!hasIssue}
                              checked={selectedStores.includes(store.id)}
                              onChange={(event) =>
                                setSelectedStores((prev) =>
                                  event.target.checked ? [...prev, store.id] : prev.filter((id) => id !== store.id),
                                )
                              }
                              className="h-3.5 w-3.5 rounded border-ink-300 text-brand-600 focus:ring-brand-500"
                            />
                          </td>
                          <td className="px-3 py-2.5">
                            <p className="font-bold text-ink-900">{store.shortName}</p>
                            <p className="text-[10px] text-ink-400">{store.owner}</p>
                          </td>
                          {DOC_META.map((meta) => (
                            <td key={meta.key} className="px-2 py-2">
                              <DocChip
                                status={store.docs[meta.key].status}
                                onClick={() => setUploadTarget({ storeId: store.id, docKey: meta.key })}
                              />
                            </td>
                          ))}
                          <td className="px-4 py-2.5">
                            <div className="flex items-center justify-end gap-2">
                              <ProgressBar
                                value={(done / DOC_META.length) * 100}
                                tone={done === DOC_META.length ? "green" : done >= 3 ? "amber" : "red"}
                                className="w-16"
                              />
                              <span className="w-6 text-right text-[10px] font-semibold text-ink-500">{done}/4</span>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="divide-y divide-ink-100 lg:hidden">
                {stores.map((store) => {
                  const done = DOC_META.filter((meta) => store.docs[meta.key].status === "done").length;
                  return (
                    <div key={store.id} className="px-4 py-3.5">
                      <div className="mb-2 flex items-center justify-between">
                        <div>
                          <p className="text-[13px] font-bold text-ink-900">{store.shortName}</p>
                          <p className="text-[10px] text-ink-400">{store.owner} · {done}/4 완료</p>
                        </div>
                        <Badge tone={done === 4 ? "green" : done >= 3 ? "amber" : "red"}>{done === 4 ? "완료" : "확인 필요"}</Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {DOC_META.map((meta) => (
                          <button
                            key={meta.key}
                            type="button"
                            onClick={() => setUploadTarget({ storeId: store.id, docKey: meta.key })}
                            className="flex items-center justify-between rounded-lg border border-ink-100 px-2.5 py-2 text-left"
                          >
                            <span className="text-[10.5px] text-ink-600">{meta.short}</span>
                            <Badge tone={DOC_STATUS_META[store.docs[meta.key].status].tone} dot>
                              {DOC_STATUS_META[store.docs[meta.key].status].label}
                            </Badge>
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
                <div className="px-4 py-3">
                  <Button variant="secondary" size="sm" className="w-full" onClick={() => remind(storesWithIssues.map((store) => store.id))}>
                    <Icon name="bell" className="h-3.5 w-3.5" />
                    서류 미제출 {storesWithIssues.length}개 지점 일괄 독촉
                  </Button>
                </div>
              </div>
            </Card>
          </>
        )
      ) : (
        <>
          <Card>
            <CardHeader
              icon="doc"
              title={isOwner ? "본사 배포 자료" : "매뉴얼 · 공문 배포"}
              subtitle={isOwner ? "확인하지 않은 자료를 눌러 열람 확인을 해주세요" : `최근 배포 ${materials.length}건 · 지점별 열람 확인`}
              action={
                isOwner ? null : (
                  <Button size="sm" variant="primary" onClick={() => setNewMaterialOpen(true)}>
                    <Icon name="plus" className="h-3 w-3" />
                    새 자료 배포
                  </Button>
                )
              }
            />
            <div className="grid gap-2.5 px-4 pb-5 sm:grid-cols-2 sm:px-5">
              {materials.map((material) => {
                const rate = Math.round((material.readBy.length / stores.length) * 100);
                const myRead = material.readBy.includes(ownerStore.id);
                return (
                  <button
                    key={material.id}
                    type="button"
                    onClick={() => setMaterialOpen(material)}
                    className={cx(
                      "group flex flex-col rounded-xl border bg-white p-3.5 text-left transition hover:-translate-y-0.5 hover:shadow-card",
                      isOwner && !myRead ? "border-brand-200 ring-1 ring-brand-500/10" : "border-ink-100",
                    )}
                  >
                    <div className="flex items-start gap-2.5">
                      <span
                        className={cx(
                          "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
                          material.kind === "공문"
                            ? "bg-ink-900 text-white"
                            : material.kind === "레시피"
                              ? "bg-brand-50 text-brand-600"
                              : "bg-ink-100 text-ink-600",
                        )}
                      >
                        <Icon name={KIND_ICON[material.kind]} className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <Badge tone={KIND_TONE[material.kind]}>{material.kind}</Badge>
                          <span className="text-[10px] text-ink-400">{fmtDate(material.date)}</span>
                        </div>
                        <p className="mt-1 line-clamp-2 text-[12.5px] font-bold leading-snug text-ink-900">{material.title}</p>
                      </div>
                    </div>
                    <p className="mt-2 line-clamp-2 text-[11px] leading-relaxed text-ink-500">{material.summary}</p>
                    <div className="mt-2.5 flex items-center gap-2">
                      <ProgressBar value={rate} tone={rate === 100 ? "green" : "brand"} />
                      <span className="shrink-0 text-[10px] font-semibold text-ink-500">
                        {material.readBy.length}/{stores.length}
                      </span>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="text-[10px] text-ink-400">
                        {isOwner ? (myRead ? `확인 완료 · ${ownerStore.shortName}` : "아직 확인 전") : `열람률 ${rate}%`}
                      </span>
                      {isOwner ? (
                        myRead ? (
                          <Badge tone="green" dot>
                            확인 완료
                          </Badge>
                        ) : (
                          <Badge tone="brand" dot>
                            확인 필요
                          </Badge>
                        )
                      ) : (
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-brand-600">
                          열람 현황
                          <Icon name="chevronRight" className="h-3 w-3 transition group-hover:translate-x-0.5" />
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </Card>

          {isOwner ? (
            <Card>
              <CardHeader icon="check" title="내 열람 이력" subtitle="본사 확인용으로 기록됩니다" />
              <div className="divide-y divide-ink-100 px-5 pb-2">
                {materials.map((material) => {
                  const myRead = material.readBy.includes(ownerStore.id);
                  return (
                    <div key={material.id} className="flex items-center justify-between gap-2 py-2.5 text-[11.5px]">
                      <span className="min-w-0 truncate text-ink-700">{material.title}</span>
                      {myRead ? (
                        <Badge tone="green" dot>
                          확인
                        </Badge>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            markRead(material.id, ownerStore.id);
                            pushToast("열람 확인이 완료되었습니다.", { detail: material.title, tone: "success" });
                          }}
                          className="shrink-0 text-[10.5px] font-semibold text-brand-600 hover:underline"
                        >
                          확인하기
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </Card>
          ) : (
            <div className="grid gap-3 lg:grid-cols-2">
              <Card>
                <CardHeader icon="users" title="열람 독려가 필요한 지점" subtitle={`미확인 지점 기준`} />
                <div className="space-y-2 px-5 pb-5">
                  {materials.slice(0, 3).map((material) => {
                    const unread = stores.filter((store) => !material.readBy.includes(store.id));
                    if (unread.length === 0) return null;
                    return (
                      <div key={material.id} className="rounded-xl border border-ink-100 px-3 py-2.5">
                        <p className="truncate text-[11.5px] font-semibold text-ink-800">{material.title}</p>
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {unread.map((store) => (
                            <span key={store.id} className="rounded-md bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-700">
                              {store.shortName}
                            </span>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                  <Button
                    variant="secondary"
                    size="sm"
                    className="mt-1 w-full"
                    onClick={() => {
                      const total = materials.reduce((sum, material) => sum + (stores.length - material.readBy.length), 0);
                      pushToast(`미확인 지점 ${total}건에 열람 알림을 발송했습니다.`, {
                        detail: "지점별 공문 확인 요청(데모)",
                        tone: "success",
                      });
                    }}
                  >
                    <Icon name="bell" className="h-3.5 w-3.5" />
                    전체 미확인 알림 보내기
                  </Button>
                </div>
              </Card>
              <Card>
                <CardHeader icon="chart" title="이번 달 배포 요약" subtitle={`${fmtKorean(baseDate)} 기준`} />
                <div className="px-5 pb-5">
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { label: "배포 자료", value: `${materials.length}건` },
                      { label: "평균 열람률", value: `${Math.round((materials.reduce((sum, material) => sum + material.readBy.length, 0) / (materials.length * stores.length)) * 100)}%` },
                      { label: "완료 자료", value: `${materials.filter((material) => material.readBy.length === stores.length).length}건` },
                    ].map((item) => (
                      <div key={item.label} className="rounded-xl bg-ink-50 px-2.5 py-2.5 text-center">
                        <p className="text-[9.5px] text-ink-500">{item.label}</p>
                        <p className="mt-0.5 text-sm font-extrabold text-ink-900">{item.value}</p>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 space-y-2">
                    {DOC_META.slice(0, 2).map((meta) => {
                      const done = stores.filter((store) => store.docs[meta.key].status === "done").length;
                      return (
                        <div key={meta.key}>
                          <div className="mb-1 flex justify-between text-[10.5px] text-ink-500">
                            <span>{meta.label} 제출률</span>
                            <span className="font-semibold text-ink-700">{done}/{stores.length}</span>
                          </div>
                          <ProgressBar value={(done / stores.length) * 100} tone="ink" />
                        </div>
                      );
                    })}
                  </div>
                </div>
              </Card>
            </div>
          )}
        </>
      )}

      <UploadModal target={uploadTarget} onClose={() => setUploadTarget(null)} />
      <MaterialModal material={materialOpen} onClose={() => setMaterialOpen(null)} isOwner={isOwner} />

      <Modal
        open={newMaterialOpen}
        onClose={() => setNewMaterialOpen(false)}
        title="새 자료 배포"
        subtitle="배포 즉시 8개 지점의 자료실에 노출됩니다."
        maxWidth="max-w-xl"
        footer={
          <div className="flex items-center justify-between gap-2">
            <p className="text-[10px] text-ink-400">열람 확인 전 지점은 ‘미확인’으로 표시됩니다.</p>
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => setNewMaterialOpen(false)}>
                취소
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  if (!form.title.trim() || !form.summary.trim()) {
                    pushToast("제목과 요약을 입력해 주세요.", { tone: "warn" });
                    return;
                  }
                  addMaterial(form);
                  setNewMaterialOpen(false);
                  setForm({ kind: "공문", title: "", summary: "", body: "" });
                  pushToast("본사 자료가 배포되었습니다.", {
                    detail: `${stores.length}개 지점 자료실에 노출 · 열람 현황 추적 시작`,
                    tone: "success",
                  });
                }}
              >
                <Icon name="send" className="h-4 w-4" />
                배포하기
              </Button>
            </div>
          </div>
        }
      >
        <div className="space-y-3">
          <div>
            <span className="mb-1.5 block text-xs font-semibold text-ink-700">자료 유형</span>
            <Segmented
              value={form.kind}
              onChange={(kind) => setForm((prev) => ({ ...prev, kind }))}
              options={[
                { value: "공문", label: "공문" },
                { value: "매뉴얼", label: "매뉴얼" },
                { value: "레시피", label: "레시피" },
              ]}
            />
          </div>
          <Field label="제목" required>
            <input
              value={form.title}
              onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
              className={inputClass}
              placeholder="예) 12월 위생 점검 주간 운영 안내"
            />
          </Field>
          <Field label="한 줄 요약" required>
            <input
              value={form.summary}
              onChange={(event) => setForm((prev) => ({ ...prev, summary: event.target.value }))}
              className={inputClass}
              placeholder="점주가 목록에서 바로 확인할 핵심 내용"
            />
          </Field>
          <Field label="본문" hint="줄바꿈으로 문단 구분">
            <textarea
              rows={5}
              value={form.body}
              onChange={(event) => setForm((prev) => ({ ...prev, body: event.target.value }))}
              className={textareaClass}
              placeholder="지점에서 확인해야 할 내용을 입력하세요."
            />
          </Field>
        </div>
      </Modal>

      {materials.length === 0 ? <EmptyState title="배포된 자료가 없습니다" description="새 자료를 배포하면 지점별 열람 현황이 표시됩니다." /> : null}
      {issues.length === 0 && !isOwner ? (
        <div className="rounded-xl bg-emerald-50 px-4 py-3 text-[11.5px] font-medium text-emerald-800 ring-1 ring-inset ring-emerald-600/15">
          모든 지점의 필수 서류가 제출 완료 상태입니다.
        </div>
      ) : null}
    </div>
  );
}
