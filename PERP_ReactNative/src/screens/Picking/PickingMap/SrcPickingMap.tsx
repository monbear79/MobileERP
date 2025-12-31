// SrcPickingMap.tsx
import { faTrash } from "@fortawesome/free-solid-svg-icons";
import { useToast } from '@/shared/contexts/toast.context';
import { ENumToastType } from '@/shared/enum/toast-type.enum';
import { ActivityIndicator } from 'react-native';
import { unstable_batchedUpdates } from "react-native";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, useWindowDimensions, BackHandler, RefreshControl, Alert } from "react-native";
import { Dropdown } from "react-native-element-dropdown";
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum";
import { CommonActions, useFocusEffect, useNavigation, useRoute } from "@react-navigation/native";
import CCustomInput from "@/shared/components/C-CustomInput/CCustomInput";
import { zustandMMKVStorage } from "@/shared/utils/storage";
import useApiFunction from "@/shared/services/hooks/useApiFunction";
import { ENUM_FUNCTION_NAME } from "@/shared/enum/function-name.enum";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faChevronRight, faChevronLeft, faChevronDown } from "@fortawesome/free-solid-svg-icons";
import Validator from "@/shared/utils/dataValidate";
import { MPicking } from "../shared/models/M-Picking.model";
import styles, { GREEN, SKY, EDGE_COLOR } from "./SrcPickingMapStyles";
import OrderInfoSection from "../shared/components/PickingOrderHeader";
import CLoading from "@/shared/components/C-Loading/C-Loading";
import GridCell from "../shared/components/GridCell";

// ========================= Constants =========================
const COLS = 4;
const GRID_PADDING = 8;
const GAP = 8;
const DD_GAP = 10;

const ORDER_CACHE_KEY = "PICKING.CURRENT_ORDER";
const ORDER_CODE_CACHE_KEY = "PICKING.CURRENT_CODE";

// ================= Types =================
type PersistedPickMap = {
  wh?: MPicking.Option | null;
  zoneSel?: MPicking.Option | null;
  floorSel?: MPicking.Option | null;
  selected?: string;
  modeAuto?: boolean;
  locationCode?: string;
  selectedByZone?: Record<string, string>;
};
type ReturnFromLocationAction = "CANCEL" | "DONE";
// ===== NAV STATE (freeclick back logic) =====

type PickingNavState = {
  beforeNav?: string; // stableId trước khi navigate
  afterDone?: string; // stableId sau khi hoàn tất → auto next
};



// ========================= Storage helpers =========================
const STATE_KEY = (code?: any) => `PM_STATE_${Number(code) || "default"}`;

const saveState = (key: string, data: PersistedPickMap) => {
  try {
    zustandMMKVStorage.setItem(key, JSON.stringify(data));
  } catch { }
};

const loadState = (key: string): PersistedPickMap | null => {
  try {
    const raw = zustandMMKVStorage.getItem(key);
    return raw ? (JSON.parse(raw.toString()) as PersistedPickMap) : null;
  } catch {
    return null;
  }
};
// ========= Simple TTL cache trên MMKV =========
const cacheGet = <T,>(key: string): T | null => {
  try {
    const raw = zustandMMKVStorage.getItem(key);
    if (!raw) return null;
    const { t, v, ttl } = JSON.parse(String(raw));
    if (ttl && Date.now() - Number(t) > Number(ttl)) return null;
    return v as T;
  } catch { return null; }
};

const cacheSet = (key: string, v: any, ttlMs = 5 * 60 * 1000) => { // mặc định 5'
  try {
    zustandMMKVStorage.setItem(key, JSON.stringify({ t: Date.now(), v, ttl: ttlMs }));
  } catch { }
};
// ========================= Pure utils =========================
const isDone2 = (s?: number | null) => Number(s ?? 0) === 2;
const isPartial3 = (s?: number | null) => Number(s ?? 0) === 3;
const isClosed23 = (s?: number | null) => {
  const v = Number(s ?? 0);
  return v === 2 || v === 3 || v === 4;
};
const zoneKeyOf = (z?: number | null) => Number.isFinite(z as any) ? String(z) : "none";
const normLoc = (s?: string | null) => (s ?? "").toString().trim().toUpperCase();

const stableId = (it: Partial<MPicking.PickStrategyDTO> | Partial<MPicking.Bin>) => {
  const code = (it as any)?.Code;
  if (typeof code === "number" && code !== 0) return `C:${code}`;
  const z = Number((it as any)?.ZoneID ?? 0);
  const l = Number((it as any)?.LocationID ?? 0);
  return `ZL:${z}-${l}`;
};
const isHiddenStatus4 = (s?: number | null) => Number(s ?? 0) === 4;

// Trả về: true = "Bằng tay", false = "Tự động", null = không xác định
const readServerStrategy = (x: any): boolean | null => {
  const v =
    x?.OrderStrategy ??
    x?.Strategy ??
    x?.Stratery ??        // ← server hiện có thể trả field này
    x?.orderStrategy ??
    x?.strategy ??
    x?.stratery;

  if (typeof v === "boolean") return v;
  if (typeof v === "number") return v === 1;
  if (typeof v === "string") return v === "1" || v.toLowerCase() === "true";
  return null;
};

const alphaNumKey = (s?: string) => {
  const t = (s ?? "").toString().trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase();
  const alpha = t.match(/^[A-Z]+/)?.[0] ?? "";
  const num = parseInt(t.match(/(\d+)/)?.[1] ?? "", 10);
  return {
    alpha,
    num: Number.isFinite(num) ? num : Number.MAX_SAFE_INTEGER,
    raw: t,
  };
};

const alphaNumCompareDTO = (a: MPicking.PickStrategyDTO, b: MPicking.PickStrategyDTO) => {
  const ka = alphaNumKey(a?.LocationCode);
  const kb = alphaNumKey(b?.LocationCode);
  if (ka.alpha !== kb.alpha) return ka.alpha.localeCompare(kb.alpha);
  if (ka.num !== kb.num) return ka.num - kb.num;
  return ka.raw.localeCompare(kb.raw);
};

const alphaNumCompare = (a: MPicking.Bin, b: MPicking.Bin) => {
  const ka = alphaNumKey(a.label);
  const kb = alphaNumKey(b.label);
  if (ka.alpha !== kb.alpha) return ka.alpha.localeCompare(kb.alpha);
  if (ka.num !== kb.num) return ka.num - kb.num;
  return ka.raw.localeCompare(kb.raw);
};

const fmtStartVN = (iso?: string | null) => {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, "0");
  const mi = String(d.getMinutes()).padStart(2, "0");
  return `${dd}/${mm}/${yyyy} ${hh}:${mi}`;
};

const loadCurrentOrderFromCache = (): any | null => {
  try {
    const raw = zustandMMKVStorage.getItem(ORDER_CACHE_KEY);
    return raw ? JSON.parse(raw.toString()) : null;
  } catch { return null; }
};

const loadOrderCodeFromCache = (): string | null => {
  try {
    const code = zustandMMKVStorage.getItem(ORDER_CODE_CACHE_KEY);
    if (typeof code === "string") {
      return code;
    }
    return null;
  } catch { return null; }
};

