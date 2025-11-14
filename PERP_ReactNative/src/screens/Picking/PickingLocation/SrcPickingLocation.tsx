//#region Imports
import CCustomInput from "@/shared/components/C-CustomInput/CCustomInput";
import CheckBox from "@react-native-community/checkbox";
import { useNavigation, CommonActions, useFocusEffect, } from "@react-navigation/native";
import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  useWindowDimensions,
  BackHandler,
  RefreshControl,
  Modal,
  StatusBar,
  StyleSheet,
  Keyboard,
  Alert
} from "react-native";
import CDialog from "@/shared/components/C-Dialog/C-Dialog";
import { zustandMMKVStorage } from "@/shared/utils/storage";
import useApiFunction from "@/shared/services/hooks/useApiFunction";
import st, { GREEN, SKY, RED } from "./SrcPickingLocationStyle";
import { ENUM_FUNCTION_NAME } from "@/shared/enum/function-name.enum";
import { useRoute } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum";
import OrderInfoSection from "../shared/components/PickingOrderHeader";
import CLoading from "@/shared/components/C-Loading/C-Loading";
import useSound from "@/shared/services/hooks/useSound";
//#endregion Imports

//#region Types
type OrderBrief = {
  code: string;
  date: string;
  store: string;
  startAt: string;
  staff: string;
};

type ItemRow = {
  id: string;
  img: string;
  name: string;
  barcode: string;
  orderQty: number;
  pickedQty: number;
  myPick: number;
  done?: boolean;
  pick?: number;
  date?: string;
  caseMask?: string;
  coProduct?: number | null;
  pickingCode?: number | null;
  listCaseMask?: string[];
  caseMaskDisplay?: string;
  _pos?: number;
  posCode?: string;
  remarkWarehouse?: string;

};

type RouteParams = {
  Code: number | null;
  SO: number;
  LocationCode?: string | null;
  ZoneID?: number;
  LocationID?: number;
  NextLocationCode?: string | null;

  NextCode?: number | null;
  NextZoneID?: number | null;
  NextLocationID?: number | null;
  NoPosition?: boolean;

  SelectedStrategy?: any;
};

type PickStrategyDTO = {
  Code?: number | null;
  SO?: number;
  ZoneID?: number;
  LocationID?: number;
  StaffID?: number;
  OrderBy?: number;
  StatusID?: number;
  StatusName?: string;
  ZoneCode?: string;
  ZoneName?: string;
  SKU?: number | null;
  CreatedBy?: string;
  CreatedTime?: string;
  LastModifiedBy?: string | null;
  LastModifiedTime?: string | null;
};
type DialogVariant = "confirmComplete" | "scanBin" | "error";

type UIDialog = {
  show: boolean;
  variant: DialogVariant;
  title: string;
  message: React.ReactNode;
  okText?: string;
  closeText?: string;
  enableKeyboardShortcut?: boolean;
  onOK?: () => void;
};
//#endregion Types

//#region Constants cache utils
const ORDER_CACHE_KEY = "PICKING.CURRENT_ORDER";

const loadOrderBriefFromCache = (so?: number): OrderBrief => {
  try {
    const raw = zustandMMKVStorage.getItem(ORDER_CACHE_KEY);
    const obj = raw ? JSON.parse(String(raw)) : {};
    return {
      code: obj?.code ?? (so ? String(so) : "—"),
      date: obj?.date ?? "",
      store: obj?.store ?? "",
      startAt: obj?.startAt ?? "",
      staff: obj?.staff ?? "",
    };
  } catch {
    return { code: so ? String(so) : "—", date: "", store: "", startAt: "", staff: "" };
  }
};
//#endregion Const & cache utils

