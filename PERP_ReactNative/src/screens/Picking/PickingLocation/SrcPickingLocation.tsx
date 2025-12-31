//#region Imports
import CCustomInput from "@/shared/components/C-CustomInput/CCustomInput";
import CheckBox from "@react-native-community/checkbox";
import { useNavigation, CommonActions, useFocusEffect, } from "@react-navigation/native";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  ScrollView,
   FlatList,
  TouchableOpacity,
  Image,
  useWindowDimensions,
  BackHandler,
  RefreshControl,
  Modal,
  StatusBar,
  StyleSheet,
  Keyboard,
  Alert,
  TextInput,
  
} from "react-native";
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
import CDialog from "@/shared/components/C-Dialog/C-Dialog";
import BinBanner from "../shared/components/BinBanner";
import { useToast } from "@/shared/contexts/toast.context";
import { MPicking } from "../shared/models/M-Picking.model";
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
  const [boxQty, setBoxQty] = useState("");
  const [uiMode, setUiMode] = useState<UIMode>("pick");
  const [barcodeText, setBarcodeText] = useState("");
  const [footerH, setFooterH] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [busy, setBusy] = useState(false); 
  const overlayLoading = busy || refreshing; 
  const [focusBinInput, setFocusBinInput] = useState(false);
  const [focusQtyInput, setFocusQtyInput] = useState(false);

  const current = useMemo(() => items.find((i) => i.id === selectedId), [items, selectedId]);
  const [imageViewer, setImageViewer] = useState<{ visible: boolean; uri: string | null }>({visible: false,uri: null});
  const [shouldFocusBarcode, setShouldFocusBarcode] = useState(false);
  const [imeEnabled, setImeEnabled] = React.useState(false); 
  const { showToast } = useToast();

  const [sessionBin, setSessionBin] = useState<string | null>(null);
  const scrollRef = React.useRef<ScrollView>(null);
  const itemYRef = React.useRef<Record<string, number>>({});
  const focusTimerRef = React.useRef<NodeJS.Timeout | null>(null);
  const binCodeRef = React.useRef("");
  const confirmingRef = React.useRef(false); 
  const lastErrorBarcodeRef = React.useRef<string | null>(null);
  const caseMaskQtyRef = React.useRef<number>(0);
  const ORANGE = "#FF9800";
  const [qtyFocusKey, setQtyFocusKey] = useState(0);
  const qtyInputRef = useRef<TextInput>(null);
  const binScanTimerRef = useRef<NodeJS.Timeout | null>(null);
const stableId = (
  it: Partial<MPicking.PickStrategyDTO> | Partial<MPicking.Bin>
) => {
  const code = (it as any)?.Code;
  if (typeof code === "number" && code !== 0) return `C:${code}`;
  const z = Number((it as any)?.ZoneID ?? 0);
  const l = Number((it as any)?.LocationID ?? 0);
  return `ZL:${z}-${l}`;
};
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
const [binCode, setBinCode] = useState<string>("");
// ===== LASER SCAN BIN =====
const prevBinScanRef = React.useRef<string>("");

// độ dài tối thiểu của mã thùng (tuỳ loại thùng)
// ===== LASER BIN SCAN TRACKING =====
const lastBinInputAtRef = React.useRef<number>(0);
const lastBinLenRef = React.useRef<number>(0);
// ===== SCAN CONFIG =====
const MIN_BIN_CODE_LEN = 2;
const SCAN_INTERVAL = 200; // ms – QUAN TRỌNG (scanner thực tế cần >= 150)

// ===== SCAN TRACKING =====

// ===== PREVENT DOUBLE FOCUS =====
const blurLockRef = React.useRef<boolean>(false);


// ===== PREVENT DOUBLE BLUR =====

const [boxQtyDraft, setBoxQtyDraft] = useState<string>("1");

const [pendingCaseMask, setPendingCaseMask] = useState<string | null>(null);