// ================= Component =================
const SrcPickingMap: React.FC = () => {
  // ---- nav/route ----
  const navigation = useNavigation<any>();
  const route = useRoute<any>();

  // ---- api ----
  const functionCache = zustandMMKVStorage.getItem(ENUM_FUNCTION_NAME.PICKING_FUNCTION);
  const apiFunction = useApiFunction(functionCache);
  const APIGetListPickStrategy = apiFunction.GetListPickStrategy();
  const APIGetListOrderWarehouse = apiFunction.GetAllWarehouse();
  const APIGetListOrderZone = apiFunction.GetListZone();
  const APIUpdatePickStrategy = apiFunction.UpdatePickStrategy();
  const APIGetListOrderMaster = apiFunction.GetListOrderMaster();
  const APIGetListOrderMasterRef = React.useRef(APIGetListOrderMaster);
  useEffect(() => { APIGetListOrderMasterRef.current = APIGetListOrderMaster; }, [APIGetListOrderMaster]);


  // const { showToast } = useToast(); // nếu chưa có ở file, thêm này (một lần)
  // const [clearing, setClearing] = useState(false);
  // const handleClearAccessToken = async () => {
  //   if (clearing) return;
  //   setClearing(true);
  //   try {
  //     // đọc token trước để log/debug
  //     const beforeToken = await zustandMMKVStorage.getItem("token");
  //     const beforeRefresh = await zustandMMKVStorage.getItem("refreshToken");
  //     console.log("Before delete -> token:", beforeToken?.toString() ?? "<empty>");
  //     console.log("Before delete -> refresh:", beforeRefresh?.toString() ?? "<empty>");

  //     const removeFn = (zustandMMKVStorage as any).removeItem;
  //     const setFn = (zustandMMKVStorage as any).setItem;
  //     let removed = false;
  //     if (typeof removeFn === "function") {
  //       try {
  //         const r = removeFn("token");
  //         if (r instanceof Promise) await r;
  //         removed = true;
  //         console.log("Removed token via removeItem()");
  //       } catch (err) {
  //         console.warn("removeItem('token') threw:", err);
  //       }
  //     }
  //     if (!removed && typeof setFn === "function") {
  //       const s = setFn("token", "");
  //       if (s instanceof Promise) await s;
  //       console.log("Cleared token via setItem('', '')");
  //     }

  //     const afterToken = await zustandMMKVStorage.getItem("token");
  //     const afterRefresh = await zustandMMKVStorage.getItem("refreshToken");
  //     console.log("After delete -> token:", afterToken?.toString() ?? "<empty>");
  //     console.log("After delete -> refresh:", afterRefresh?.toString() ?? "<empty>");

  //     showToast("Access token đã bị xóa. Refresh token vẫn giữ.", ENumToastType.SUCCESS);

  //     // Không redirect — để cho hệ thống refreshToken xử lý khi request tiếp theo trả 401
  //   } catch (err: any) {
  //     console.error("Clear token error:", err);
  //     showToast(`Xóa token thất bại: ${err?.message || err}`, ENumToastType.ERROR);
  //   } finally {
  //     setClearing(false);
  //   }
  // };
  // ---- order init / cache fallback ----
  const cachedOrder = loadCurrentOrderFromCache();
  const cachedOrderCode = loadOrderCodeFromCache();

  const orderIdRef = React.useRef<number | null>(null);
  if (orderIdRef.current === null) {
    const fromParam = Number(route?.params?.orderCode ?? route?.params?.Code);
    const fromCache = Number(cachedOrder?.id ?? cachedOrderCode);
    orderIdRef.current = Number.isFinite(fromParam) ? fromParam
      : (Number.isFinite(fromCache) ? fromCache : null);
  }
  const orderId = orderIdRef.current;
  // ---- persisted snapshot ----
  const persistedSnapRef = React.useRef<PersistedPickMap | null>(null);
  const [restoring, setRestoring] = useState(true);
  const [remarkWarehouse, setRemarkWarehouse] = useState<string>("");
  const modeInitializedRef = React.useRef(false);
  // = (StatusID === 3)
  // Màu cho StatusID = 4 (xám kiểu “xanh” nhạt, khác xám 2)
  const STATUS4_BG = "#e4edf9ff";
  const STATUS4_TEXT = "#616D7E";
  const manualOverrideRef = React.useRef(false);

  const handleBack = React.useCallback(() => {
    if (navigation.canGoBack()) navigation.goBack();
    else
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: ENUM_SCREEN_NAME.PICKING_SCREEN }],
        })
      );
    return true;
  }, [navigation]);

  React.useEffect(() => {
    const backAction = () => {
      handleBack();
      return true;
    };
    const sub = BackHandler.addEventListener("hardwareBackPress", backAction);
    return () => sub.remove();
  }, [handleBack]);

  const [orderMaster, setOrderMaster] = useState<MPicking.OrderBrief | null>(null);

  const orderParam = route?.params?.order ?? cachedOrder ?? null;
  const orderCodeParam =
    route?.params?.orderCode ??
    route?.params?.Code ??
    (cachedOrder?.id ?? null) ??
    cachedOrderCode ??
    null;
  const orderBrief = {
    code: orderMaster?.code ?? (route?.params?.order?.code ?? "—"),
    date: orderMaster?.date ?? (route?.params?.order?.date ?? ""),
    store: orderMaster?.store ?? (route?.params?.order?.store ?? ""),
    startAt: orderMaster?.startAt ?? (route?.params?.order?.startAt ?? ""),
    staff: orderMaster?.staff ?? (route?.params?.order?.staff ?? ""),
  };

  const masterStatusId = Number(orderMaster?.statusId ??
    route?.params?.order?.statusId ??
    cachedOrder?.statusId ?? NaN);

  const isNotStarted = masterStatusId === 1;
  const isPreparing = masterStatusId === 2;

  const isFirstTrue = orderMaster?.isFirst === true;
  const isFirstFalse = orderMaster?.isFirst === false;

  const isCaseA = isNotStarted && isFirstTrue;
  const isCaseB = isNotStarted && isFirstFalse;
  const isCaseC = !isNotStarted ;

  const allowFreeClick = isFirstFalse && isPreparing;

  const shouldCallUpdatePS = (isFirstFalse && isNotStarted) || (isCaseC);
  const canChangeMode = !isPreparing;
  const freezeOrder = isPreparing && isFirstFalse;
  const updatePSCountRef = React.useRef(0);

  const restoredRef = React.useRef(false);
  const stateKey = STATE_KEY(orderCodeParam);

  const [modeAuto, setModeAuto] = useState(true);
  const [selected, setSelected] = useState<string>("");
    const [updatingPick, setUpdatingPick] = useState(false);

  const [gridItems, setGridItems] = useState<MPicking.PickStrategyDTO[]>([]);
  const [loadingGrid, setLoadingGrid] = useState<boolean>(false);
  const [noPosCount, setNoPosCount] = useState<number>(0);

  const { width, height } = useWindowDimensions();
  const isTinyW = width < 360;
  const isShortH = height < 640;

  const [zoneAll, setZoneAll] = useState<MPicking.Zone[]>([]);
  const [zoneOptions, setZoneOptions] = useState<MPicking.Option[]>([]);
  const [zoneSel, setZoneSel] = useState<MPicking.Option | null>(null);
  const [loadingZone, setLoadingZone] = useState<boolean>(false);
  const [refreshing, setRefreshing] = useState(false);
  const [order, setOrder] = useState<MPicking.OrderBrief | null>(orderParam || null);
  
  const [noPosStatus, setNoPosStatus] = useState<number>(0);
  const noPosIsDone = isDone2(noPosStatus);
  const noPosIsPartial = isPartial3(noPosStatus);
  const { showToast } = useToast();
  const ROWS_PER_BATCH = 4;
  const [visibleRows, setVisibleRows] = useState(ROWS_PER_BATCH);
  const userChangedDropdownRef = React.useRef(false);

  const isDone = (s?: number | null) => {
    const v = Number(s ?? 0);
    return v === 2 || v === 4;
  };
  const isPartial = (s?: number | null) => Number(s ?? 0) === 3;
const forceSelectFirstRef = React.useRef<string | null>(null);

  const isClosed = (s?: number | null) => {
    const v = Number(s ?? 0);
    return v === 2 || v === 3 || v === 4;
  };

 const onChangeWH = React.useCallback((item: MPicking.Option) => {
  userChangedDropdownRef.current = true;
  setWh(item);
}, []);

const onChangeZone = React.useCallback((item: MPicking.Option) => {
  userChangedDropdownRef.current = true;
  setZoneSel(item);
  setGridItems([]);
  setSelected("");
  setNoPosCount(0);
}, []);

const onChangeFloor = React.useCallback((item: MPicking.Option) => {
  userChangedDropdownRef.current = true;
  setFloorSel(item);
  setGridItems([]);
  setSelected("");
  setNoPosCount(0);
}, []);


  const [freezePivotByZone, setFreezePivotByZone] = useState<Record<string, number | null>>({});
  const freezePivotRef = React.useRef(freezePivotByZone);
  useEffect(() => { freezePivotRef.current = freezePivotByZone; }, [freezePivotByZone]);

  const getFreezePivot = (): number | null => {
    if (!freezeOrder) return null;
    const zid = getSelectedZoneID();
    const key = zoneKeyOf(zid);
    return freezePivotRef.current?.[key] ?? null;
  };

 
  const [gridW, setGridW] = useState(0);
  const contentW = Math.max(0, gridW - GRID_PADDING * 2);
  const cellW = contentW > 0 ? (contentW - GAP * (COLS + 1)) / COLS : 0;

  const apiBins: MPicking.Bin[] = useMemo(() => {
    return gridItems.map((it, idx) => ({
      id: stableId(it),
      label: it.LocationCode ?? `Zone ${it.ZoneID}`,
      code: it.Code,
      so: it.SO,
      disabled: false,
      danger: false,
      ZoneID: it.ZoneID,
      LocationID: it.LocationID,
      OrderBy: it.OrderBy,
      LocationCode: it.LocationCode,
      StatusID: it?.StatusID,
    })) as any;
  }, [gridItems]);

  const allStatusZero = useMemo(() => {
    return apiBins.every(b => Number(b?.StatusID ?? 0) === 0);
  }, [apiBins]);

  const hasStatus23 = useMemo(() => {
    return apiBins.some(b => {
      const s = Number(b?.StatusID ?? 0);
      return s === 2 || s === 3;
    });
  }, [apiBins]);
const zoneStatusId = useMemo(() => {
  const zid = Number(zoneSel?.value);
  if (!Number.isFinite(zid)) return 0;

  const zones: any[] = Array.isArray(zoneAll) ? (zoneAll as any[]) : [];
  const z = zones.find(it => Number(it?.Code) === zid);
  return Number(z?.StatusID ?? 0);
}, [zoneSel, zoneAll]);
const zoneBlocked = zoneStatusId === 2 || zoneStatusId === 3;
const PICKING_NAV_STATE_KEY = `PICKING.NAV_STATE.${orderCodeParam}`;