export default function SrcPickingLocation() {
  //#region Hooks (nav, dimensions, sound)
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { width } = useWindowDimensions();
  const isTinyW = width < 360;
  const { handleSound } = useSound();
//#endregion Hooks (nav, dimensions, sound)


  //#region API endpoints
  const functionCache = zustandMMKVStorage.getItem(ENUM_FUNCTION_NAME.PICKING_FUNCTION);
  const apiFunction = useApiFunction(functionCache);
  const APIGetListOrderPicking = apiFunction.GetListOrderPicking();
  const UpdatePickStrategyStatus = apiFunction.UpdatePickStrategyStatus();
  const APIGetListPickStrategy = apiFunction.GetListPickStrategy();
  const APIUpdateOrderPicking = apiFunction.UpdateOrderPicking();
//#endregion API endpoints

//#region Local states & refs
  type UIMode = "pick" | "edit";

  const [items, setItems] = useState<ItemRow[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [scanEach, setScanEach] = useState(false);
  const [qty, setQty] = useState("");
  const [uiMode, setUiMode] = useState<UIMode>("pick");
  const [barcodeText, setBarcodeText] = useState("");
  const [footerH, setFooterH] = useState(0);
  const [binCode, setBinCode] = useState("");
  const [pendingCaseMask, setPendingCaseMask] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [busy, setBusy] = useState(false); 
  const overlayLoading = busy || refreshing; 

  const current = useMemo(() => items.find((i) => i.id === selectedId), [items, selectedId]);
  const [imageViewer, setImageViewer] = useState<{ visible: boolean; uri: string | null }>({visible: false,uri: null});
  const [shouldFocusBarcode, setShouldFocusBarcode] = useState(false);
  const [imeEnabled, setImeEnabled] = React.useState(false); 

  const [sessionBin, setSessionBin] = useState<string | null>(null);
  const [preferSessionBin, setPreferSessionBin] = useState(false);

  const scrollRef = React.useRef<ScrollView>(null);
  const itemYRef = React.useRef<Record<string, number>>({});
  const focusTimerRef = React.useRef<NodeJS.Timeout | null>(null);
  const binCodeRef = React.useRef("");
  const confirmingRef = React.useRef(false); 
  const lastErrorBarcodeRef = React.useRef<string | null>(null);

  const ORANGE = "#FF9800"; 
//#endregion Local states & 

//#region Route params & derived flags
  const {
    Code,
    SO,
    LocationCode: routeLocationCode,
    NextLocationCode: routeNextLocationCode,
    ZoneID,
    LocationID,
    SelectedStrategy,
    NoPosition
  } = (route?.params ?? {}) as RouteParams;

  const isNoPosition = !!(NoPosition || Number(SelectedStrategy?.Code) === 0 || Code === null);
  const canScanBarcode = React.useMemo(() => !!sessionBin, [sessionBin]);
  const effectiveShouldFocusBarcode = canScanBarcode && shouldFocusBarcode;

  const canEditQty = React.useMemo(() => !!selectedId, [selectedId]);

  const currentLocCode = useMemo(
    () => (routeLocationCode?.toString().trim() ? routeLocationCode!.toString().trim() : "—"),
    [routeLocationCode]
  );
  const nextLocCode = useMemo(
    () => (routeNextLocationCode?.toString().trim() ? routeNextLocationCode!.toString().trim() : ""),
    [routeNextLocationCode]
  );
  const totalRemainingSKU = useMemo(
    () => items.filter(i => !i.done).reduce((sum, it) => sum + Math.max(0, it.pick ?? 0), 0),
    [items]
  );
  const remainingItemCount = useMemo(() => items.filter(i => !i.done).length,[items]);
  
  const orderBrief: OrderBrief = loadOrderBriefFromCache(SO);
//#endregion Route params & derived flags

  const beginConfirm = () => { confirmingRef.current = true; setBusy(true); };
  const endConfirm = () => { confirmingRef.current = false; setBusy(false); };

  const failAndStop = (msg: string) => { endConfirm(); openError(msg); };

  const bannerText = preferSessionBin
    ? (sessionBin ?? "")
    : (current?.caseMask ?? sessionBin ?? "");

const hasScannedBin = React.useCallback(
  (_: ItemRow | null = null) => !!normalizeCaseMask(sessionBin),
  [sessionBin]
);
  

 
  const SCROLL_PAD = 72; 

  const rememberItemY = (id: string, y: number) => {
    itemYRef.current[id] = y;
  };

  const scrollSelectedIntoView = React.useCallback(() => {
    if (!selectedId) return;
    const y = itemYRef.current[selectedId];
    if (typeof y === "number") {
      scrollRef.current?.scrollTo({ y: Math.max(0, y - SCROLL_PAD), animated: true });
    }
  }, [selectedId]);




const onRefresh = React.useCallback(async () => {
  setRefreshing(true);
  try {
    await fetchOrderPicking(sessionBin);
  } finally {
    setRefreshing(false);
    setTimeout(scrollSelectedIntoView, 0);
  }
}, [scrollSelectedIntoView, sessionBin]);



  const leadingNumber = (s: string): number => {
    const m = (s ?? "").trim().match(/^(\d+(?:[.,]\d+)*)/); 
    if (!m) return NaN;
    // bỏ dấu phẩy chấm ngăn cách nghìn
    const norm = m[1].replace(/[.,](?=\d{3}\b)/g, "");
    const num = Number(norm.replace(",", "."));
    return Number.isFinite(num) ? num : NaN;
  };

  const collatorVI = new Intl.Collator("vi", { sensitivity: "base", numeric: false });
  const readServerStrategy = (x: any): boolean | null => {
    const v =
      x?.OrderStrategy ?? x?.Strategy ?? x?.Stratery ??
      x?.orderStrategy ?? x?.strategy ?? x?.stratery;
    if (typeof v === "boolean") return v;
    if (typeof v === "number") return v === 1;
    if (typeof v === "string") return v === "1" || v.toLowerCase() === "true";
    return null;
  };

  const normalizeNoDiacritics = (s?: string) =>
    (s ?? "").toString().trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase();

  const alphaNumKeyLC = (s?: string) => {
    const t = normalizeNoDiacritics(s);
    const alpha = t.match(/^[A-Z]+/)?.[0] ?? "";
    const num = parseInt(t.match(/(\d+)/)?.[1] ?? "", 10);
    return { alpha, num: Number.isFinite(num) ? num : Number.MAX_SAFE_INTEGER, raw: t };
  };

  const alphaNumCompareDTO = (a: any, b: any) => {
    const ka = alphaNumKeyLC(a?.LocationCode);
    const kb = alphaNumKeyLC(b?.LocationCode);
    if (ka.alpha !== kb.alpha) return ka.alpha.localeCompare(kb.alpha);
    if (ka.num !== kb.num) return ka.num - kb.num;
    return ka.raw.localeCompare(kb.raw);
  };

  const isManualMode = React.useMemo(
    () => readServerStrategy(SelectedStrategy) === true,
    [SelectedStrategy]
  );

  const sortForUI = (list: ItemRow[]) => {
    return [...list].sort((a, b) => {
      const ad = a.done ? 1 : 0;
      const bd = b.done ? 1 : 0;
      if (ad !== bd) return ad - bd;

      const an = leadingNumber(a.name);
      const bn = leadingNumber(b.name);
      const aHas = Number.isFinite(an);
      const bHas = Number.isFinite(bn);

      if (aHas && bHas) {
        if (an !== bn) return an - bn; 
        const nameCmp = collatorVI.compare(a.name ?? "", b.name ?? "");
        if (nameCmp !== 0) return nameCmp;
      } else if (aHas !== bHas) {
        return aHas ? -1 : 1;
      } else {
        const nameCmp = collatorVI.compare(a.name ?? "", b.name ?? "");
        if (nameCmp !== 0) return nameCmp;
      }

      return (a._pos ?? 0) - (b._pos ?? 0);
    });
  };

  
  const clearInputs = React.useCallback(() => {
    setSelectedId(null);
    setBarcodeText("");
    setQty("");
    setPendingCaseMask(null);

    setImeEnabled(false);
    Keyboard.dismiss();
    setShouldFocusBarcode(false);
    requestAnimationFrame(() => setShouldFocusBarcode(true));

    console.log("[Picking] All items done → clear inputs");
  }, []);

  // ===== Android HW Back =====
  const handleBack = React.useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: ENUM_SCREEN_NAME.PICKING_MAP_SCREEN, params: { orderCode: SO } }],
        })
      );
    }
    return true;
  }, [navigation, SO]);

  React.useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", handleBack);
    return () => sub.remove();
  }, [handleBack]);

  const findNextItem = (
    list: any[],
    cur?: { Code?: number | null; ZoneID?: number; LocationID?: number; OrderBy?: number; LocationCode?: string } | null
  ) => {
    if (!cur) return null;

    const filtered = (list || []).filter((x: any) => x.Code !== 0);

    const sorted = isManualMode
      ? [...filtered].sort(alphaNumCompareDTO)
      : [...filtered].sort((a: any, b: any) => (a?.OrderBy ?? 0) - (b?.OrderBy ?? 0));

    const curIdx = sorted.findIndex((x: any) => {
      const sameCode = Number(x?.Code ?? -1) === Number(cur?.Code ?? -999);
      const sameZL = x.ZoneID === cur?.ZoneID && (x.LocationID ?? 0) === (cur?.LocationID ?? 0);
      const sameOB = (x?.OrderBy ?? 0) === (cur?.OrderBy ?? 0);
      return sameCode || (sameZL && sameOB);
    });
    if (curIdx < 0) return null;

    for (let i = curIdx + 1; i < sorted.length; i++) {
      const it = sorted[i];
      if (Number(it?.StatusID) !== 2) return it;
    }
    for (let i = 0; i < curIdx; i++) {
      const it = sorted[i];
      if (Number(it?.StatusID) !== 2) return it;
    }
    return null;
  };

  const normalizeKey = (raw: string) =>
    (raw || "")
      .replace(/[\u200B-\u200D\u2060]/g, "") 
      .replace(/\s+/g, "")                  
      .trim()
      .toUpperCase();

  const normalizeBarcode = (raw: string) =>
    (raw || "").replace(/[\u200B-\u200D\u2060]/g, "").replace(/\r?\n/g, "").replace(/\t/g, "").trim();

  const hasBarcode = useMemo(
    () => normalizeBarcode(barcodeText).length > 0,
    [barcodeText]
  );
  
  const normalizeCaseMask = (s?: string | null): string | null => {
    const t = (s ?? "").trim();
    return t.length ? t : null;
  };
