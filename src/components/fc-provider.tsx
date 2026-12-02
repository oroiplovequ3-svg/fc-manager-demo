"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  AppState,
  DocKey,
  Inspection,
  InspectionInput,
  InspectionStatus,
  Material,
  MaterialInput,
  Role,
  Store,
  StoreInput,
} from "@/lib/types";
import { addDays, buildSeed, todayISO, uid } from "@/lib/seed";

const STORAGE_KEY = "hankki-fc-demo-v1";

export type ToastTone = "success" | "info" | "warn";

export interface ToastItem {
  id: string;
  message: string;
  detail?: string;
  tone: ToastTone;
}

interface FcContextValue {
  ready: boolean;
  data: AppState;
  role: Role;
  setRole: (role: Role) => void;
  ownerStoreId: string;
  setOwnerStoreId: (id: string) => void;
  ownerStore: Store;
  toasts: ToastItem[];
  pushToast: (message: string, options?: { detail?: string; tone?: ToastTone }) => void;
  dismissToast: (id: string) => void;
  addStore: (input: StoreInput) => void;
  renewContract: (storeId: string, endDate: string) => void;
  setDisclosure: (storeId: string, value: boolean) => void;
  uploadDoc: (storeId: string, key: DocKey, fileName?: string) => void;
  addInspection: (input: InspectionInput) => void;
  setInspectionStatus: (id: string, status: InspectionStatus) => void;
  addMaterial: (input: MaterialInput) => void;
  markRead: (materialId: string, storeId: string) => void;
  resetDemo: () => void;
  storeById: (id: string) => Store | undefined;
}

const FcContext = createContext<FcContextValue | null>(null);

function isAppState(value: unknown): value is AppState {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<AppState>;
  return (
    typeof candidate.baseDate === "string" &&
    Array.isArray(candidate.stores) &&
    Array.isArray(candidate.inspections) &&
    Array.isArray(candidate.materials)
  );
}