// Zone chưa soạn gì
const zoneNotStarted = zoneStatusId === 0;
  const displayBins = useMemo(() => {
    if (modeAuto) return apiBins;
    return [...apiBins].sort(alphaNumCompare);
  }, [apiBins, modeAuto]);

  //     const displayBins = useMemo(() => {
  //   const visible = apiBins.filter(b => !isHiddenStatus4(b.StatusID));
  //   if (modeAuto) return visible;
  //   return [...visible].sort(alphaNumCompare);
  // }, [apiBins, modeAuto]);


  const [selectedByZone, setSelectedByZone] = useState<Record<string, string>>({});
  const selectedByZoneRef = React.useRef(selectedByZone);
  useEffect(() => { selectedByZoneRef.current = selectedByZone; }, [selectedByZone]);

  const orderedBins = useMemo(() => {
    return displayBins;
  }, [displayBins]);

  const rows = useMemo(() => {
    const src = orderedBins;
    const chunks: MPicking.Bin[][] = [];
    for (let i = 0; i < src.length; i += COLS) chunks.push(src.slice(i, i + COLS));
    return chunks;
  }, [orderedBins, COLS]);

  const [whOptions, setWhOptions] = useState<MPicking.Option[]>([]);
  const [wh, setWh] = useState<MPicking.Option | null>(null);
  const [loadingWH, setLoadingWH] = useState<boolean>(false);
  const [floorOptions, setFloorOptions] = useState<MPicking.Option[]>([]);
  const [floorSel, setFloorSel] = useState<MPicking.Option | null>(null);
  const [loadingFloor, setLoadingFloor] = useState<boolean>(false);
  const restoringRef = React.useRef(false);
  const skipAutoAdvanceOnceRef = useRef<boolean>(false);
  
  const [showDialog, setShowDialog] = useState(false);
  const [messageDialog, setMessageDialog] = useState("");
  const [isFocusLocation] = useState(false);
  const [isFocusShelfPosition] = useState(false);
  const [locationCode, setLocationCode] = useState<string>("");
  const manualOverrideSelectionRef = React.useRef(false);
  const lockSelectedRef = React.useRef<string | null>(null);
  const lastStableSelectedRef = React.useRef<string | null>(null);
  
  const [rowW, setRowW] = useState<number>(width);
  const usable = Math.max(0, rowW - DD_GAP * 2);
  const hasWH = whOptions.length > 0;
  const hasZone = zoneOptions.length > 0;
  const hasFloor = floorOptions.length > 0;

  const visibleCount = [hasWH, hasZone, hasFloor].filter(Boolean).length;

  const baseW = visibleCount > 0 ? Math.floor(usable / visibleCount) : 0;
  const overlayLoading = loadingGrid || loadingWH || loadingZone || loadingFloor || refreshing || restoring;
  const fetchPSReqId = React.useRef(0);

  const getSelectedCell = () => gridItems.find(it => stableId(it) === selected);

const sanitizeSelected = (
  grid: MPicking.PickStrategyDTO[],
  candidateId?: string | null
): string => {
  if (!modeAuto && candidateId) return candidateId; 

  const pickOrder = modeAuto ? grid : [...grid].sort(alphaNumCompareDTO);

  if (!candidateId) {
    const firstOpen = pickOrder.find(x => !isClosed23(x.StatusID));
    return firstOpen ? stableId(firstOpen) : "";
  }

  const hit = grid.find(it => stableId(it) === candidateId);
  if (!hit) {
    const firstOpen = pickOrder.find(x => !isClosed23(x.StatusID));
    return firstOpen ? stableId(firstOpen) : "";
  }

  if (isClosed23(hit.StatusID)) {
    const next = findNextItem(grid, hit);
    if (next) return stableId(next);
  }

  return stableId(hit);
};


  const findNextItem = (
    items: MPicking.PickStrategyDTO[],
    cur: MPicking.PickStrategyDTO | undefined | null
  ): MPicking.PickStrategyDTO | null => {
    if (!cur) return null;
    const sorted = [...items]
      .filter(x => x.Code !== 0)
      .sort((a, b) =>
        // Auto: theo API/OrderBy, Manual: theo alphabet của LocationCode
        modeAuto
          ? ((a?.OrderBy ?? 0) - (b?.OrderBy ?? 0))
          : alphaNumCompareDTO(a, b)
      );

    const curIdx = sorted.findIndex(x => stableId(x) === stableId(cur));

    if (curIdx < 0) return null;

    for (let i = curIdx + 1; i < sorted.length; i++) {
      const it = sorted[i];
      if (!isClosed23(it?.StatusID)) return it;
    }
    return null;
  };

  const getSelectedZoneID = (): number | null => {
    const floor = Number(floorSel?.value);
    const zone = Number(zoneSel?.value);
    if (Number.isFinite(floor)) return floor;
    if (Number.isFinite(zone)) return zone;
    return null;
  };

  const handleGetLoctionCodeInfo = (value: string) => setLocationCode(value?.trim());
  
  const goNext = () => {
    const cell = getSelectedCell();
    if (!cell) { setShowDialog(true); setMessageDialog("Vui lòng chọn vị trí trước khi tiếp tục."); return; }

    const curLocCode = (cell.LocationCode ?? "").toString().trim() || null;
    const status = Number(cell?.StatusID ?? 0);
    const nextItem = findNextItem(gridItems, cell);
    const allClosed = gridItems.length > 0 && gridItems.every(it => isClosed23(it.StatusID)); // 👈

    if (!nextItem) {
      if (!isClosed23(status)) {
        navigation.navigate(ENUM_SCREEN_NAME.PICKING_LOCATION_SCREEN, {
          Code: cell.Code ?? null, SO: cell.SO,
          LocationCode: curLocCode, ZoneID: cell.ZoneID, LocationID: cell.LocationID,
          NextLocationCode: null, NextCode: null, NextZoneID: null, NextLocationID: null,
          SelectedStrategy: cell,
        });
        return;
      }

      if (allClosed && noPosCount <= 0) {
        setShowDialog(true);
        setMessageDialog("Đã hoàn tất tất cả vị trí và không còn sản phẩm không có vị trí.");
        return;
      }

      const pickOrder = modeAuto ? gridItems : [...gridItems].sort(alphaNumCompareDTO as any);
      const firstOpen = pickOrder.find(it => !isClosed23(it.StatusID));
      if (firstOpen) {
        navigation.navigate(ENUM_SCREEN_NAME.PICKING_LOCATION_SCREEN, {
          Code: firstOpen.Code ?? null, SO: firstOpen.SO,
          LocationCode: (firstOpen.LocationCode ?? "").toString().trim() || null,
          ZoneID: firstOpen.ZoneID, LocationID: firstOpen.LocationID,
          NextLocationCode: null, NextCode: null, NextZoneID: null, NextLocationID: null,
          SelectedStrategy: firstOpen,
        });
        return;
      }

      if (noPosCount > 0) { goNoPosition(); return; }
    }

    navigation.navigate(ENUM_SCREEN_NAME.PICKING_LOCATION_SCREEN, {
      Code: cell.Code ?? null, SO: cell.SO, LocationCode: curLocCode,
      ZoneID: cell.ZoneID, LocationID: cell.LocationID,
      NextLocationCode: nextItem?.LocationCode ?? null,
      NextCode: nextItem?.Code ?? null,
      NextZoneID: nextItem?.ZoneID ?? null,
      NextLocationID: nextItem?.LocationID ?? null,
      SelectedStrategy: cell,
    });
  };
  const normalizeKey = (raw: string) =>
    (raw || "")
      .replace(/[\u200B-\u200D\u2060]/g, "") 
      .replace(/\s+/g, "")                  
      .trim()
      .toUpperCase();
const findNextItemManual = (list: any[], cur?: { LocationCode?: string }) => {
  if (!cur?.LocationCode) return null;

  const sorted = [...list]
    .filter(x => Number(x?.Code) !== 0 && x?.LocationCode)
    .sort(alphaNumCompareDTO);

  const curIdx = sorted.findIndex(
    x => normalizeKey(x.LocationCode) === normalizeKey(cur.LocationCode)
  );

  if (curIdx < 0) return null;

  return sorted[curIdx + 1] ?? null;
};

const findNextItemAuto = (list: any[], cur?: any) => {
  if (!cur?.LocationCode) return null;

  const sorted = [...list]
    .filter(x => Number(x?.Code) !== 0)
    .sort((a, b) => (a?.OrderBy ?? 0) - (b?.OrderBy ?? 0));

  const curIdx = sorted.findIndex(x => x.Code === cur.Code);
  if (curIdx < 0) return null;

  return sorted[curIdx + 1] ?? null;
};

  const navToLocationFromBin = (cell: MPicking.Bin) => {
    const curLocCode = (cell.LocationCode ?? "").toString().trim() || null;
    const curItem = gridItems.find(it =>
      it.ZoneID === cell.ZoneID &&
      (it.LocationID ?? 0) === (cell.LocationID ?? 0) &&
      (it.OrderBy ?? 0) === (cell.OrderBy ?? 0)
    );
    const nextItem = modeAuto
  ? findNextItemAuto(gridItems, curItem)
  : findNextItemManual(gridItems, curItem);

    navigation.navigate(ENUM_SCREEN_NAME.PICKING_LOCATION_SCREEN, {
      Code: cell.code ?? null,
      SO: cell.so,
      LocationCode: curLocCode,
      ZoneID: cell.ZoneID,
      LocationID: cell.LocationID,
      NextLocationCode: nextItem?.LocationCode ?? null,
      NextCode: nextItem?.Code ?? null,
      NextZoneID: nextItem?.ZoneID ?? null,
      NextLocationID: nextItem?.LocationID ?? null,
      SelectedStrategy: curItem ?? undefined,
    });
  };