const getActiveCaseMask = (_?: ItemRow | null): string | null =>
  normalizeCaseMask(sessionBin);

  const lastCtxRef = React.useRef<
    Record<string, { caseMask: string | null; dateKey: string | null }>
>({});
  const showBinBanner = !!normalizeCaseMask(sessionBin);

  const caseTotalsRef = React.useRef<Record<string, Record<string, number>>>({});
  useEffect(() => {
    const textRaw = normalizeBarcode(barcodeText);
    const text = textRaw.toUpperCase();

    if (!text) {
      setSelectedId(null);
      setQty("");
      return;
    }
    const hitByBarcode = items.find(
      i => normalizeKey(i.barcode) === normalizeKey(text)
    );

    let hit: ItemRow | undefined = hitByBarcode;

    if (!hit) {
      const normText = normalizeKey(text);
      const candidates = items.filter(i => normalizeKey(i.posCode ?? "") === normText);

      candidates.sort((a, b) => {
        const ad = a.done ? 1 : 0;
        const bd = b.done ? 1 : 0;
        if (ad !== bd) return ad - bd;
        return (a._pos ?? 0) - (b._pos ?? 0);
      });

      hit = candidates[0];
    }

    if (hit) {
      setSelectedId(hit.id);
      setQty(
        scanEach ? "1" : (hit.done ? String(hit.myPick ?? 0) : String(hit.pick ?? 0))
      );
    } else {
      setSelectedId(null);
      setQty("");
    }
  }, [barcodeText, items, scanEach]);
  const SESSION_BIN_KEY = React.useMemo(
    () => `PICKING.SESSION_BIN.${SO}`,
    [SO]
  );
  const saveSessionBin = React.useCallback((v: string | null) => {
    zustandMMKVStorage.setItem(SESSION_BIN_KEY, v ?? "");
  }, [SESSION_BIN_KEY]);
  const loadSessionBin = React.useCallback((): string | null => {
    const raw = zustandMMKVStorage.getItem(SESSION_BIN_KEY);
    const val = String(raw ?? "").trim();
    return val || null;
  }, [SESSION_BIN_KEY]);

  useEffect(() => {
    if (!current) return;
    setQty(
      scanEach
        ? "1"
        : current.done
          ? String(current.myPick ?? 0)
          : String(current.pick ?? 0)
    );
  }, [current, scanEach]);


  const [dlg, setDlg] = useState<UIDialog>({
    show: false,
    variant: "confirmComplete",
    title: "",
    message: "",
    okText: "OK",
    closeText: "Đóng",
    enableKeyboardShortcut: false,
    onOK: undefined,
  });

  const openDialog = (next: Partial<UIDialog>) => setDlg((prev) => ({ ...prev, show: true, ...next }));
  const openNotFoundError = React.useCallback((code: string) => {
  openDialog({
    variant: "error",
    title: "KHÔNG TÌM THẤY SẢN PHẨM",
    okText: "THỬ LẠI",
    closeText: undefined,
    enableKeyboardShortcut: false,
    message: (
      <View>
        <Text style={{ textAlign: "center", marginBottom: 10 }}>
          Không tìm thấy sản phẩm khớp với mã: <Text style={{ fontWeight: "700" }}>{code}</Text>
        </Text>
        <Text style={{ textAlign: "center" }}>Vui lòng kiểm tra và quét lại</Text>
      </View>
    ),
    onOK: () => {
      setShouldFocusBarcode(false);
      requestAnimationFrame(() => setShouldFocusBarcode(true));
    },
  });
}, [openDialog]);

  const compact = (o: Record<string, any>) =>
    Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== null));
  const clearEntryInputs = React.useCallback(() => {
    setQty("");
    setBarcodeText("");
    setUiMode("pick");
    setImeEnabled(false);
    Keyboard.dismiss();
    setShouldFocusBarcode(false);
    requestAnimationFrame(() => setShouldFocusBarcode(true));
  }, []);