const [preferSessionBin, setPreferSessionBin] = useState<boolean>(false);
const [binDraft, setBinDraft] = useState("");
const SESSION_BIN_CODE_KEY = `PICKING.SESSION_BIN.${SO}`;
const SESSION_BIN_QTY_KEY  = `PICKING.SESSION_BIN_QTY.${SO}`;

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
  const failAndStopS = (msg: string) => { endConfirm(); openError2(msg); };

  const bannerText = preferSessionBin
    ? (sessionBin ?? "")
    : (current?.caseMask ?? sessionBin ?? "");

const hasScannedBin = React.useCallback(
  (_: ItemRow | null = null) => !!normalizeCaseMask(sessionBin),
  [sessionBin]
);
  

 
  const SCROLL_PAD = 72; 
  const BIN_BANNER_HEIGHT = 26;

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

  const scanBinRef = React.useRef<{
  code: string;
  qty: string;
}>({
  code: "",
  qty: "",
});

const clearInputs = React.useCallback(() => {
  setSelectedId(null);
  setBarcodeText("");
  setQty("");
  setPendingCaseMask(null);

  setImeEnabled(false);
  Keyboard.dismiss();

  setShouldFocusBarcode(false);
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
  cur?: { Code?: number | null; LocationCode?: string }
) => {
  if (!cur?.LocationCode) return null;

  // 1. Bỏ NoPosition
  const filtered = (list || []).filter(
    x => Number(x?.Code) !== 0 && x?.LocationCode
  );

  // 2. SORT THEO LOCATION CODE (ALPHA + NUMBER)
  const sorted = [...filtered].sort(alphaNumCompareDTO);

  // 3. Tìm index hiện tại
  const curIdx = sorted.findIndex(
    x => normalizeKey(x.LocationCode) === normalizeKey(cur.LocationCode)
  );

  if (curIdx < 0) return null;

  // 4. ƯU TIÊN STATUS = 3 (đang pick)
  for (let i = curIdx + 1; i < sorted.length; i++) {
    if (Number(sorted[i]?.StatusID) === 3) return sorted[i];
  }

  // 5. FALLBACK STATUS = 0 (chưa pick)
  for (let i = curIdx + 1; i < sorted.length; i++) {
    if (Number(sorted[i]?.StatusID) === 0) return sorted[i];
  }

  return null;
};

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

  const caseMaskQtyDisplay = useMemo(() => {
  const n = Number(boxQty || 0);
  return n > 0 ? n : null;
}, [boxQty]);

  const caseTotalsRef = React.useRef<Record<string, Record<string, number>>>({});
  // helper: lấy giá trị đã pick cho item.id + case hiện tại (sessionBin)
const getPerCasePrev = (itemId: string | null, caseMask?: string | null) => {
  if (!itemId) return 0;
  const perLine = caseTotalsRef.current[itemId] ?? {};
  const cm = normalizeCaseMask(caseMask ?? sessionBin) ?? null;
  return cm ? (perLine[cm] ?? 0) : 0;
};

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
  if (!current) {
    setQty("");
    return;
  }

  if (scanEach) {
    // nếu có selectedId/current và scanEach -> preview = perCasePrev + 1
    const prev = getPerCasePrev(current.id, pendingCaseMask ?? sessionBin);
    setQty(String(Math.max(1, prev + 1)));
  } else {
    setQty(current.done ? String(current.myPick ?? 0) : String(current.pick ?? 0));
  }
}, [current, scanEach, sessionBin, pendingCaseMask]);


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

  const openDialog = (next: Partial<UIDialog>) =>
  setDlg({
    show: true,
    variant: next.variant ?? "error",
    title: next.title ?? "",
    message: next.message ?? "",
    okText: next.okText ?? "OK",
    closeText: next.closeText ?? undefined,
    enableKeyboardShortcut: next.enableKeyboardShortcut ?? false,
    onOK: next.onOK,
  });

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