const saveBeforeNav = React.useCallback(() => {
  const cur = getSelectedCell();
  if (!cur) return;

  const payload: PickingNavState = {
    beforeNav: stableId(cur),
  };

  zustandMMKVStorage.setItem(
    PICKING_NAV_STATE_KEY,
    JSON.stringify(payload)
  );
}, [selected, gridItems]);

const PICKING_LAST_CELL_KEY = `PICKING.LAST_CELL.${orderCodeParam}`;

const persistSelectedCell = (cell: MPicking.Bin) => {
  zustandMMKVStorage.setItem(
    PICKING_LAST_CELL_KEY,
    JSON.stringify({
      id: cell.id,
      Code: cell.code,
      ZoneID: cell.ZoneID,
      LocationID: cell.LocationID,
      OrderBy: cell.OrderBy,
      LocationCode: cell.LocationCode,
    })
  );
};

  const mapMasterToBrief = (it: any) => {
    const staffNames: string[] = Array.isArray(it?.ListStaff)
      ? it.ListStaff
        .map((s: any) => {
          if (typeof s === "string") return s.trim();
          if (s && typeof s === "object") {
            return (
              s.Name ??
              s.FullName ??
              s.StaffName ??
              s.DisplayName ??
              s.UserName ??
              ""
            ).toString().trim();
          }
          return "";
        })
        .filter((x: string) => x.length > 0)
      : [];

    let staff = "";
    if (staffNames.length === 1) {
      staff = staffNames[0];
    } else if (staffNames.length === 2) {
      staff = `${staffNames[0]} | ${staffNames[1]}`;
    } else if (staffNames.length >= 3) {
      const remain = staffNames.length - 1;
      staff = `${staffNames[0]} | + ${String(remain).padStart(2, "0")} nhân sự`;
    }

    return {
      id: it?.Code ?? undefined,
      code: it?.SO ?? "",
      date: it?.DeliveryDate ? new Date(it.DeliveryDate).toLocaleDateString("vi-VN") : "",
      store: Number(it?.Typedata) === 2 ? (it?.TypedataName ?? "Đơn hàng Master") : (it?.ClientName ?? ""),
      startAt: fmtStartVN(it?.StartDate),
      staff,
      statusId: Number(it?.StatusID),
      isFirst: Boolean(it?.IsFirst),
      remarkWarehouse: (it?.RemarkWarehouse ?? "")?.toString() ?? "",

    };
  };
  const handleShowRemark = React.useCallback(() => {
    const content = remarkWarehouse && remarkWarehouse.length > 0
      ? remarkWarehouse
      : "Không có ghi chú kho.";
    Alert.alert("GHI CHÚ KHO", content);
  }, [remarkWarehouse]);


const getFirstCell = () => {
  return [...gridItems]
    .filter(it => it.Code !== 0)
    .sort((a, b) => (a.OrderBy ?? 0) - (b.OrderBy ?? 0))[0] ?? null;
};

  const refreshOrderMaster = React.useCallback(async () => {
    if (!Number.isFinite(orderId as any)) return;
    try {
      const res: any = await APIGetListOrderMasterRef.current.fetchData({
        filter: `Code~eq~${orderId}`
      });
      const list = Array.isArray(res?.ObjectReturn) ? res.ObjectReturn
        : Array.isArray(res?.Data) ? res.Data : [];
      if (list.length) {
        const raw = list[0];
        const updated = mapMasterToBrief(raw);
        setOrderMaster(prev =>
          JSON.stringify(prev) === JSON.stringify(updated) ? prev : updated
        );

        setRemarkWarehouse(String(raw?.RemarkWarehouse ?? "").trim());
        zustandMMKVStorage.setItem("PICKING.CURRENT_ORDER", JSON.stringify(updated));
        zustandMMKVStorage.setItem("PICKING.CURRENT_CODE", String(updated?.id ?? orderId));
      }
    } catch (e) {
      console.log("[refreshOrderMaster] error", e);
    }
  }, [orderId]);

  useFocusEffect(
    React.useCallback(() => {
      refreshOrderMaster();
      return () => { };
    }, [refreshOrderMaster])
  );

  useEffect(() => {
    if (modeAuto) return;
    const target = normLoc(locationCode);
    if (!target) return;
    const hit = apiBins.find(b => normLoc(b?.LocationCode) === target);
    if (hit && !isClosed23(Number(hit?.StatusID ?? 0))) {
      setSelected(hit.id);
    }
  }, [modeAuto, locationCode, apiBins]);

useEffect(() => {
  if (loadingGrid) return;
  if (!modeAuto) return;

  if (skipAutoAdvanceOnceRef.current) {
    skipAutoAdvanceOnceRef.current = false;
    return;
  }

  const sel = getSelectedCell();
  if (sel && isClosed23(sel.StatusID)) {
    const next = findNextItem(gridItems, sel);
    setSelected(next ? stableId(next) : "");
  }
}, [gridItems, selected, modeAuto]);



const applyOptimisticUpdate = (dto: any) => {
  setGridItems(prev =>
    prev.map(it => {
      if (
        it.Code === dto.Code &&
        it.ZoneID === dto.ZoneID &&
        it.LocationID === dto.LocationID
      ) {
        return {
          ...it,
          OrderStrategy: dto.OrderStrategy,
          Strategy: dto.OrderStrategy,
          Stratery: dto.OrderStrategy,
        };
      }
      return it;
    })
  );
};
const fetchPickStrategyBackground = () => {
  setTimeout(() => {
    fetchPickStrategy({ keepSelected: true });
  }, 0);
};
const applyPickStrategyResponse = (list: MPicking.PickStrategyDTO[]) => {
  const grid = list
    .filter(x => x.Code !== 0)
    .sort((a, b) => (a.OrderBy ?? 0) - (b.OrderBy ?? 0));

  setGridItems(grid);

  if (!grid.length) {
    setSelected("");
    return;
  }

  const prevSelected = selected;
  const prevItem = prevSelected
    ? grid.find(it => stableId(it) === prevSelected)
    : null;

  if (lockSelectedRef.current) {
    const keep = grid.find(it => stableId(it) === lockSelectedRef.current);
    if (keep) {
      setSelected(stableId(keep));
      lockSelectedRef.current = null;
      return;
    }
    lockSelectedRef.current = null;
  }

  if (updatePSCountRef.current === 1) {
    const first = grid.find(x => !isClosed23(x.StatusID));
    setSelected(first ? stableId(first) : "");
    return;
  }

  
  if (prevItem) {
    const next = findNextItem(grid, prevItem);
    if (next) {
      setSelected(stableId(next));
      return;
    }
  }


};