const doConfirm = async () => {
  if (confirmingRef.current) return;
  beginConfirm();

  if (!selectedId) { endConfirm(); return; }

  const sel = items.find(i => i.id === selectedId);
  if (!sel) { endConfirm(); return; }

  const normalizeCaseMask = (s?: string | null): string | null => {
    const t = (s ?? '').trim();
    return t.length ? t : null;
  };

  // Tổng cần pick của SKU (toàn đơn)
  const orderQty = Math.max(0, sel.orderQty ?? 0);

  // "Đã pick" toàn SKU hiện tại (UI)
  const totalPickedAll = Math.max(0, sel.pickedQty ?? 0);

  // Số đã pick ở chính dòng hiện tại (gộp mọi case)
  const lineQtyNow = Math.max(0, sel.myPick ?? 0);

  // Đã pick ở các dòng khác = tổng toàn SKU - line hiện tại
  const pickedOtherLines = Math.max(0, totalPickedAll - lineQtyNow);

  // Trần tối đa line này có thể có (không vượt Confirmed)
  const maxLineQty = Math.max(0, orderQty - pickedOtherLines);

  const qtyNumInput = Math.max(0, parseInt(qty || '0', 10) || 0);

  // ===== Per-Case total =====
  const caseNow = getActiveCaseMask(sel);
  const perLine = (caseTotalsRef.current[sel.id] ||= {});
  const perCasePrev = caseNow ? (perLine[caseNow] ?? 0) : 0;

  let targetPerCase = perCasePrev;
  let targetLine = lineQtyNow;

  if (scanEach) {
    // old behavior: each scan increases +1
    targetPerCase = caseNow ? (perCasePrev + 1) : perCasePrev;
    targetLine = lineQtyNow + 1;
  } else {
    // typed input: target is absolute but must not exceed maxLineQty
    if (caseNow) {
      // input is total for this CASE -> cap by maxLineQty
      targetPerCase = Math.min(qtyNumInput, maxLineQty);
      // new line total increases by the difference between new per-case and previous per-case
      targetLine = lineQtyNow + Math.max(0, targetPerCase - perCasePrev);
    } else {
      // no case: input is absolute for the line; cap by maxLineQty
      targetLine = Math.min(qtyNumInput, maxLineQty);
      targetPerCase = perCasePrev;
    }
  }

  // Ensure targets are non-negative integers
  targetPerCase = Math.max(0, Math.floor(targetPerCase));
  targetLine = Math.max(0, Math.floor(targetLine));

  // Tổng mới của line & tổng mới trong CASE hiện tại
  const qtyToSend = caseNow ? targetPerCase : targetLine;

  // Tính lại tổng toàn SKU & remain
  const newTotalPickedAll = pickedOtherLines + targetLine;
  const newRemainAll = Math.max(0, orderQty - newTotalPickedAll);

  // DTO (gửi Quantity chính bằng input capped theo maxLineQty)
  const dto = {
    Code: sel.pickingCode!,
    COProduct: sel.coProduct!,
    Barcode: sel.barcode || undefined,
    ProductName: sel.name || undefined,
    CaseMask: getActiveCaseMask(sel),
    PickStrategy: getPickStrategyId(),
    SO,
    Quantity: qtyToSend,
    PickedQuantity: newTotalPickedAll,
    ConfirmedQuantity: orderQty,
    RemainQuantity: newRemainAll,
  };

  try {
    const res = await APIUpdateOrderPicking.fetchData(dto);
    if (res?.StatusCode !== 0) { return failAndStop(res?.ErrorString ?? 'Xác nhận số lượng thất bại.'); }
    const wasDone = !!sel.done;
    const becameDone = newRemainAll <= 0 && !wasDone;

    // Cập nhật local
    setItems(prev => {
      const next = prev.map(i =>
        i.id === selectedId
          ? {
              ...i,
              myPick: targetLine,
              pickedQty: newTotalPickedAll,
              pick: newRemainAll,
              done: newRemainAll <= 0,
            }
          : i
      );

      if (newRemainAll <= 0 && !wasDone) {
        const curIdx = prev.findIndex(i => i.id === selectedId);
        const candidates = next.slice(curIdx + 1).concat(next.slice(0, curIdx + 1));
        const nxt = candidates.find(i => !i.done) ?? null;
        setSelectedId(nxt?.id ?? null);
        if (nxt) setBarcodeText(nxt.barcode ?? '');
      }
      return next;
    });

    if (becameDone) handleSound('success');

    // Lưu per-case total cho case hiện tại
    if (caseNow) {
      perLine[caseNow] = targetPerCase;
      caseTotalsRef.current[sel.id] = perLine;
    }

    // Reset input & refetch
    clearEntryInputs();
    setRefreshing(true);
    await fetchOrderPicking();
    setRefreshing(false);
    setTimeout(scrollSelectedIntoView, 0);
  } catch (e) {
    failAndStop(e?.message ?? 'Không thể xác nhận số lượng.');
    return;
  } finally {
    endConfirm();
  }
};


  const doConfirmEditQuantity = async () => {
    if (confirmingRef.current) return;
    beginConfirm();

    if (!selectedId) { endConfirm(); return; }
    const sel = items.find(i => i.id === selectedId);
    if (!sel) { endConfirm(); return; }

    // Bắt buộc đã có Case khi đang chọn item (an toàn thêm)
    if (!hasScannedBin(sel)) {
      return failAndStop("Bạn phải quét mã thùng trước khi cập nhật số lượng.");
    }

    // Tổng cần pick của SKU (toàn đơn)
    const orderQty = Math.max(0, sel.orderQty ?? 0);

    // "Đã pick" toàn SKU hiện tại (UI)
    const totalPickedAll = Math.max(0, sel.pickedQty ?? 0);

    // Số đã pick ở line hiện tại (gộp mọi case)
    const lineQtyNow = Math.max(0, sel.myPick ?? 0);

    // Đã pick ở các line khác
    const pickedOtherLines = Math.max(0, totalPickedAll - lineQtyNow);

    // Trần tối đa line này có thể có
    const maxLineQty = Math.max(0, orderQty - pickedOtherLines);

    // Số người dùng nhập (cho phép 0)
    const targetInput = Math.max(0, parseInt(qty || "0", 10) || 0);

    // Nếu có CASE: targetInput là tổng mới của CASE hiện tại
    const caseNow: string | null = getActiveCaseMask(sel);
    const perLine = (caseTotalsRef.current[sel.id] ||= {});
    const perCasePrev = caseNow ? (perLine[caseNow] ?? 0) : 0;

    // Tính tổng mới của line sau khi đặt giá trị (không phải INC nữa)
    // - Case có: line mới = line cũ + (targetCase - caseCũ)
    // - Không case: line mới = target line
const newLineQty = targetInput;


    // Không vượt quá confirmed trừ phần line khác
    console.log("DEBUG updateQty:",
  { orderQty, totalPickedAll, lineQtyNow, pickedOtherLines, maxLineQty,
    qty, targetInput, caseNow, perCasePrev, newLineQty }
);

    if (newLineQty > maxLineQty) {
      const allow = maxLineQty;
      return failAndStop(
        `Số lượng vượt mức cho phép. Tối đa cho dòng này là ${allow}.`
      );
    }

    // Tính lại tổng toàn SKU & remain
    const newTotalPickedAll = pickedOtherLines + newLineQty;
    const newRemainAll = Math.max(0, orderQty - newTotalPickedAll);


    const qtyToSend = targetInput;

    const dto = {
      Code: sel.pickingCode!,
      COProduct: sel.coProduct!,
      Barcode: sel.barcode || undefined,
      ProductName: sel.name || undefined,
      CaseMask: getActiveCaseMask(sel),
      PickStrategy: getPickStrategyId(),
      SO,
      Quantity: qtyToSend,             
      PickedQuantity: newTotalPickedAll,
      ConfirmedQuantity: orderQty,
      RemainQuantity: newRemainAll,
    };

    try {
      const res: any = await APIUpdateOrderPicking.fetchData(dto);
      if (res?.StatusCode !== 0) {
        return failAndStop(res?.ErrorString ?? "Cập nhật số lượng thất bại.");
      }
   
      setItems(prev => {
        const next = prev.map(i =>
          i.id === selectedId
            ? {
              ...i,
              myPick: newLineQty,
              pickedQty: newTotalPickedAll,
              pick: newRemainAll,
              done: newRemainAll <= 0,
            }
            : i
        );
        return next;
      });

      if (caseNow) {
        perLine[caseNow] = targetInput;
        caseTotalsRef.current[sel.id] = perLine;
      }

      setUiMode("pick");
      clearEntryInputs();
      setRefreshing(true);
      await fetchOrderPicking();
      setRefreshing(false);
      setTimeout(scrollSelectedIntoView, 0);
    } catch (e: any) {
      return failAndStop(e?.message ?? "Không thể cập nhật số lượng.");
    } finally {
      endConfirm();
    }
  };

  const getPickStrategyId = () => {
    const cand =
      Number.isFinite(Number(Code)) ? Number(Code)
        : Number.isFinite(Number(SelectedStrategy?.Code)) ? Number(SelectedStrategy?.Code)
          : null;
    return cand || null;
  };