const validateBeforeConfirm = (): string | null => {
  if (!selectedId) return "Chưa chọn sản phẩm.";

  if (!sessionBin) return "Bạn chưa quét mã thùng.";

  const qtyNum = Number(qty || 0);
  if (qtyNum < 0) return "Số lượng sản phẩm phải ≥ 0.";

  const boxQtyNum = caseMaskQtyRef.current;

  if (!Number.isFinite(boxQtyNum) || boxQtyNum <= 0) {
    return "Số lượng thùng phải lớn hơn 0.";
  }

  if (qtyNum > 0 && qtyNum < boxQtyNum) {
    return "Số lượng sản phẩm nhỏ hơn số lượng thùng.";
  }

  return null;
};


const isDivisibleOrZero = (qty: number, box: number) =>
  qty === 0 || qty % box === 0;

const doConfirm = async () => {
  if (confirmingRef.current) return;
  

    const validationMsg = validateBeforeConfirm();
  if (validationMsg) {
    openError(validationMsg);
    return;
  }
  beginConfirm();

  if (!selectedId) { endConfirm(); return; }

  const sel = items.find(i => i.id === selectedId);
  if (!sel) { endConfirm(); return; }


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

  // START: CHECK CASE MASK QUANTITY
 const remainBeforeConfirm = Math.max(0, qtyNumInput);  
const caseMaskQty = caseMaskQtyRef.current;
if (caseMaskQty <= 0) {
  return failAndStop("Chưa xác định số lượng thùng.");
}
if (caseMaskQty > 0 && remainBeforeConfirm > 0) {
  const mod = remainBeforeConfirm % caseMaskQty;


  if (!isDivisibleOrZero(remainBeforeConfirm, caseMaskQty)) {
  return failAndStop(
    `Số lượng (${remainBeforeConfirm}) không thể chia đều cho ${caseMaskQty} thùng.`
  );
}

}
//  END: CHECK CASE MASK QUANTITY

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
    CaseMaskQuantity: caseMaskQtyRef.current,
  };

  try {
const res = await APIUpdateOrderPicking.fetchData(dto);

//PHÒNG TRƯỜNG HỢP MẠNG LAG / RESPONSE KHÔNG HỢP LỆ
if (!res || typeof res.StatusCode !== "number") {
 return failAndStopS(
    res.ErrorString || "Xác nhận số lượng thất bại. Vui lòng thử lại."
  );
}
// SẢN PHẨM ĐÃ ĐÓNG Ở VỊ TRÍ KHÁC
if (res.StatusCode === 1) {
  endConfirm();
  openCaseMaskPositionConflict();
  return;
}
//CÁC LỖI KHÁC
if (res.StatusCode !== 0) {
  return failAndStop(
    res.ErrorString || "Xác nhận số lượng thất bại. Vui lòng thử lại."
  );
}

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
if (newRemainAll <= 0 && totalRemainingSKU - Math.max(0, sel.pick ?? 0) <= 0) {
  setSelectedId(null);
  setBarcodeText("");
}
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
      CaseMaskQuantity: Number(boxQty || 0),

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
const PICKING_LAST_CELL_KEY = `PICKING.LAST_CELL.${SO}`;

const goBackToMap = () => {
  if (SelectedStrategy) {
    zustandMMKVStorage.setItem(
      PICKING_LAST_CELL_KEY,
      JSON.stringify({
        Code: SelectedStrategy.Code,
        ZoneID: SelectedStrategy.ZoneID,
        LocationID: SelectedStrategy.LocationID,
        OrderBy: SelectedStrategy.OrderBy,
        LocationCode: SelectedStrategy.LocationCode,
      })
    );
  }

  zustandMMKVStorage.setItem("NEED_RELOAD_ORDER_MASTER", "1");

  navigation.dispatch(
    CommonActions.reset({
      index: 0,
      routes: [
        {
          name: ENUM_SCREEN_NAME.PICKING_MAP_SCREEN,
          params: { orderCode: SO },
        },
      ],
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
      const next = isManualMode
  ? findNextItemManual(list, cur)
  : findNextItemAuto(list, cur);

const nn = next
  ? (isManualMode
      ? findNextItemManual(list, next)
      : findNextItemAuto(list, next))
  : null;


      const noPosLeft = (list || [])
        .filter((x: any) => Number(x?.Code) === 0)
        .reduce((s: number, it: any) => s + (Number(it?.SKU ?? 0) || 0), 0);

if (!next || !next.Code || !next.LocationCode) {
  goBackToMap();
  return;
}

// ===== NAV STATE RULE (FINAL) =====
const curStatus = Number(cur?.StatusID ?? 0);
const nextStatus = Number(next?.StatusID ?? 0);

// ===== NAV STATE RULE (FINAL – KEEP ORIGINAL 0 CELL) =====
if (curStatus === 3 && nextStatus === 0) {
  zustandMMKVStorage.setItem(
    `PICKING.NAV_STATE.${SO}`,
    JSON.stringify({
      afterDone: stableId(next), // select cell status 0 mới
    })
  );
}

// → beforeNav (cell 0 ban đầu) vẫn còn nguyên



// ===== NAVIGATE TO NEXT LOCATION =====
goToNextHard({
  Code: next.Code,
  SO,
  LocationCode: next.LocationCode.toString().trim(),
  ZoneID: next.ZoneID ?? null,
  LocationID: next.LocationID ?? null,
  SelectedStrategy: next,

  NextLocationCode: nn?.LocationCode ?? null,
  NextCode: nn?.Code ?? null,
  NextZoneID: nn?.ZoneID ?? null,
  NextLocationID: nn?.LocationID ?? null,
});
return;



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
  const caseMask =
      typeof caseMaskOverride === "string"
        ? normalizeCaseMask(caseMaskOverride)
        : normalizeCaseMask(sessionBin);

    const payload = compact({
      Code,
      SO,
      CaseMask: caseMask,
    });;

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

        let caseMaskDisplay: string | undefined = undefined;

      if (listCaseMask.length >= 2) {
        caseMaskDisplay = `${listCaseMask.length} thùng`;
      } else if (listCaseMask.length === 1) {
        caseMaskDisplay = listCaseMask[0];
      } else {
        caseMaskDisplay = undefined;  
      }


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
            console.log("FETCH ORDER PICKING", {
  override: caseMaskOverride,
  sessionBin,
  final: caseMask,
});

try {
  const newCaseTotals: Record<string, Record<string, number>> = {};

  mapped.forEach((m) => {
    const id = m.id;
    const caseMask = m.caseMask ?? null;
    const qty = Math.max(0, Number(m.myPick ?? 0)); // 'myPick' đang map từ server (số đã pick trên line)
    // nếu server trả về caseMask cho dòng và số đã pick cho line > 0,
    // chúng ta gán per-case total cho case hiện tại bằng giá trị server cung cấp.
    if (caseMask) {
      const perLine = newCaseTotals[id] ||= {};
      // **LƯU Ý**: nếu server trả 'myPick' là tổng cho line (gộp nhiều case),
      // việc gán toàn bộ vào case hiện tại vẫn tốt cho hành vi scan-each theo sessionBin:
      // khi sessionBin đang dùng, ta muốn biết đã pick bao nhiêu trên case này.
      perLine[caseMask] = qty;
    }
  });

  // Merged vào caseTotalsRef hiện tại (không override các case khác)
  Object.keys(newCaseTotals).forEach((id) => {
    const perLine = caseTotalsRef.current[id] ||= {};
    Object.assign(perLine, newCaseTotals[id]);
    caseTotalsRef.current[id] = perLine;
  });
} catch (err) {
  // không fatal — chỉ log để debug
  console.warn("[fetchOrderPicking] sync caseTotals failed:", err);
}

// rồi tiếp tục setItems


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
  onOK: () => {
  closeDialog();                 
  setTimeout(() => {
    openScanBin();              
  }, 0);
}
    });

  const openCaseMaskPositionConflict = () =>
    openDialog({
      variant: "error",
    title: "SAI VỊ TRÍ ĐÓNG THÙNG",
    okText: "QUÉT THÙNG KHÁC",    
    closeText: "ĐÓNG",
    enableKeyboardShortcut: false,
      message: (
        <View>
          <Text style={{ textAlign: "center", marginBottom: 8 }}>
            Sản phẩm đã thuộc mã thùng:
          </Text>

          <Text style={{ textAlign: "center", fontWeight: "700", marginBottom: 8 }}>
            {sessionBin}
          </Text>

          <Text style={{ textAlign: "center", marginBottom: 8 }}>
            nhưng hiện đang được đóng ở <Text style={{ fontWeight: "700" }}>vị trí khác</Text>.
          </Text>

          <Text style={{ textAlign: "center" }}>
            Vui lòng kiểm tra lại vị trí đóng hàng trước khi tiếp tục.
          </Text>
        </View>
    ),
  onOK: () => {
  closeDialog();                 
  setTimeout(() => {
    openScanBin();              
  }, 0);
}

  });

  const openError = (msg: string) =>
    openDialog({
      variant: "error",
      title: "LỖI ",
      okText: "QUÉT LẠI",
      closeText: "ĐÓNG",
      enableKeyboardShortcut: false,
      message: (
        <View>
          <Text style={{ textAlign: "center", marginBottom: 10 }}>{msg}</Text>
          <Text style={{ textAlign: "center" }}>Vui lòng kiểm tra lại</Text>
        </View>
      ),
  onOK: () => {
  closeDialog();                 
  setTimeout(() => {
    openScanBin();              
  }, 0);
}
    });
const openError2 = (msg: string) =>
  openDialog({
    variant: "error",
    title: "LỖI ",
    okText: "ĐÓNG",
    closeText: undefined,   // <===== GIẢI QUYẾT LỖI
    enableKeyboardShortcut: false,
    message: (
      <View>
        <Text style={{ textAlign: "center", marginBottom: 10 }}>{msg}</Text>
        <Text style={{ textAlign: "center" }}>Vui lòng kiểm tra lại</Text>
      </View>
    ),
    onOK: () => {
      closeDialog();
    },
  });
  const lastInputAtRef = React.useRef(0);
const binIdleTimerRef = React.useRef<NodeJS.Timeout | null>(null);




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
  blurLockRef.current = false;

  scanBinRef.current = { code: sessionBin ?? "", qty: "1" };

  setBinDraft(sessionBin ?? "");   
  setBoxQtyDraft("1");

  setFocusQtyInput(false);
  setFocusBinInput(false);

  openDialog({ variant: "scanBin", title: "QUÉT MÃ THÙNG ĐÓNG HÀNG", okText: "HOÀN TẤT", closeText: "ĐÓNG", message: null, onOK: commitScanBin });

  requestAnimationFrame(() => setFocusBinInput(true));
};

const moveToQtyAfterScan = () => {
  const code = scanBinRef.current.code?.trim();
  if (!code || code.length < 2) return;
setFocusBinInput(false);
  // reset focus qty
  setFocusQtyInput(false);

  requestAnimationFrame(() => {
    setQtyFocusKey(k => k + 1);

    setTimeout(() => {
      setFocusQtyInput(true);
    }, 50);
  });
};


const commitScanBin = async () => {
  const codeRaw = scanBinRef.current.code?.trim();
  const qtyNum = parseInt(scanBinRef.current.qty ?? "1", 10);

  caseMaskQtyRef.current = qtyNum;

  setSessionBin(codeRaw);
  setBoxQty(String(qtyNum));

  zustandMMKVStorage.setItem(SESSION_BIN_KEY, codeRaw);
  zustandMMKVStorage.setItem(SESSION_BIN_QTY_KEY, String(qtyNum));

  closeDialog();

  setRefreshing(true);
  await fetchOrderPicking(codeRaw);
  setRefreshing(false);
};



  useEffect(() => {
    return () => {
      if (binIdleTimerRef.current) clearTimeout(binIdleTimerRef.current);
      };
    }, []);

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
    const cachedBin = loadSessionBin();
    const rawQty = zustandMMKVStorage.getItem(SESSION_BIN_QTY_KEY);
    const qty = Number(rawQty || 0);

    if (cachedBin) {
      setSessionBin(cachedBin);

      if (qty > 0) {
        caseMaskQtyRef.current = qty;
        setBoxQty(String(qty));
      }

      setRefreshing(true);
      fetchOrderPicking(cachedBin).finally(() => setRefreshing(false));
    }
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

useEffect(() => {
  return () => {
    if (binIdleTimerRef.current) {
      clearTimeout(binIdleTimerRef.current);
    }
  };
}, []);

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
           <ScrollView
  ref={scrollRef}
  style={{ flex: 1 }}
  contentContainerStyle={{
    paddingHorizontal: 10,
    paddingBottom: showBinBanner
      ? BIN_BANNER_HEIGHT + 8
      : 8,
  }}
  keyboardShouldPersistTaps="handled"
  refreshControl={
    <RefreshControl
      refreshing={refreshing}
      onRefresh={onRefresh}
    />
  }
>

              {items.map((it, idx) => {
                const isSelected = it.id === selectedId;

      const clickable = scanEach ? true : Number(it.myPick ?? 0) > 0;

const handleSelect = () => {
  if (!scanEach && !clickable) return;

  // nếu scanEach thì giữ uiMode="pick" để dùng doConfirm (INC)
  setUiMode(scanEach ? "pick" : "edit");
  setSelectedId(it.id);
  setBarcodeText(it.barcode ?? "");

  // nếu scanEach: hiển thị preview = perCasePrev + 1 (nếu có case hiện tại)
  if (scanEach) {
    const prev = getPerCasePrev(it.id, pendingCaseMask ?? sessionBin);
    setQty(String(Math.max(1, prev + 1))); // đảm bảo ít nhất 1 để rõ hành vi
  } else {
    const initQty = it.done ? String(it.myPick ?? 0) : String(it.pick ?? 0);
    setQty(initQty);
  }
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

                      <TouchableOpacity
  disabled={!it.img}
  activeOpacity={it.img ? 0.9 : 1}
  onPress={() => {
    if (!it.img) return;
    setImageViewer({ visible: true, uri: it.img });
  }}
>

                        {it.img ? (
  <Image source={{ uri: it.img }} style={st.itemImg} />
) : (
  <View style={[st.itemImg, { backgroundColor: "#EEE", justifyContent: "center", alignItems: "center" }]}>
    <Text style={{ fontSize: 10, color: "#999" }}>NO IMAGE</Text>
  </View>
)}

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

 

              </View>
            

            </View>
            
          )}
            {showBinBanner && (
  <View style={[st.section, { paddingTop: 4 }]}>
    <BinBanner
      sessionBin={sessionBin}
      boxQty={Number(boxQty || 0)}
      style={st.binBanner}
      textStyle={st.binBannerText}
      codeStyle={st.binBannerCode}
    />
  </View>
)}
        </View>

        {/* FOOTER */}
        <View
          style={st.footer}
          onLayout={(e) => setFooterH(e.nativeEvent.layout.height)}
        >
        <View style={st.footerInputs}>

  {/* Input barcode */}
  <View
    style={[
      st.inputBox,
      { flex: 1, marginRight: 8 },
      !canScanBarcode && st.inputDisabled,
    ]}
  >
    <CCustomInput
                showSoftInputOnFocus={imeEnabled}       
                selectTextOnFocus
                requestFocus={shouldFocusBarcode}
                isFocus={shouldFocusBarcode}
                value={barcodeText}
                onChangeValue={setBarcodeText}
                height={isTinyW ? 50 : 52}
                onBlurValue={setBarcodeText}
                showScanButton
                label=""
                editable={canScanBarcode} 
                 placeholder={
    canScanBarcode
      ? "Nhập hoặc quét mã sản phẩm"
      : "Vui lòng quét mã thùng trước"
  }
              />
              {!imeEnabled && canScanBarcode && (
    <TouchableOpacity
      activeOpacity={1}
      onPress={() => {
        setImeEnabled(true);                 // bật IME cho lần sau
        // kích hoạt lại focus để mở bàn phím ngay sau tap đầu tiên
        setShouldFocusBarcode(false);
        setTimeout(() => setShouldFocusBarcode(true), 0);
      }}
      style={StyleSheet.absoluteFillObject}
    />
  )}
  </View>

  {/* Input số lượng */}
  <View style={[st.inputBox, { width: 60 }, (scanEach || !hasBarcode) && st.inputDisabled]}>
    <CCustomInput
      label=""
      placeholder="SL"
      value={qty}
      onChangeValue={setQty}
      keyboardType="number-pad"
      editable={!scanEach && canEditQty}
      height={isTinyW ? 30 : 52}
      showScanButton={false}
      selectTextOnFocus={!scanEach}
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
          {imageViewer.uri ? (
  <Image
    source={{ uri: imageViewer.uri }}
    resizeMode="contain"
    style={viewerStyles.image}
  />
) : null}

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
<CDialog
  visible={dlg.show}
  title={dlg.title}
  okText={dlg.okText}
  closeText={dlg.closeText}
  onPressOK={() => {
    if (dlg.variant === "scanBin") {
      commitScanBin();
      return;
    }
    if (dlg.variant === "confirmComplete") {
      doCompletePosition();
      return;
    }
    dlg.onOK?.();
  }}
  onClose={closeDialog}
  enableKeyboardShortcut={dlg.enableKeyboardShortcut}
  useV2Style={true}
  titleBarColor={mapColors(dlg.variant).titleBarColor}
  okButtonColor={mapColors(dlg.variant).okButtonColor}
  cancelButtonColor={mapColors(dlg.variant).cancelButtonColor}
  message={
    dlg.variant === "scanBin" ? (
      <>
        {/* MÃ THÙNG */}

<CCustomInput
  label="Mã thùng"
  value={binDraft}
  selectTextOnFocus
  requestFocus={focusBinInput}
  showScanButton
  placeholder="Nhập hoặc quét mã thùng"

  onChangeValue={(v) => {
    const val = normalizeBarcode(v);
    setBinDraft(val);
    scanBinRef.current.code = val;
  }}

onSubmitEditing={() => {
  console.log(" SUBMIT FROM SCANNER");

  setFocusBinInput(false); // blur BIN

  setTimeout(() => {
    moveToQtyAfterScan();
  }, 120); 
}}


  onBlurValue={(v) => {
    const val = normalizeBarcode(v ?? binDraft);
    setBinDraft(val);
    scanBinRef.current.code = val;
  }}
/>



        <View style={{ marginTop: 12 }}>
          {/* SỐ LƯỢNG THÙNG */}
         <CCustomInput
          key={`qty-${qtyFocusKey}`}
          label="Số lượng thùng"
          value={boxQtyDraft}
          selectTextOnFocus
          keyboardType="number-pad"
          textAlign="center"
          placeholder="SLT"
          // isFocus={focusQtyInput}
          requestFocus={focusQtyInput}
          onChangeValue={(v) => {
          setBoxQtyDraft(v);
          scanBinRef.current.qty = v;
          }}
        />
        </View>
      </>
    ) : (
      dlg.message
    )
  }
/>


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