const callUpdatePickStrategy = async (dto: any) => {
  try {
    setUpdatingPick(true);
    updatePSCountRef.current += 1;

    const res: any = await APIUpdatePickStrategy.fetchData(dto);

    if (res?.StatusCode === 0 && Array.isArray(res?.ObjectReturn)) {
      applyPickStrategyResponse(res.ObjectReturn);
    }
  } finally {
    setUpdatingPick(false);
  }
};



  // ===== API: Sơ đồ pick strategy =====
  const fetchPickStrategy = async (opts?: { keepSelected?: boolean }) => {
    const reqId = ++fetchPSReqId.current;
    try {
      if (!gridItems.length) setLoadingGrid(true);


      const zoneID = getSelectedZoneID();
      if (!Number.isFinite(zoneID)) { setGridItems([]); setNoPosCount(0); return; }

      const codeNum = Number(orderCodeParam);
      if (!Number.isFinite(codeNum)) {
        setGridItems([]); setNoPosCount(0); setSelected(""); return;
      }

      const payload = { Code: codeNum, ZoneID: Number(zoneID) };
      const res = await APIGetListPickStrategy.fetchData(payload);
      if (reqId !== fetchPSReqId.current) return;
      if (res?.StatusCode === 0 && Array.isArray(res.ObjectReturn)) {
        const list: MPicking.PickStrategyDTO[] = res.ObjectReturn;

        if (list.length > 0) {
          const sample = list.find(x => Number(x?.Code) !== 0) || list[0];
          const serverStrategy = readServerStrategy(sample);
          if (serverStrategy !== null) {
            const desiredAuto = !serverStrategy;
            if (!modeInitializedRef.current || !canChangeMode) {
              if (modeAuto !== desiredAuto) setModeAuto(desiredAuto);
              modeInitializedRef.current = true;
            }
          }
        }

        const noPosItems = list.filter(x => Number(x?.Code) === 0);
        const noPos = noPosItems.reduce((s, it) => s + (Number(it?.SKU ?? 0) || 0), 0);

        let noPosStat = 0;
        if (noPosItems.some(x => Number(x?.StatusID) === 3)) noPosStat = 3;
        else if (noPosItems.length > 0 && noPosItems.every(x => Number(x?.StatusID) === 2)) noPosStat = 2;

        setNoPosCount(noPos);
        setNoPosStatus(noPosStat);

        const grid = list
          .filter(x => x.Code !== 0)
          .sort((a, b) => (a?.OrderBy ?? 0) - (b?.OrderBy ?? 0));

        setGridItems(grid);
        const pickOrder = modeAuto ? grid : [...grid].sort(alphaNumCompareDTO);

        if (grid.length > 0) {
       if (forceSelectFirstRef.current) {
    const keepId = forceSelectFirstRef.current; // string
    forceSelectFirstRef.current = null;
    setSelected(keepId);
    return;
}

          const prevSelected = selected;
          let prevItem = prevSelected ? grid.find(it => stableId(it) === prevSelected) : null;

          if (opts?.keepSelected && prevItem) {
            const prevIsClosed = isClosed23(prevItem?.StatusID);
            if (!prevIsClosed) { setSelected(stableId(prevItem)); return; }
          }

          if (prevItem && isClosed23(prevItem?.StatusID)) {
            const next = findNextItem(grid, prevItem);
            if (next) { setSelected(stableId(next)); return; }
          }

          const zid = getSelectedZoneID();
          const savedId = selectedByZoneRef.current?.[zoneKeyOf(zid)];
          if (savedId) { const outId = sanitizeSelected(grid, savedId); setSelected(outId); return; }

   

        } else {
          setSelected("");
        }

      } else {
        setGridItems([]); setNoPosCount(0); setSelected("");
      }
    } catch {
      setGridItems([]); setNoPosCount(0); setSelected("");
    } finally {
      if (reqId === fetchPSReqId.current) {
        setLoadingGrid(false);
      }
    }
  };
  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    try {
      await fetchPickStrategy({ keepSelected: false });
      await refreshOrderMaster();
    } finally {
      setRefreshing(false);
    }
  }, [fetchPickStrategy, refreshOrderMaster]);


  const goToOrder = (target: "not_picked" | "partial" | "done") => {
    const codeNum = Number(orderCodeParam);
    if (!Number.isFinite(codeNum)) return;

    const initialSection =
      target === "done" ? "done" :
        target === "partial" ? "partial" :
          "notPicked";

    navigation.navigate(ENUM_SCREEN_NAME.PICKING_ORDER_SCREEN, {
      SO: codeNum,
      order: orderParam,
      initialSection,
    });
  };


  const goNoPosition = () => {
    const soNum = Number(orderCodeParam);
    if (!Number.isFinite(soNum) || noPosCount <= 0) return;

    const zoneId = getSelectedZoneID();

    navigation.navigate(ENUM_SCREEN_NAME.PICKING_LOCATION_SCREEN, {
      Code: null,
      SO: soNum,
      LocationCode: null,
      ZoneID: zoneId,
      LocationID: null,
      NextLocationCode: null,
      NextCode: null,
      NextZoneID: null,
      NextLocationID: null,
      SelectedStrategy: {
        Code: 0,
        SO: soNum,
        ZoneID: zoneId ?? undefined,
        LocationID: null,
        OrderBy: 0,
        LocationCode: null,
        StatusID: noPosStatus,

      },
      NoPosition: true,
    });
  };

  const makePickDtoFromBin = (bin: MPicking.Bin, opts?: { strategy?: boolean }) => {
    const it = findItemByBin(bin) ?? ({} as any);
    it.Code = bin?.code ?? it?.Code ?? null;
    it.SO = bin?.so ?? it?.SO ?? Number(orderCodeParam) ?? null;
    it.ZoneID = bin?.ZoneID ?? it?.ZoneID ?? null;
    it.LocationID = bin?.LocationID ?? it?.LocationID ?? null;
    it.OrderBy = bin?.OrderBy ?? it?.OrderBy ?? 0;
    it.LocationCode = bin?.LocationCode ?? it?.LocationCode ?? null;

    return buildPickDtoFromItem(it, { strategy: opts?.strategy });
  };


  const applyOrderStrategy = async (strategy: boolean) => {
    const base = getSelectedCell() ?? gridItems[0];
    if (!base) return;
    const dto = buildPickDtoFromItem(base, { strategy });
    await callUpdatePickStrategy(dto);
  };

  const findItemByBin = (bin: MPicking.Bin) =>
    gridItems.find(it =>
      it.ZoneID === bin.ZoneID &&
      (it.LocationID ?? 0) === (bin.LocationID ?? 0) &&
      (it.OrderBy ?? 0) === (bin.OrderBy ?? 0)
    );
  const staffId = (() => {
    const v = Number(zustandMMKVStorage.getItem("STAFF_ID"));
    return Number.isFinite(v) ? v : null;
  })();
  const staffName = ((): string | null => {
    const n = zustandMMKVStorage.getItem("STAFF_NAME");
    if (typeof n === "string" && n.trim()) return n.trim();
    const s = (orderParam?.staff ?? "").toString().trim();
    return s || null;
  })();
  const buildFilterPayload = (filter: string) => {
    const soNum = Number(orderCodeParam);
    return {
      Filter: { filter },
      ...(Number.isFinite(soNum) ? { SO: soNum } : {}),
    };
  };

  const buildPickDtoFromItem = (
    it: Partial<MPicking.PickStrategyDTO> & { Code?: number | null; SO?: number | null },
    opts?: { strategy?: boolean }
  ) => {
    const statusId = Number(it?.StatusID ?? 0);
    return {
      Code: it?.Code ?? null,
      SO: it?.SO ?? Number(orderCodeParam) ?? null,
      ZoneID: it?.ZoneID ?? null,
      LocationID: it?.LocationID ?? null,
      StaffID: staffId,
      CreatedBy: (it as any)?.CreatedBy ?? staffName,
      CreatedTime: (it as any)?.CreatedTime ?? new Date().toISOString(),
      LastModifiedBy: (it as any)?.LastModifiedBy ?? null,
      LastModifiedTime: (it as any)?.LastModifiedTime ?? null,
      OrderBy: 1,
      StatusID: statusId,
      StatusName: (it as any)?.StatusName ?? (statusId === 0 ? "Chưa soạn" : undefined),
      ZoneCode: (it as any)?.ZoneCode ?? null,
      ZoneName: (it as any)?.ZoneName ?? null,
      SKU: (it as any)?.SKU ?? null,
      LocationCode: (it as any)?.LocationCode ?? null,
      OrderStrategy: typeof opts?.strategy === "boolean" ? opts.strategy : false,
      Strategy: typeof opts?.strategy === "boolean" ? opts.strategy : false,
      Stratery: typeof opts?.strategy === "boolean" ? opts.strategy : false,
    };
  };
const forceUpdatePickStrategy = useMemo(() => {
  const zid = Number(zoneSel?.value);
  if (!Number.isFinite(zid)) return false;

  const z = zoneAll.find(it => Number(it?.Code) === zid);
  if (!z) return false;

  return Number(z.StatusID) === 0 && Boolean(z.IsFirst);
}, [zoneSel, zoneAll]);

  useEffect(() => {
    const parentId = Number(zoneSel?.value);
    const whCode = Number(wh?.value);
    if (!Number.isFinite(parentId) || !Number.isFinite(whCode)) {
      setFloorOptions([]); setFloorSel(null);
      return;
    }

    (async () => {
      try {
        setLoadingFloor(true);
        const cacheKey = `CACHE.FLOORS.${whCode}.${parentId}`;
        const cached = cacheGet<MPicking.Option[]>(cacheKey);
        if (cached?.length) {
          setFloorOptions(cached);
          setFloorSel(prev => {
            const snap = persistedSnapRef.current?.floorSel;
            if (restoring && snap && cached.some(o => o.value === snap.value)) return snap;
            if (prev && cached.some(o => o.value === prev.value)) return prev;
            return cached[0] ?? null;
          });
        }
        const filter = `COWarehouse~eq~${whCode}~and~ParentID~eq~${parentId}~and~TypeData~eq~1`;
        const res: any = await APIGetListOrderZone.fetchData(buildFilterPayload(filter));

        let arr: any[] = [];
        if (Array.isArray(res)) arr = res;
        else if (Array.isArray(res?.ObjectReturn?.Data)) arr = res.ObjectReturn.Data;
        else if (Array.isArray(res?.Data)) arr = res.Data;
        else if (Array.isArray(res?.data)) arr = res.data;

        arr = (arr || []).filter(it => Number(it?.ParentID) === Number(parentId));

        const opts: MPicking.Option[] = arr
          .sort((a, b) => (a?.OrderBy ?? 0) - (b?.OrderBy ?? 0))
          .map((it: any, idx: number) => {
            const name = (it?.ZoneName ?? it?.ZoneCode ?? `Tầng ${idx + 1}`).toString().trim();
            return it?.Code != null ? { label: name, value: String(it.Code) } : null;
          })
          .filter(Boolean) as MPicking.Option[];

        setFloorOptions(prev => {
          const same = JSON.stringify(prev) === JSON.stringify(opts);
          if (!same) cacheSet(cacheKey, opts);
          return same ? prev : opts;
        });

        setFloorSel(prev => {
          const snap = persistedSnapRef.current?.floorSel;
          if (restoring && snap && opts.some(o => o.value === snap.value)) return snap;
          if (prev && opts.some(o => o.value === prev.value)) return prev;
          return opts[0] ?? null;
        });
      } finally {
        setLoadingFloor(false);
      }
    })();
  }, [zoneSel, wh, restoring]);