const handleBarcodeBlur = React.useCallback((raw: string) => {
  const text = normalizeBarcode(raw);
  setBarcodeText(text);

  if (!canScanBarcode) return;
  if (!text) {                     
    setSelectedId(null);
    setQty("");
    lastErrorBarcodeRef.current = null;
    return;
  }

  const byBarcode = items.find(i => normalizeKey(i.barcode) === normalizeKey(text));
  let hit = byBarcode;

  if (!hit) {
    const normText = normalizeKey(text);
    const candidates = items.filter(i => normalizeKey(i.posCode ?? "") === normText);
    candidates.sort((a, b) => {
      const ad = a.done ? 1 : 0;
      const bd = b.done ? 1 : 0;
      if (ad !== bd) return ad - bd;
      return (a._pos ?? 0) - (b._pos ?? 0);
    });
    hit = candidates[0];
  }

  if (hit) return;

  if (dlg.show || lastErrorBarcodeRef.current === text) return;

  lastErrorBarcodeRef.current = text;
  openNotFoundError(text);
}, [items, canScanBarcode, dlg.show, openNotFoundError]);


  const handleShowRemark = React.useCallback(() => {
    if (!current?.remarkWarehouse) return;
    Alert.alert("GHI CHÚ KHO", current.remarkWarehouse, [{ text: "ĐÓNG" }]);
  }, [current?.remarkWarehouse]);

  const goToNextHard = (paramsForNext: any) => {
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: ENUM_SCREEN_NAME.PICKING_LOCATION_SCREEN, params: paramsForNext }],
      })
    );
  };

  const doCompletePosition = async () => {
    const remainQty = Math.max(0, totalRemainingSKU);
    const statusId = remainQty === 0 ? 2 : 3; 
    if (isNoPosition) {
      if (remainQty > 0) {
        openError("Vẫn còn SKU chưa hoàn tất trong 'SẢN PHẨM KHÔNG CÓ VỊ TRÍ'.");
        return;
      }

      zustandMMKVStorage.setItem("NEED_RELOAD_ORDER_MASTER", "1");
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: ENUM_SCREEN_NAME.PICKING_MAP_SCREEN, params: { orderCode: SO } }],
        })
      );
      return;
    }
    const staffId = zustandMMKVStorage.getItem("STAFF_ID");
    const dto: PickStrategyDTO = compact({
      Code: typeof Code === "number" ? Code : undefined,
      SO, ZoneID, LocationID, StaffID: staffId,
      OrderBy: SelectedStrategy?.OrderBy,
      StatusName: SelectedStrategy?.StatusName,
      ZoneCode: SelectedStrategy?.ZoneCode,
      ZoneName: SelectedStrategy?.ZoneName,
      SKU: SelectedStrategy?.SKU,
      CreatedBy: SelectedStrategy?.CreatedBy,
      CreatedTime: SelectedStrategy?.CreatedTime,
      LastModifiedBy: SelectedStrategy?.LastModifiedBy,
      LastModifiedTime: SelectedStrategy?.LastModifiedTime,
    });

    const payload = { ListDTO: [dto], StatusID: statusId };

    try {
      setBusy(true);
      const res: any = await UpdatePickStrategyStatus.fetchData(payload);
      if (res?.StatusCode !== 0) {
        openError(res?.ErrorString ?? "Cập nhật trạng thái thất bại.");
        return;
      }

      const listRes: any = await APIGetListPickStrategy.fetchData({ Code: SO, ZoneID });
      const list: any[] =
        Array.isArray(listRes?.ObjectReturn) ? listRes.ObjectReturn
          : Array.isArray(listRes?.Data) ? listRes.Data
            : Array.isArray(listRes) ? listRes
              : [];

      const cur = (SelectedStrategy && typeof SelectedStrategy === "object")
        ? SelectedStrategy
        : { ZoneID, LocationID, OrderBy: SelectedStrategy?.OrderBy, LocationCode: SelectedStrategy?.LocationCode };
      const next = findNextItem(list, cur);
      const nn = next ? findNextItem(list, next) : null;

      const noPosLeft = (list || [])
        .filter((x: any) => Number(x?.Code) === 0)
        .reduce((s: number, it: any) => s + (Number(it?.SKU ?? 0) || 0), 0);

      if (next) {
        goToNextHard({
          Code: next.Code ?? null,
          SO,
          LocationCode: (next.LocationCode ?? "").toString().trim() || null,
          ZoneID: next.ZoneID ?? null,
          LocationID: next.LocationID ?? null,
          SelectedStrategy: next,

          NextLocationCode: nn?.LocationCode ?? null,
          NextCode: nn?.Code ?? null,
          NextZoneID: nn?.ZoneID ?? null,
          NextLocationID: nn?.LocationID ?? null,
        });
        return;
      }

      if (noPosLeft > 0) {
        goToNextHard({
          Code: null,
          SO,
          LocationCode: null,
          ZoneID,
          LocationID: null,
          NextLocationCode: null,
          NextCode: null,
          NextZoneID: null,
          NextLocationID: null,
          SelectedStrategy: {
            Code: 0,
            SO,
            ZoneID: ZoneID ?? undefined,
            LocationID: null,
            OrderBy: 0,
            LocationCode: null,
            StatusID: 0,
          },
          NoPosition: true,
        });
      } else {
        openDialog({
          variant: "confirmComplete",
          title: "HOÀN TẤT ĐƠN HÀNG",
          okText: "VỀ SƠ ĐỒ",
          closeText: undefined,
          enableKeyboardShortcut: false,
          message: (
            <View>
              <Text style={{ textAlign: "center", marginBottom: 8 }}>
                Đã hoàn tất tất cả vị trí và không còn sản phẩm thuộc{" "}
                <Text style={{ fontWeight: "700" }}>SẢN PHẨM KHÔNG CÓ VỊ TRÍ</Text>.
              </Text>
            </View>
          ),
          onOK: () => {
            zustandMMKVStorage.setItem("NEED_RELOAD_ORDER_MASTER", "1");
            navigation.dispatch(
              CommonActions.reset({
                index: 0,
                routes: [{ name: ENUM_SCREEN_NAME.PICKING_MAP_SCREEN, params: { orderCode: SO } }],
              })
            );
          },
        });
      }
    } catch (e: any) {
      openError(e?.message ?? "Không thể cập nhật trạng thái vị trí.");
    }
    finally {
      setBusy(false);
    }
  };