export function FcProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppState>(() => buildSeed());
  const [ready, setReady] = useState(false);
  const [role, setRoleState] = useState<Role>("hq");
  const [ownerStoreId, setOwnerStoreIdState] = useState("chilgok");
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  useEffect(() => {
    let next: AppState | null = null;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (isAppState(parsed)) next = parsed;
      }
    } catch {
      next = null;
    }
    if (next) {
      setData(next);
      const exists = next.stores.some((store) => store.id === "chilgok");
      setOwnerStoreIdState(exists ? "chilgok" : (next.stores[0]?.id ?? "chilgok"));
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // 데모 데이터는 용량이 작아 실패할 일이 거의 없지만, 저장 실패가 화면을 막지 않게 합니다.
    }
  }, [data, ready]);

  useEffect(() => {
    const map = timers.current;
    return () => {
      Object.values(map).forEach((timer) => clearTimeout(timer));
    };
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
    const timer = timers.current[id];
    if (timer) {
      clearTimeout(timer);
      delete timers.current[id];
    }
  }, []);

  const pushToast = useCallback(
    (message: string, options?: { detail?: string; tone?: ToastTone }) => {
      const id = uid("toast");
      setToasts((prev) => [...prev.slice(-2), { id, message, detail: options?.detail, tone: options?.tone ?? "success" }]);
      timers.current[id] = setTimeout(() => {
        setToasts((prev) => prev.filter((toast) => toast.id !== id));
        delete timers.current[id];
      }, 4200);
    },
    [],
  );

  const addStore = useCallback((input: StoreInput) => {
    setData((prev) => {
      const shortName = input.name.replace(/^한끼분식\s*/, "") || input.name;
      const docs = {
        health: { status: "missing" },
        business: { status: "missing" },
        fire: { status: "missing" },
        edu: { status: "missing" },
      } as Store["docs"];
      const store: Store = {
        id: uid("store"),
        name: input.name,
        shortName,
        owner: input.owner,
        phone: input.phone,
        address: input.address,
        area: input.area || "신규 상권",
        openedAt: prev.baseDate,
        contractStart: input.contractStart,
        contractEnd: input.contractEnd,
        renewal: input.renewal,
        royaltyRate: 3.5,
        logisticsRate: 6.5,
        monthlySales: 0,
        contract: { signed: true, disclosure: input.disclosure },
        specialTerms: [],
        docs,
      };
      return { ...prev, stores: [...prev.stores, store] };
    });
  }, []);

  const renewContract = useCallback((storeId: string, endDate: string) => {
    setData((prev) => ({
      ...prev,
      stores: prev.stores.map((store) =>
        store.id === storeId
          ? { ...store, contractStart: prev.baseDate, contractEnd: endDate, renewal: true }
          : store,
      ),
    }));
  }, []);

  const setDisclosure = useCallback((storeId: string, value: boolean) => {
    setData((prev) => ({
      ...prev,
      stores: prev.stores.map((store) =>
        store.id === storeId ? { ...store, contract: { ...store.contract, disclosure: value } } : store,
      ),
    }));
  }, []);

  const uploadDoc = useCallback((storeId: string, key: DocKey, fileName?: string) => {
    setData((prev) => ({
      ...prev,
      stores: prev.stores.map((store) => {
        if (store.id !== storeId) return store;
        const cycleDays = key === "business" ? undefined : 365;
        return {
          ...store,
          docs: {
            ...store.docs,
            [key]: {
              status: "done",
              uploadedAt: prev.baseDate,
              expiresAt: cycleDays ? addDays(prev.baseDate, cycleDays) : undefined,
              fileName: fileName ?? `${key === "health" ? "보건증" : key === "business" ? "영업신고증" : key === "fire" ? "소방안전필증" : "위생교육수료증"}_${prev.baseDate.replace(/-/g, "")}.pdf`,
            },
          },
        };
      }),
    }));
  }, []);

  const addInspection = useCallback((input: InspectionInput) => {
    setData((prev) => {
      const ratings = Object.values(input.scores);
      const hasBad = ratings.some((rating) => rating === 1);
      const hasMid = ratings.some((rating) => rating === 2);
      const inspection: Inspection = {
        id: uid("ins"),
        storeId: input.storeId,
        date: prev.baseDate,
        inspector: input.inspector,
        scores: input.scores,
        memo: input.memo,
        photoName: input.photoName,
        status: hasBad ? "action" : hasMid ? "progress" : "done",
        createdAt: new Date().toISOString(),
      };
      return { ...prev, inspections: [inspection, ...prev.inspections] };
    });
  }, []);

  const setInspectionStatus = useCallback((id: string, status: InspectionStatus) => {
    setData((prev) => ({
      ...prev,
      inspections: prev.inspections.map((inspection) =>
        inspection.id === id ? { ...inspection, status } : inspection,
      ),
    }));
  }, []);

  const addMaterial = useCallback((input: MaterialInput) => {
    setData((prev) => {
      const material: Material = {
        id: uid("mat"),
        kind: input.kind,
        title: input.title,
        date: prev.baseDate,
        summary: input.summary,
        body: input.body
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean),
        readBy: [],
      };
      return { ...prev, materials: [material, ...prev.materials] };
    });
  }, []);

  const markRead = useCallback((materialId: string, storeId: string) => {
    setData((prev) => ({
      ...prev,
      materials: prev.materials.map((material) =>
        material.id === materialId && !material.readBy.includes(storeId)
          ? { ...material, readBy: [...material.readBy, storeId] }
          : material,
      ),
    }));
  }, []);

  const resetDemo = useCallback(() => {
    setData(buildSeed(todayISO()));
    setRoleState("hq");
    setOwnerStoreIdState("chilgok");
    pushToast("데모 데이터를 초기 상태로 되돌렸습니다.", { tone: "info" });
  }, [pushToast]);

  const setRole = useCallback((next: Role) => {
    setRoleState(next);
  }, []);

  const setOwnerStoreId = useCallback((id: string) => {
    setOwnerStoreIdState(id);
  }, []);

  const storeById = useCallback((id: string) => data.stores.find((store) => store.id === id), [data.stores]);

  const ownerStore = useMemo(
    () => data.stores.find((store) => store.id === ownerStoreId) ?? data.stores[0],
    [data.stores, ownerStoreId],
  );

  const value: FcContextValue = {
    ready,
    data,
    role,
    setRole,
    ownerStoreId,
    setOwnerStoreId,
    ownerStore,
    toasts,
    pushToast,
    dismissToast,
    addStore,
    renewContract,
    setDisclosure,
    uploadDoc,
    addInspection,
    setInspectionStatus,
    addMaterial,
    markRead,
    resetDemo,
    storeById,
  };

  return <FcContext.Provider value={value}>{children}</FcContext.Provider>;
}

export function useFc(): FcContextValue {
  const context = useContext(FcContext);
  if (!context) throw new Error("useFc must be used inside FcProvider");
  return context;
}