useEffect(() => {
  (async () => {
    try {
      setLoadingWH(true);

      const whRes: any = await APIGetListOrderWarehouse.fetchData(
        buildFilterPayload("")
      );

      const whOpts = (whRes?.ObjectReturn ?? [])
        .filter(w => w.Code !== -1)
        .map(w => ({
          label: w.WHName,
          value: String(w.Code),
        }));

      setWhOptions(whOpts);

      // ✅ CHỈ SET WH
      const picked =
        (restoring && persistedSnapRef.current?.wh &&
          whOpts.some(o => o.value === persistedSnapRef.current!.wh!.value))
          ? persistedSnapRef.current!.wh
          : whOpts[0] ?? null;

      setWh(picked);

    } finally {
      setLoadingWH(false);
    }
  })();
}, []);

useEffect(() => {
  if (!wh?.value) return;

  (async () => {
    try {
      setLoadingZone(true);

      const whCode = Number(wh.value);
      const filter =
        `COWarehouse~eq~${whCode}~and~ParentID~eq~null~and~TypeData~eq~1`;

      const res: any = await APIGetListOrderZone.fetchData(
        buildFilterPayload(filter)
      );

      const raw = res?.ObjectReturn?.Data ?? res?.Data ?? [];

      setZoneAll(raw);

      const opts = raw.map(z => ({
        label: z.ZoneName ?? z.ZoneCode,
        value: String(z.Code),
        IsFirst: Boolean(z.IsFirst),
        StatusID: Number(z.StatusID ?? 0),
      }));

      setZoneOptions(opts);

      setZoneSel(prev =>
        prev && opts.some(o => o.value === prev.value)
          ? prev
          : opts[0] ?? null
      );
    } finally {
      setLoadingZone(false);
    }
  })();
}, [wh?.value]);



//   useEffect(() => {
//     const whCode = Number(wh?.value);
//     if (!Number.isFinite(whCode)) {
//       setZoneOptions([]); setZoneSel(null);
//       return;
//     }

//     (async () => {
//       try {
//         setLoadingZone(true);
//         const cacheKey = `CACHE.ZONES_PARENT.WH.${whCode}`;
//         const cachedZones = cacheGet<MPicking.Zone[]>(cacheKey);
//         if (cachedZones?.length) {
//           setZoneAll(cachedZones);
//           const opts = cachedZones
//          .map((z: any) => {
//   const name = (z?.ZoneName ?? z?.ZoneCode ?? "").toString().trim();
//   return name && z?.Code != null
//     ? {
//         label: name,
//         value: String(z.Code),
//         IsFirst: Boolean(z?.IsFirst),        
//         StatusID: Number(z?.StatusID ?? 0),  
//       }
//     : null;
// })

//             .filter(Boolean) as MPicking.Option[];
//           setZoneOptions(opts);
//           setZoneSel(prev => {
//             const snap = persistedSnapRef.current?.zoneSel;
//             if (restoring && snap && opts.some(o => o.value === snap.value)) return snap;
//             if (prev && opts.some(o => o.value === prev.value)) return prev;
//             return opts[0] ?? null;
//           });
//         }

//         const filter = `COWarehouse~eq~${whCode}~and~ParentID~eq~null~and~TypeData~eq~1`;
//         const zoneRes: any = await APIGetListOrderZone.fetchData(buildFilterPayload(filter));

//         let raw: MPicking.Zone[] = [];
//         if (Array.isArray(zoneRes)) raw = zoneRes;
//         else if (Array.isArray(zoneRes?.ObjectReturn?.Data)) raw = zoneRes.ObjectReturn.Data;
//         else if (Array.isArray(zoneRes?.Data)) raw = zoneRes.Data;
//         else if (Array.isArray(zoneRes?.data)) raw = zoneRes.data;

//         setZoneAll(raw || []);
//         cacheSet(cacheKey, raw || []);

//         const opts: MPicking.Option[] = (raw || [])
//           .map((z: any) => {
//             const name = (z?.ZoneName ?? z?.ZoneCode ?? "").toString().trim();
//             return name && z?.Code != null ? {
//         label: name,
//         value: String(z.Code),
//         IsFirst: Boolean(z?.IsFirst),        
//         StatusID: Number(z?.StatusID ?? 0), 
//       } : null;
//           })
//           .filter(Boolean) as MPicking.Option[];

//         setZoneOptions(opts);
//         setZoneSel(prev => {
//           const snap = persistedSnapRef.current?.zoneSel;
//           if (restoring && snap && opts.some(o => o.value === snap.value)) return snap;
//           if (prev && opts.some(o => o.value === prev.value)) return prev;
//           return opts[0] ?? null;
//         });
//       } finally {
//         setLoadingZone(false);
//       }
//     })();
//   }, [wh, restoring]);


const zoneIsFirst = useMemo(() => {
  const zid = Number(zoneSel?.value);
  if (!Number.isFinite(zid)) return false;

  const z = zoneAll.find(it => Number(it?.Code) === zid);
  return Boolean(z?.IsFirst);
}, [zoneSel, zoneAll]);
const shouldUpdatePickOnClick =
  zoneIsFirst &&
  zoneNotStarted &&
  allStatusZero &&
  isFirstTrue &&
  !zoneBlocked;

  useFocusEffect(
    React.useCallback(() => {
      const persisted = loadState(stateKey);
      if (persisted && !restoredRef.current) {
        if (persisted.wh) setWh(persisted.wh);
        if (persisted.zoneSel) setZoneSel(persisted.zoneSel);
        if (persisted.floorSel) setFloorSel(persisted.floorSel);
        if (persisted.selected) setSelected(persisted.selected);
        if (typeof persisted.modeAuto === "boolean") setModeAuto(persisted.modeAuto);
        if (typeof persisted.locationCode === "string") setLocationCode(persisted.locationCode);
        if (persisted.selectedByZone) setSelectedByZone(persisted.selectedByZone); // 👈 NEW

        restoredRef.current = true;
      }
      return () => { };
    }, [stateKey])
  );

  const readyToFetch = !!((floorSel || zoneSel) && wh);
  const fetchPickStrategyDebounced = React.useRef<NodeJS.Timeout | null>(null);
  
  useEffect(() => {
    if (!readyToFetch || restoring) return;

    if (fetchPickStrategyDebounced.current)
      clearTimeout(fetchPickStrategyDebounced.current);

    fetchPickStrategyDebounced.current = setTimeout(() => {
      fetchPickStrategy({ keepSelected: true });
    }, 80);
  }, [readyToFetch, restoring, orderCodeParam, zoneSel, floorSel]);
useEffect(() => {
  if (!readyToFetch) return;

  if (restoringRef.current) return;

  if (!userChangedDropdownRef.current) return;

  userChangedDropdownRef.current = false;

  fetchPickStrategy({ keepSelected: false });
}, [readyToFetch, orderCodeParam, zoneSel, floorSel]);

useEffect(() => {
  setGridItems([]);
  setSelected("");
  setNoPosCount(0);
  setVisibleRows(ROWS_PER_BATCH); 
}, [wh, zoneSel, floorSel]);


  useEffect(() => {
    if (restoring) return;
    const selItem = getSelectedCell();
    const selToSave =
      selItem && !isClosed23(selItem.StatusID) ? selected : "";
    saveState(stateKey, {
      wh, zoneSel, floorSel,
      selected: selToSave,
      modeAuto, locationCode,
      selectedByZone
    });
  }, [restoring, stateKey, wh, zoneSel, floorSel, selected, modeAuto, locationCode, selectedByZone, gridItems]);

  useEffect(() => {
    try {
      if (orderParam) {
        zustandMMKVStorage.setItem(ORDER_CACHE_KEY, JSON.stringify(orderParam));
      }
      if (orderCodeParam != null) {
        zustandMMKVStorage.setItem(ORDER_CODE_CACHE_KEY, String(orderCodeParam));
      }
    } catch { }
  }, [orderParam, orderCodeParam]);

  useFocusEffect(
    React.useCallback(() => {
      restoringRef.current = true;
      persistedSnapRef.current = loadState(stateKey);
      setRestoring(true);
      return () => { };
    }, [stateKey])
  );

  useEffect(() => {
    if (!restoring) return;
    const readyWH = whOptions.length > 0;
    const readyZone = zoneOptions.length > 0;
    const readyFloor = floorOptions.length > 0 || !hasFloor;

    if (!(readyWH && readyZone && readyFloor)) return;

    const snap = persistedSnapRef.current;
    if (snap?.selectedByZone) {
      const zid = getSelectedZoneID();
      const saved = snap.selectedByZone[zoneKeyOf(zid)];
      if (saved) setSelected(saved);
    } else if (snap?.selected) {
      setSelected(snap.selected);
    }
    if (typeof snap?.modeAuto === "boolean" && canChangeMode) {
      setModeAuto(!!snap.modeAuto);
    }
    if (typeof snap?.locationCode === "string") setLocationCode(snap.locationCode || "");
    setRestoring(false);
     restoringRef.current = false;
  }, [restoring, whOptions.length, zoneOptions.length, floorOptions.length, hasFloor]);


  useEffect(() => {
    const so =
      (orderMaster?.code ?? route?.params?.order?.code ?? cachedOrder?.code ?? "")
        ?.toString()
        .trim();

    if (!so) return;

    return () => {
      const key = `PICKING.SESSION_BIN.${so}`;
      try { (zustandMMKVStorage as any).removeItem?.(key); } catch { /* ignore */ }
      zustandMMKVStorage.setItem(key, "");
    };
  }, [orderMaster?.code, route?.params?.order?.code, cachedOrder?.code]);