const fetchOrderPicking = async (caseMaskOverride?: string | null) => {
  try {
    const caseMask = normalizeCaseMask(caseMaskOverride ?? sessionBin);
    const payload = compact({ Code, SO, CaseMask: caseMask });

    const res: any = await APIGetListOrderPicking.fetchData(payload);

      let arr: any[] = [];
      if (Array.isArray(res)) arr = res;
      else if (Array.isArray(res?.ObjectReturn?.Data)) arr = res.ObjectReturn.Data;
      else if (Array.isArray(res?.ObjectReturn)) arr = res.ObjectReturn;
      else if (Array.isArray(res?.Data)) arr = res.Data;
      else if (Array.isArray(res?.data)) arr = res.data;

      const mapped: ItemRow[] = (arr ?? []).map((it: any, idx: number) => {
        const posCode = String(it?.poscode ?? it?.PosCode ?? it?.POSCode ?? it?.Poscode ?? "").trim();
        const quantity = Number(it?.quantity ?? it?.Quantity ?? 0);
        const pickedQuantity = Number(it?.pickedQuantity ?? it?.PickedQuantity ?? 0);
        const confirmedQuantity = Number(it?.confirmedQuantity ?? it?.ConfirmedQuantity ?? 0);
        const remainQuantity = Number(
          it?.remainQuantity ?? it?.RemainQuantity ?? Math.max(0, confirmedQuantity - pickedQuantity)
        );
        const coProduct = Number(it?.COProduct ?? it?.CoProduct ?? NaN);
        const orderPickingCode = Number(it?.Code ?? NaN);



        const listCaseMask: string[] = Array.isArray(it?.ListCaseMask)
          ? it.ListCaseMask.filter((x: any) => typeof x === "string" && x.trim() !== "")
          : [];

        const caseMask: string | undefined =
          typeof it?.CaseMask === "string" && it.CaseMask.trim() !== ""
            ? it.CaseMask.trim()
            : undefined;

        const caseMaskDisplay =
          listCaseMask.length >= 2
            ? `${listCaseMask.length} thùng`
            : (caseMask ?? (listCaseMask[0] ?? undefined));

        const remarkWarehouse =
          typeof it?.RemarkWarehouse === "string" && it.RemarkWarehouse.trim() !== ""
            ? it.RemarkWarehouse.trim()
            : undefined;

        return {
          id: String(it?.productId ?? it?.ProductID ?? it?.SKU ?? idx + 1),
          pickingCode: Number.isFinite(orderPickingCode) ? orderPickingCode : null,
          coProduct: Number.isFinite(coProduct) ? coProduct : null,
          img: String(it?.imageUrl ?? it?.ImageUrl ?? it?.ImageURL ?? it?.ImageThumb ?? ""),
          name: String(it?.productName ?? it?.ProductName ?? it?.Name ?? "—"),
          barcode: String(it?.barcode ?? it?.Barcode ?? ""),
          orderQty: confirmedQuantity,
          pickedQty: pickedQuantity,
          myPick: quantity,
          pick: remainQuantity,
          done: remainQuantity <= 0,
          caseMask,
          listCaseMask,
          caseMaskDisplay,
          _pos: idx,
          posCode,
          remarkWarehouse,
        } as ItemRow;
      });


      setItems(sortForUI(mapped));
      if (!mapped.length) openError("Không có sản phẩm nào tại vị trí/đơn hàng này.");
    } catch (e: any) {
      setItems([]);
      openError(e?.message ?? "Không lấy được dữ liệu sản phẩm.");
    }
  };
  useEffect(() => {
    const t = setTimeout(scrollSelectedIntoView, 0);
    return () => clearTimeout(t);
  }, [selectedId, items.length, scrollSelectedIntoView]);

  useEffect(() => {
    fetchOrderPicking();
  }, [Code, SO]);

  const openRequireBinError = () =>
    openDialog({
      variant: "error",
      title: "CHƯA QUÉT THÙNG",
      okText: "QUÉT NGAY",
      closeText: "ĐÓNG",
      enableKeyboardShortcut: false,
      message: (
        <View>
          <Text style={{ textAlign: "center", marginBottom: 8 }}>
            Bạn phải quét mã thùng đóng hàng trước khi xác nhận số lượng.
          </Text>
          <Text style={{ textAlign: "center" }}>
            Nhấn <Text style={{ fontWeight: "700" }}>QUÉT NGAY</Text> để mở quét thùng.
          </Text>
        </View>
      ),
      onOK: () => { openScanBin(); },
    });

  const openError = (msg: string) =>
    openDialog({
      variant: "error",
      title: "LỖI ",
      okText: "ĐÓNG",
      closeText: undefined,
      enableKeyboardShortcut: false,
      message: (
        <View>
          <Text style={{ textAlign: "center", marginBottom: 10 }}>{msg}</Text>
          <Text style={{ textAlign: "center" }}>Vui lòng kiểm tra lại</Text>
        </View>
      ),
      onOK: () => { },
    });

  const openConfirmComplete = () => {
    const remainItems = Math.max(0, remainingItemCount);
    openDialog({
      variant: "confirmComplete",
      title: isNoPosition ? "HOÀN TẤT SẢN PHẨM KHÔNG CÓ VỊ TRÍ" : "HOÀN TẤT PICK VỊ TRÍ",
      okText: "HOÀN TẤT",
      closeText: "ĐÓNG",
      enableKeyboardShortcut: false,
      message: (
        <View>
          <Text style={{ textAlign: "center", marginBottom: 8 }}>
            {isNoPosition ? "Bạn chắc chắn muốn hoàn tất các sản phẩm không có vị trí?" : (
              <>Bạn chắc chắn muốn hoàn tất vị trí pick <Text style={{ color: SKY, fontWeight: "700" }}>{currentLocCode}</Text></>
            )}
          </Text>
          {remainItems > 0 && (
            <Text style={{ textAlign: "center", marginBottom: 8 }}>
              Hiện còn{" "}
              <Text style={{ color: RED, fontWeight: "800" }}>
                {String(remainItems).padStart(2, "0")} SKU
              </Text>{" "}
              chưa hoàn tất.
            </Text>
          )}
          {!isNoPosition && nextLocCode ? (
            <Text style={{ textAlign: "center" }}>
              Vị trí pick tiếp theo là <Text style={{ color: SKY, fontWeight: "700" }}>{nextLocCode}</Text>
            </Text>
          ) : null}
        </View>
      ),
      onOK: () => { doCompletePosition(); },
    });
  };

  const mapColors = (v: DialogVariant) => {
    switch (v) {
      case "error":
        return { useV2Style: true, titleBarColor: "#C62828", okButtonColor: "#C62828", cancelButtonColor: "#EDEFF2" };
      default:
        return { useV2Style: true, titleBarColor: GREEN, okButtonColor: GREEN, cancelButtonColor: "#EDEFF2" };
    }
  };

  const openScanBin = () => {
    openDialog({
      variant: "scanBin",
      title: "QUÉT MÃ THÙNG ĐÓNG HÀNG",
      okText: "HOÀN TẤT",
      closeText: "ĐÓNG",
      enableKeyboardShortcut: false,
      onOK: () => { doScanBin(); },
    });
  };

  const handleBinChange = (v: string) => {
    setBinCode(v);
    binCodeRef.current = v;
  };

const doScanBin = () => {
  const code = binCodeRef.current.trim();
  if (!code) return openError("Vui lòng nhập/scan mã thùng.");

  setSessionBin(code);
  saveSessionBin(code);
  setPreferSessionBin(true);

  setPendingCaseMask(code); 
  setBinCode(""); 
  binCodeRef.current = "";

  setRefreshing(true);
  fetchOrderPicking(code).finally(() => setRefreshing(false));
};



  useEffect(() => {
    if (totalRemainingSKU <= 0) {
      clearInputs();
    }
  }, [totalRemainingSKU, clearInputs]);

  const closeDialog = () => {
    setDlg(prev => ({ ...prev, show: false }));
  };

  useEffect(() => {
    const sel = items.find(i => i.id === selectedId);
    if (sel && sel.done && Number(sel.myPick ?? 0) <= 0) {
      setSelectedId(null);
    }
  }, [items, selectedId]);

  useEffect(() => {
    setPreferSessionBin(false);
  }, [selectedId]);


  useFocusEffect(
    React.useCallback(() => {
      const t = setTimeout(() => setShouldFocusBarcode(true), 80); 
      return () => {
        clearTimeout(t);
        setShouldFocusBarcode(false); 
      };
    }, [])
  );