useEffect(() => {
  if (loadingGrid) return;
  if (!selected) return;

  const zid = getSelectedZoneID();
  if (!Number.isFinite(zid)) return;

  const item = gridItems.find(it => stableId(it) === selected);
  if (!item || isClosed23(item.StatusID)) return;

  const key = zoneKeyOf(zid);

  setSelectedByZone(prev => {
    if (prev[key] === selected) return prev; 
    return { ...prev, [key]: selected };
  });
}, [selected, zoneSel, floorSel, loadingGrid]);


useEffect(() => {
  if (!freezeOrder) {
    const zid = getSelectedZoneID();
    const key = zoneKeyOf(zid);

    setFreezePivotByZone(prev => {
      if (prev[key] == null) return prev; 
      const next = { ...prev };
      next[key] = null;
      return next;
    });
  }
}, [zoneSel, floorSel, freezeOrder]);


useFocusEffect(
  React.useCallback(() => {
    if (!gridItems.length) return;

    const raw = zustandMMKVStorage.getItem(
      `PICKING.NAV_STATE.${orderCodeParam}`
    );
    if (!raw) return;

    try {
      const navState = JSON.parse(raw.toString());

      const targetId = navState.afterDone || navState.beforeNav;
      if (!targetId) return;

 const hit = gridItems.find(it => stableId(it) === targetId);

if (hit) {
  const id = stableId(hit);
  setSelected(id);

  skipAutoAdvanceOnceRef.current = true;
  lockSelectedRef.current = id; 
}
      zustandMMKVStorage.removeItem(
        `PICKING.NAV_STATE.${orderCodeParam}`
      );
    } catch {}
  }, [gridItems, orderCodeParam])
);




const handleCellPress = React.useCallback(
  (b: MPicking.Bin, rawStatus: number) => {
    lockSelectedRef.current = b.id;
if (rawStatus === 2 || rawStatus === 3) {
  saveBeforeNav();         
  navToLocationFromBin(b); 
  return;
}


  if (rawStatus === 4) return;
if (!modeAuto) {
  setSelected(b.id);
  lastStableSelectedRef.current = b.id;

  persistSelectedCell(b);

  const zid = getSelectedZoneID();
  const key = zoneKeyOf(zid);
  setSelectedByZone(prev =>
    prev[key] === b.id ? prev : { ...prev, [key]: b.id }
  );

  return; 
}


    // rawStatus === 0
    setSelected(b.id);
    lastStableSelectedRef.current = b.id;


    const zid = getSelectedZoneID();
    const key = zoneKeyOf(zid);
    setSelectedByZone(prev =>
      prev[key] === b.id ? prev : { ...prev, [key]: b.id }
    );

    if (zoneIsFirst && zoneStatusId === 0) {
    forceSelectFirstRef.current = b.id;

    requestAnimationFrame(() => {
      const dto = makePickDtoFromBin(b, { strategy: !modeAuto });
      callUpdatePickStrategy(dto); 
    });
  }  },
  [
    modeAuto,
    zoneIsFirst,
    zoneStatusId,
    selected,
    gridItems,
    // chỉ thêm dependency thật sự cần
  ]
);

  const footerIsAbsolute = !(isTinyW || isShortH);
  return (
    <View style={[styles.wrap, footerIsAbsolute ? { paddingBottom: 60 } : { paddingBottom: 10 }]}>
      <CLoading
  loading={
    updatingPick ||
    loadingWH ||
    loadingZone ||
    loadingFloor ||
    refreshing ||
    restoring
  }
/>

      <ScrollView contentContainerStyle={{ paddingBottom: footerIsAbsolute ? 0 : 12 }} keyboardShouldPersistTaps="handled" refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
       onScroll={({ nativeEvent }) => {
    const { layoutMeasurement, contentOffset, contentSize } = nativeEvent;
    const nearBottom =
      layoutMeasurement.height + contentOffset.y >= contentSize.height - 80;

    if (nearBottom) {
      setVisibleRows(v =>
        Math.min(v + ROWS_PER_BATCH, rows.length)
      );
    }
  }}
  scrollEventThrottle={16}>
        <OrderInfoSection
          orderBrief={orderBrief}
          isTinyW={isTinyW}
          goToOrder={goToOrder}
          onPressRemark={handleShowRemark}
        />
        {/* 2. Sơ đồ quầy kệ */}
        <View style={[styles.section, isTinyW && styles.sectionTiny]}>
          <View style={styles.sectionHeaderBar}>
            {/* <TouchableOpacity
    onPress={handleClearAccessToken}
    disabled={clearing}
    style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 4 }}
    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
  >
    <FontAwesomeIcon icon={faTrash} color={clearing ? '#c9c9c9' : '#c62828'} />
    <Text style={{ marginLeft: 6, color: clearing ? '#c9c9c9' : '#c62828', fontSize: 12 }}>
      {clearing ? 'Đang xóa...' : 'Xóa token'}
    </Text>
    {clearing ? <ActivityIndicator style={{ marginLeft: 8 }} size="small" /> : null}
  </TouchableOpacity> */}

            <Text style={[styles.sectionTitle, isTinyW && styles.sectionTitleTiny]}>2. SƠ ĐỒ QUẦY KỆ</Text>
            <View style={styles.modeSwitchRow}>
             <Radio
  checked={modeAuto}
  onPress={async () => {
    if (!canChangeMode) return;
    if (modeAuto) return;

    setModeAuto(true);

    const firstCell = getFirstCell();
    if (!firstCell) return;

    forceSelectFirstRef.current = stableId(firstCell);
    setSelected(stableId(firstCell));

    requestAnimationFrame(() => {
      const dto = buildPickDtoFromItem(firstCell, { strategy: false });
      callUpdatePickStrategy(dto);
    });
  }}
  label="Tự động"
  disabled={!canChangeMode}
/>


             <Radio
  checked={!modeAuto}
  onPress={async () => {
    if (!canChangeMode) return;

    if (hasStatus23) {
      setShowDialog(true);
      setMessageDialog(
        "Không thể chuyển sang Bằng tay vì có vị trí đã HOÀN TẤT (2) hoặc PICK CHƯA ĐỦ (3)."
      );
      return;
    }

    if (modeAuto) {
      manualOverrideRef.current = true;   
      setModeAuto(false);
      setSelected(""); 
      const firstCell = getFirstCell();
      if (!firstCell) return;

      if (firstCell.LocationCode) {
        setLocationCode(firstCell.LocationCode);
      }

      const dto = buildPickDtoFromItem(firstCell, { strategy: true });
      await callUpdatePickStrategy(dto);
    }
  }}
  label="Bằng tay"
  disabled={!canChangeMode}
/>



            </View>

          </View>
          {/* Dropdowns */}
          <View style={styles.dropDown}>
            <View style={styles.dropDownRow} onLayout={(e) => setRowW(e.nativeEvent.layout.width)}>
              {hasWH && (
                <LabeledDropdown
                  label="Kho hàng"
                  data={whOptions}
                  value={wh?.value ?? ""}
                  onChange={onChangeWH}
                  wPx={baseW}
                />
              )}
              {hasZone && (
                <LabeledDropdown
                  label="Khu vực (zone)"
                  data={zoneOptions}
                  value={zoneSel?.value ?? ""}
                  onChange={onChangeZone}
                  wPx={baseW}
                />
              )}
              {hasFloor && (
                <LabeledDropdown
                  label="Tầng/Lầu"
                  data={floorOptions}
                  value={floorSel?.value ?? ""}
                  onChange={onChangeFloor}
                  wPx={baseW}
                />
              )}
            </View>
            <View>
            </View>
          </View>
          {/* Grid bins */}
          <View
            style={[styles.gridWrap, { paddingHorizontal: GRID_PADDING, flexDirection: "row", flexWrap: "wrap" }]}
            onLayout={(e) => setGridW(e.nativeEvent.layout.width)}
          >
 

            {
              loadingGrid ? (
    <GridSkeleton cols={COLS} />
  ) : (
            rows.slice(0, visibleRows).map((row, rIdx) => {
              const targetIdx = Math.min(COLS, row.length) - 1;
              const targetCell = row[targetIdx];
              const visibleRow = rIdx % 2 === 0 ? row : [...row].reverse();

              return visibleRow.map((b, cIdx) => {

                const isSelected = b.id === selected;
                // const rawStatus = b?.StatusID;
                const rawStatus = Number(b?.StatusID ?? 0);
                const isStatus234 = rawStatus === 2 || rawStatus === 3 || rawStatus === 4;
                const disabledByCaseA = isCaseA && rawStatus === 0 && !allStatusZero;

const disabledByDefault = !allowFreeClick && (
  (!zoneNotStarted && isFirstTrue && !isNotStarted) ||
  (rawStatus === 0 && !allStatusZero)
);

                const ob = Number(b?.OrderBy ?? 0);
                const pivot = getFreezePivot();
                const disabledByFreeze = freezeOrder && pivot != null && ob < pivot;


                const cellDisabled = !modeAuto
  ? false                                  
  : zoneBlocked
    ? (isCaseA && rawStatus === 0)
    : ((isNotStarted && isFirstFalse)
        ? false
        : (disabledByCaseA
            ? true
            : (disabledByDefault && !isStatus234)) || disabledByFreeze);


                const cellActiveOpacity = cellDisabled ? 1 : 0.8;

                const hasStatus = rawStatus !== null && rawStatus !== undefined;
                const status = hasStatus ? Number(rawStatus) : NaN;
                const closedBg = status === 2;
                const isPartial = status === 3;
                const isStatus4 = status === 4;

                const isEdge = cIdx === 0 || cIdx === visibleRow.length - 1;
                const boxStyle = isSelected
                  ? styles.cellSelected
                  : closedBg
                    ? styles.cellDisabled
                    : styles.cellNormal;

                const labelStyle = [
                  isSelected
                    ? styles.cellTextSelected
                    : isPartial
                      ? { color: "#FD7676", fontWeight: "700" }
                      : closedBg
                        ? styles.cellTextDisabled
                        : isStatus4
                          ? { color: STATUS4_TEXT }
                          : styles.cellText,
                  { fontSize: isTinyW ? 11 : 13 },

                  isEdge && !isSelected && !isPartial && !closedBg && !isStatus4 && { color: EDGE_COLOR },
                ].filter(Boolean);
                const isTarget = targetCell && b.id === targetCell.id;
                const isEvenRow = rIdx % 2 === 0;
                const icon = isTarget ? faChevronDown : isEvenRow ? faChevronRight : faChevronLeft;
                const isAbsoluteLastRow = rIdx === rows.length - 1;
                const isAbsoluteLastCellInRow = cIdx === visibleRow.length - 1;
                const isAbsoluteLast = isAbsoluteLastRow && isAbsoluteLastCellInRow;

                const shouldForceNav = allowFreeClick || isStatus234 || (modeAuto && isTarget) || isAbsoluteLast;

             const cellDisabledByZone =
  modeAuto &&
  zoneIsFirst &&
  zoneStatusId !== 0 &&
  rawStatus === 0;



                let iconColor = "#1d7a44";
                if (closedBg) iconColor = "#9aa9b1";
                else if (isSelected) iconColor = "#fff";
                else if (isTarget) iconColor = SKY;
                if (isEdge) iconColor = EDGE_COLOR;

                return (
               <GridCell
  key={b.id}
  id={b.id}
  label={b.label}
  disabled={modeAuto && cellDisabledByZone}
  style={[
    styles.cellBase,
    boxStyle,
    isStatus4 && { backgroundColor: STATUS4_BG },
    {
      width: cellW,
      height: Math.max(56, cellW * 0.9),
      marginLeft: GAP,
      marginBottom: GAP,
    },
    isEdge && { borderWidth: 1, borderColor: EDGE_COLOR },
  ]}
  labelStyle={labelStyle}
  showIcon={modeAuto}
  iconType={
    isTarget
      ? "down"
      : rIdx % 2 === 0
      ? "right"
      : "left"
  }
  iconColor={iconColor}
  onPress={() => handleCellPress(b, rawStatus)}
/>

                );
              });
              })
  )}

            <View style={{ width: "100%" }}>
              <TouchableOpacity

                activeOpacity={noPosCount > 0 ? 0.8 : 1}
                onPress={goNoPosition}
                disabled={noPosCount <= 0}
                style={[
                  styles.noPosBox,
                  noPosIsDone && styles.cellDisabled,
                  { marginLeft: GAP, marginRight: GAP },
                ]}>
                <Text
                  style={[
                    styles.noPosCount,
                    isTinyW && styles.tiny12,
                    noPosIsDone ? styles.cellTextDisabled
                      : (noPosIsPartial ? { color: "#FD7676", fontWeight: "700" } : null),
                  ]}
                >
                  {String(noPosCount).padStart(2, "0")}
                </Text>
                <Text
                  style={[
                    styles.noPosText,
                    isTinyW && styles.tiny12,
                    noPosIsDone ? styles.cellTextDisabled
                      : (noPosIsPartial ? { color: "#FD7676", fontWeight: "700" } : null),
                  ]}
                  numberOfLines={1}
                >
                  {" "}SẢN PHẨM KHÔNG CÓ VỊ TRÍ
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {!modeAuto && (
          <View style={[styles.manualRow, isTinyW && { marginHorizontal: 8, marginTop: 8 }]}>
            <View style={{ flex: 1 }}>
              <CCustomInput
                showSoftInputOnFocus={true}
                selectTextOnFocus={true}
                requestFocus={isFocusLocation}
                isFocus={isFocusShelfPosition}
                value={locationCode}
                onChangeValue={(v: string) => setLocationCode(v)}
                onBlurValue={(v: string) => handleGetLoctionCodeInfo(v)}
                height={isTinyW ? 60 : 62}
                showScanButton={true}
                label=""
                placeholder="Nhập hoặc quét mã vị trí"
              />
            </View>
          </View>
        )}
      </ScrollView>

      {/* Footer buttons */}
      <View style={[styles.footerBtns, !footerIsAbsolute && { position: "relative" }]}>
        <TouchableOpacity
          style={[styles.btn, styles.btnOutline]}
          onPress={handleBack}
        >
          <Text style={[styles.btnText, styles.btnTextOutline, isTinyW && styles.tiny12]}>QUAY VỀ</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.btn, styles.btnPrimary]} onPress={goNext}>
          <Text style={[styles.btnText, { color: "#fff" }, isTinyW && styles.tiny12]}>TIẾP TỤC PICK HÀNG</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};
const GridSkeleton = ({ cols }: { cols: number }) => {
  const items = Array.from({ length: cols * 3 }); // 3 hàng fake
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
      {items.map((_, i) => (
        <View
          key={i}
          style={{
            width: `${100 / cols}%`,
            padding: 6,
          }}
        >
          <View
            style={{
              height: 50,
              borderRadius: 6,
              backgroundColor: "#EDEDED",
            }}
          />
        </View>
      ))}
    </View>
  );
};

const Radio = ({
  checked,
  onPress,
  label,
  disabled = false,
}: {
  checked: boolean;
  onPress: () => void;
  label: string;
  disabled?: boolean;
}) => (
  <TouchableOpacity
    style={[styles.radioWrap, disabled && { opacity: 0.5 }]}
    onPress={disabled ? undefined : onPress}
    activeOpacity={disabled ? 1 : 0.7}
    disabled={disabled}
  >
    <View
      style={[
        styles.radioOuter,
        checked && { borderColor: GREEN },
        disabled && { borderColor: "#c9c9c9" },
      ]}
    >
      {checked && (
        <View style={[styles.radioInner, disabled && { backgroundColor: "#c9c9c9" }]} />
      )}
    </View>
    <Text style={[styles.radioLabel, disabled && { color: "#9aa9b1" }]}>{label}</Text>
  </TouchableOpacity>
);

const LabeledDropdown = ({
  label,
  data,
  value,
  onChange,
  wPx,
}: {
  label: string;
  data: MPicking.Option[];
  value: string;
  onChange: (item: MPicking.Option) => void;
  wPx: number;
}) => {
  const ddRef = React.useRef<any>(null);

  const openDropdown = React.useCallback(() => {
    try { ddRef.current?.open?.(); } catch { }
    try { ddRef.current?.focus?.(); } catch { }
  }, []);

  return (
    <View style={[styles.ddField, { width: wPx }]}>
      <TouchableOpacity
        onPress={openDropdown}
        activeOpacity={0.7}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Text style={styles.ddLabel} numberOfLines={1}>
          {label}
        </Text>
      </TouchableOpacity>

      <Dropdown
        ref={ddRef}
        style={[styles.ddInput, { width: "100%" }]}
        containerStyle={styles.ddMenu}
        itemTextStyle={styles.ddItemText}
        selectedTextStyle={styles.ddValue}
        selectedTextProps={{ numberOfLines: 1, ellipsizeMode: "tail" } as any}
        placeholderStyle={styles.ddPlaceholder}
        iconStyle={styles.ddIcon}
        data={data}
        labelField="label"
        valueField="value"
        value={value}
        placeholder=" "
        maxHeight={240}
        renderItem={(item: any) => {
    const status = Number(item?.StatusID ?? 0);

    let color = "#222"; // default
    if (status === 3) color = "#FD7676";   
    else if (status === 2) color = "#1d7a44";

    return (
      <View style={{ paddingVertical: 10, paddingHorizontal: 12 }}>
        <Text style={{ color, fontSize: 14 }}>
          {item.label}
        </Text>
      </View>
    );
  }}
        renderRightIcon={() => <Text style={styles.ddChev}>{"\u25BE"}</Text>}
        flatListProps={{
          initialNumToRender: 12,
          windowSize: 5,
          maxToRenderPerBatch: 12,
          removeClippedSubviews: true,
          keyExtractor: (item: any) => String(item?.value ?? Math.random()),
          keyboardShouldPersistTaps: "handled",
          getItemLayout: (_: any, index: number) => ({
            length: 40,
            offset: 40 * index,
            index,
          }),
        }}
        onChange={onChange}
      />
    </View>
  );
};
export default SrcPickingMap;