useFocusEffect(
  React.useCallback(() => {
    const cached = loadSessionBin();
    if (cached) {
      setSessionBin(cached);
      setRefreshing(true);
      fetchOrderPicking(cached).finally(() => setRefreshing(false));
    }
    return undefined;
  }, [loadSessionBin])
);

  useEffect(() => {
    return () => {
      if (focusTimerRef.current) clearTimeout(focusTimerRef.current);
    };
  }, []);
  useFocusEffect(
    React.useCallback(() => {
      setImeEnabled(false);
      setTimeout(() => setShouldFocusBarcode(true), 80);
      return () => setShouldFocusBarcode(false);
    }, [])
  );
  const ts = () => new Date().toISOString().slice(11, 23);


  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }} edges={["bottom"]}>
      <CLoading loading={overlayLoading} />
      <View style={[st.wrap, { paddingBottom: footerH }]}>
        {/* TOP */}
        <OrderInfoSection
          orderBrief={orderBrief}
          isTinyW={isTinyW}
          showLeftLink={false}
          showRightLinks={false}
        />
        {/* MIDDLE */}
        <View style={st.middle}>
          <View style={st.section}>
            <View style={st.titleRow}>
              <Text style={st.sectionTitle2}>
                1. VỊ TRÍ HIỆN TẠI <Text style={st.Location}>{currentLocCode}</Text>
              </Text>
              <Text style={st.sectionTitle}>
                VỊ TRÍ TIẾP THEO <Text style={st.Location2}>{nextLocCode}</Text>
              </Text>
            </View>
          </View>

          <View style={st.listWrap}>
            <ScrollView ref={scrollRef} style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 10 }} keyboardShouldPersistTaps="handled" refreshControl={                      // 👈 thêm block này
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
              />
            }>
              {items.map((it, idx) => {
                const isSelected = it.id === selectedId;

                const clickable = Number(it.myPick ?? 0) > 0;

                const handleSelect = () => {
                  if (!clickable) return;
                  setUiMode("edit");
                  setSelectedId(it.id);
                  setBarcodeText(it.barcode ?? "");
                  const initQty = it.done ? String(it.myPick ?? 0) : (scanEach ? "1" : String(it.pick ?? 0));
                  setQty(initQty);
                };


                return (
                  <TouchableOpacity
                    key={it.id}
                    onLayout={(e) => rememberItemY(it.id, e.nativeEvent.layout.y)}
                    activeOpacity={clickable ? 0.8 : 1}
                    onPress={clickable ? handleSelect : undefined}
                    style={[
                      st.itemRow,
                      idx !== items.length - 1 && st.itemDivider,
                      isSelected && !it.done && { backgroundColor: "#36C8CF4D" },

                    ]}
                  >
                    <View style={{ flexDirection: "row", flex: 1 }}>

                      <TouchableOpacity onPress={() => setImageViewer({ visible: true, uri: it.img })} activeOpacity={0.9}>
                        <Image source={{ uri: it.img }} style={st.itemImg} />
                      </TouchableOpacity>
                      <View style={{ flex: 1 }}>
                        <Text style={st.itemName} numberOfLines={1} ellipsizeMode="tail">
                          {it.name}
                        </Text>

                        <Text style={st.itemBarcode} numberOfLines={1} ellipsizeMode="tail">
                          <Text>{it.barcode}</Text>
                          {it.caseMaskDisplay ? (
                            <>
                              <Text>{`  |  `}</Text>
                              <Text style={st.binLink}>{it.caseMaskDisplay}</Text>
                            </>
                          ) : null}
                        </Text>

                        <Text style={st.itemQtyLine} numberOfLines={1} ellipsizeMode="tail">
                          <Text style={st.metaLabelBlack}>SL|</Text>
                          <Text style={st.metaLabelRed}> đơn:</Text>
                          <Text style={st.metaNumRed}> {it.orderQty}</Text>
                          <Text>{`  |  `}</Text>
                          <Text style={st.metaLabelGreen}>đã pick:</Text>
                          <Text style={st.metaNumGreen}> {it.pickedQty}</Text>
                          <Text>{`  |  `}</Text>
                          <Text style={st.metaLabelOrange}>TÔI pick:</Text>
                          <Text style={st.metaNumYellow}> {it.myPick}</Text>
                        </Text>
                      </View>

                      <View style={st.itemRight}>
                        {it.done ? (
                          <View style={st.badgeDone}>
                            <Text style={st.badgeDoneText}>HOÀN TẤT</Text>
                          </View>
                        ) : (
                          <>
                            <View style={st.pickRow}>
                              <Text style={st.pickLabel}>PICK:</Text>
                              <Text style={st.pickNumber}>{it.pick ?? 0}</Text>
                            </View>

                            {/* CHỈ HIỆN KHI CÓ it.date */}
                            {it.date ? (
                              <View style={st.dateRow}>
                                <Text style={st.dateLabel}>Date:</Text>
                                <Text style={st.dateValue}>{it.date}</Text>
                              </View>
                            ) : null}
                          </>
                        )}

                      </View>
                    </View>
                  </TouchableOpacity>

                );
              })}
            </ScrollView>
          </View>

          {/* PICKING block */}
          {(current || pendingCaseMask) && (
            <View style={[st.section, { paddingBottom: 4 }]}>
              <View style={st.titleRow}>
                <Text style={st.sectionTitle2}>2. PICKING SẢN PHẨM</Text>
                <View style={st.switchRow}>
                  <CheckBox
                    value={scanEach}
                    onValueChange={(val) => {
                      setScanEach(val);
                      if (val) setQty("1");
                    }}
                  />
                  <Text style={st.graySmall}>Quét từng sản phẩm</Text>
                </View>
              </View>

              <View style={[st.currentSlot, showBinBanner && { paddingBottom: 28 }]}>
                {/* Có item đang chọn thì hiển thị card sản phẩm */}
                {current ? (
                  <View style={st.currentCard}>
                    <Image source={{ uri: current.img }} style={st.currentImg} />
                    <View style={{ flex: 1 }}>
                      <Text style={st.currentBarcode} numberOfLines={1} ellipsizeMode="tail">
                        {current.barcode}
                      </Text>
                      <Text style={[st.currentName, st.currentNameClamp]} numberOfLines={2} ellipsizeMode="tail">
                        {current.name}
                      </Text>
                    </View>
                    <View style={{ flexDirection: "row", alignItems: "flex-start" }}>
                      <View style={st.currentRight}>
                        <View style={st.pickRowNow}>
                          <Text style={st.pickLabelNow}>PICK:</Text>
                          <Text style={st.pickNumberNow}>{current.pick ?? 0}</Text>
                        </View>
                        <View style={st.dateRowNow}>
                          <Text style={st.dateLabelNow}>Date:</Text>
                          <Text style={st.dateValueNow}>{current.date ?? "-"}</Text>
                        </View>
                      </View>

                      {current?.remarkWarehouse ? (
                        <TouchableOpacity
                          onPress={handleShowRemark}
                          activeOpacity={0.85}
                          style={infoStyles.infoBtn}
                          hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
                        >
                          <Text style={infoStyles.infoTxt}>!</Text>
                        </TouchableOpacity>
                      ) : null}
                    </View>

                  </View>
                ) : null}

                            {showBinBanner ? (
                  <View style={st.binBanner}>
                    <Text style={st.binBannerText}>
                      ĐANG ĐÓNG THÙNG : <Text style={st.binBannerCode}>{sessionBin}</Text>
                    </Text>
                  </View>
                ) : null}

              </View>
            </View>
          )}
        </View>

        {/* FOOTER */}
        <View
          style={st.footer}
          onLayout={(e) => setFooterH(e.nativeEvent.layout.height)}
        >
          <View style={st.footerInputs}>
           <View
  style={[
    st.inputBox,
    { flex: 1, marginRight: 8 },
    !canScanBarcode && st.inputDisabled, 
  ]}
>
  <CCustomInput
    showSoftInputOnFocus={imeEnabled && canScanBarcode}
    editable={canScanBarcode}
    selectTextOnFocus={canScanBarcode}

    requestFocus={effectiveShouldFocusBarcode}
    isFocus={effectiveShouldFocusBarcode}
    value={barcodeText}
    onChangeValue={(v) => {
      if (!canScanBarcode) return;
      setBarcodeText(v);
      lastErrorBarcodeRef.current = null;
      setUiMode("pick");
    }}

    height={isTinyW ? 50 : 52}
    onBlurValue={handleBarcodeBlur}
    showScanButton
    label=""
    placeholder="Nhập hoặc quét mã SP"
  
  />

  {!canScanBarcode ? (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={openScanBin}
      style={StyleSheet.absoluteFillObject}
    />
  ) : (
    !imeEnabled && (
      <TouchableOpacity
        activeOpacity={1}
        onPress={() => {
          setImeEnabled(true);
          setShouldFocusBarcode(false);
          setTimeout(() => setShouldFocusBarcode(true), 0);
        }}
        style={StyleSheet.absoluteFillObject}
      />
    )
  )}
</View>

            <View style={[st.inputBox, { width: 100 }, (scanEach || !hasBarcode) && st.inputDisabled]}>
              <CCustomInput
                label=""
                placeholder="Số lượng"
                value={qty}
                onChangeValue={setQty}
                keyboardType="number-pad"
                editable={canEditQty}
                height={isTinyW ? 50 : 52}
                showScanButton={false}
                selectTextOnFocus
                colorText={Number(current?.myPick ?? 0) > 0 ? ORANGE : "#36C8CF"}
                textAlign="center"
              />
            </View>
          </View>

          {/* HÀNG 2: BUTTONS */}
          <View style={st.footerActions}>
            <TouchableOpacity
              style={[st.btn, st.btnOutline]}
              onPress={handleBack}
            >
              <Text style={[st.btnText, st.btnTextOutline]}>QUAY VỀ</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[st.btn, st.btnWarming]}
              onPress={openScanBin}
            >
              <Text style={[st.btnText, st.btnTextOutlines]}>QUÉT THÙNG</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[st.btn, st.btnPrimary, (dlg.show || overlayLoading || confirmingRef.current) && { opacity: 0.5 }]}
              disabled={dlg.show || overlayLoading || confirmingRef.current}
              onPress={() => {
                if (dlg.show || overlayLoading || confirmingRef.current) return;

                if (selectedId) {
                  if (!hasScannedBin(current)) {
                    openRequireBinError();
                    return;
                  }
              
                  if (uiMode === "edit") {
                    doConfirmEditQuantity();
                  } else {
                    doConfirm();
                  }
                } else {
                  openConfirmComplete();
                }
              }}
            >
              <Text style={[st.btnText, { color: "#fff" }]}>
                {selectedId ? "XÁC NHẬN SL" : "HOÀN TẤT VỊ TRÍ "}
              </Text>
            </TouchableOpacity>


          </View>
        </View>
      </View>
      <CDialog
        visible={dlg.show}
        onClose={closeDialog}
        title={dlg.title}
        okText={dlg.okText}
        closeText={dlg.closeText}
        showButtonClose={dlg.closeText !== undefined}
        enableKeyboardShortcut={!!dlg.enableKeyboardShortcut}
        {...mapColors(dlg.variant)}
        message={
          dlg.variant === "scanBin" ? (
            <CCustomInput
              label=""
              placeholder="Quét/nhập mã thùng đóng hàng"
              value={binCode}
              onChangeValue={handleBinChange}
              keyboardType="default"
              showSoftInputOnFocus
              requestFocus
              isFocus
              height={isTinyW ? 50 : 52}
              showScanButton={true}
            />
          ) : (
            dlg.message
          )
        }
        onPressOK={() => {
          if (dlg.onOK) {
            const next = dlg.onOK;
            closeDialog();         
            setTimeout(next, 0);   
          } else {
            closeDialog();
          }
        }}

      />
      <Modal
        visible={imageViewer.visible}
        transparent
        animationType="fade"
        onRequestClose={() => setImageViewer({ visible: false, uri: null })}
      >
        <StatusBar hidden />
        <View style={viewerStyles.backdrop}>
          <TouchableOpacity
            style={StyleSheet.absoluteFill}
            activeOpacity={1}
            onPress={() => setImageViewer({ visible: false, uri: null })}
          />
          <ScrollView
            style={{ flex: 1, width: "100%" }}
            contentContainerStyle={viewerStyles.center}
            minimumZoomScale={1}
            maximumZoomScale={4}
            showsHorizontalScrollIndicator={false}
            showsVerticalScrollIndicator={false}
          >
            <Image
              source={{ uri: imageViewer.uri ?? "" }}
              resizeMode="contain"
              style={viewerStyles.image}
            />
          </ScrollView>

          <TouchableOpacity
            onPress={() => setImageViewer({ visible: false, uri: null })}
            style={viewerStyles.closeBtn}
            hitSlop={{ top: 12, right: 12, bottom: 12, left: 12 }}
          >
            <Text style={viewerStyles.closeTxt}>✕</Text>
          </TouchableOpacity>
        </View>
      </Modal>

    </SafeAreaView>
  );
}
const viewerStyles = StyleSheet.create({ backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.95)" }, center: { flexGrow: 1, justifyContent: "center", alignItems: "center" }, image: { width: "100%", height: "100%" }, closeBtn: { position: "absolute", top: 14, right: 14, backgroundColor: "rgba(255,255,255,0.15)", borderRadius: 16, paddingHorizontal: 10, paddingVertical: 6, }, closeTxt: { color: "#fff", fontSize: 18, fontWeight: "600" }, });
const infoStyles = StyleSheet.create({
  infoBtn: {
    marginLeft: 8,
    marginTop: 2,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#FF9800",
    alignItems: "center",
    justifyContent: "center",
  },
  infoTxt: {
    color: "#fff",
    fontWeight: "800",
    lineHeight: 22,
  },
});
