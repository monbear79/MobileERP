
// SrcPickingLocation.tsx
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
import Validator from "@/shared/utils/dataValidate";
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum";
import PickingOrderHeader from "../shared/components/PickingOrderHeader";
import OrderInfoSection from "../shared/components/PickingOrderHeader";
import CLoading from "@/shared/components/C-Loading/C-Loading";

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

export default function SrcPickingLocation() {
  const navigation = useNavigation<any>();
  const [items, setItems] = useState<ItemRow[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [scanEach, setScanEach] = useState(false);
  const [qty, setQty] = useState("");

  const functionCache = zustandMMKVStorage.getItem(ENUM_FUNCTION_NAME.PICKING_FUNCTION);
  const apiFunction = useApiFunction(functionCache);
  const APIGetListOrderPicking = apiFunction.GetListOrderPicking();
  const UpdatePickStrategyStatus = apiFunction.UpdatePickStrategyStatus();
  const APIGetListPickStrategy = apiFunction.GetListPickStrategy();
  const APIUpdateOrderPicking = apiFunction.UpdateOrderPicking();

  const [barcodeText, setBarcodeText] = useState("");
  const [footerH, setFooterH] = useState(0);
  const [isFocusLocation] = useState(false);
  const [isFocusShelfPosition] = useState(false);
  const { width } = useWindowDimensions();
  const isTinyW = width < 360;
  const [binCode, setBinCode] = useState("");
  const binCodeRef = React.useRef("");
  const route = useRoute<any>();
  const [pendingCaseMask, setPendingCaseMask] = useState<string | null>(null);
  const current = useMemo(() => items.find((i) => i.id === selectedId), [items, selectedId]);
  const [refreshing, setRefreshing] = useState(false);
  const [imageViewer, setImageViewer] = useState<{ visible: boolean; uri: string | null }>({
    visible: false,
    uri: null
  });
  const [shouldFocusBarcode, setShouldFocusBarcode] = useState(false);
  const focusTimerRef = React.useRef<NodeJS.Timeout | null>(null);
  const [imeEnabled, setImeEnabled] = React.useState(false); // IME = keyboard

const refocusBarcodeInput = React.useCallback(() => {
  // tắt trước để requestFocus nhận edge-case “đã true rồi”
  setShouldFocusBarcode(false);
  if (focusTimerRef.current) clearTimeout(focusTimerRef.current);
  focusTimerRef.current = setTimeout(() => {
    setShouldFocusBarcode(true); // bật lại -> CCustomInput sẽ focus
  }, 40);
}, []);

  const [busy, setBusy] = useState(false); // NEW
  const overlayLoading = busy || refreshing; // NEW
    // GIỮ thùng đã quét cho cả phiên (không mất sau confirm)
  const [sessionBin, setSessionBin] = useState<string | null>(null);
  const [preferSessionBin, setPreferSessionBin] = useState(false);

  const showBinBanner = !!(current?.caseMask || sessionBin);
  const bannerText = preferSessionBin
  ? (sessionBin ?? "")
  : (current?.caseMask ?? sessionBin ?? "");
  // Sau khi doConfirm thành công → banner ưu tiên hiển thị sessionBin

  const hasScannedBin = React.useCallback(
    (it?: ItemRow | null) => {
      const code = (it?.caseMask ?? "").trim();
      return code.length > 0;
    },
    []
  );

  // phía trên component state
  const scrollRef = React.useRef<ScrollView>(null);
  const itemYRef = React.useRef<Record<string, number>>({});
  const SCROLL_PAD = 72; // đẩy lên trên 1 khoảng cho dễ nhìn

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

  const {
    Code,
    SO,
    LocationCode: routeLocationCode,
    NextLocationCode: routeNextLocationCode,
    ZoneID,
    LocationID,
    NextCode,
    NextZoneID,
    NextLocationID,
    SelectedStrategy,
    NoPosition
  } = (route?.params ?? {}) as RouteParams;
  const isNoPosition = !!(NoPosition || Number(SelectedStrategy?.Code) === 0 || Code === null);

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    try {
      await fetchOrderPicking();
      // gọi lại API lấy list
    } finally {
      setRefreshing(false);
      setTimeout(scrollSelectedIntoView, 0); // cuộn tới item đang chọn (nếu có)
    }
  }, [scrollSelectedIntoView]);

  const currentLocCode = useMemo(
    () => (routeLocationCode?.toString().trim() ? routeLocationCode!.toString().trim() : "—"),
    [routeLocationCode]
  );
  const nextLocCode = useMemo(
    () => (routeNextLocationCode?.toString().trim() ? routeNextLocationCode!.toString().trim() : ""),
    [routeNextLocationCode]
  );
// helper: lấy số ở đầu chuỗi (nếu có), ví dụ "12 ABC" -> 12; "ABC" -> NaN
const leadingNumber = (s: string): number => {
  const m = (s ?? "").trim().match(/^(\d+(?:[.,]\d+)*)/); // hỗ trợ "1,000" hoặc "12.5"
  if (!m) return NaN;
  // bỏ dấu phẩy chấm ngăn cách nghìn
  const norm = m[1].replace(/[.,](?=\d{3}\b)/g, "");
  const num = Number(norm.replace(",", "."));
  return Number.isFinite(num) ? num : NaN;
};

const collatorVI = new Intl.Collator("vi", { sensitivity: "base", numeric: false });

const sortForUI = (list: ItemRow[]) => {
  return [...list].sort((a, b) => {
    // 1) chưa hoàn tất trước, hoàn tất sau
    const ad = a.done ? 1 : 0;
    const bd = b.done ? 1 : 0;
    if (ad !== bd) return ad - bd;

    // 2) sort theo số đầu tên (tăng dần). Có số đứng trước không số
    const an = leadingNumber(a.name);
    const bn = leadingNumber(b.name);
    const aHas = Number.isFinite(an);
    const bHas = Number.isFinite(bn);

    if (aHas && bHas) {
      if (an !== bn) return an - bn; // ASC theo số
      // nếu cùng số -> so tiếp phần tên (ASC)
      const nameCmp = collatorVI.compare(a.name ?? "", b.name ?? "");
      if (nameCmp !== 0) return nameCmp;
    } else if (aHas !== bHas) {
      return aHas ? -1 : 1; // có số đứng trước
    } else {
      // cả hai không có số -> sort alphabet tăng dần
      const nameCmp = collatorVI.compare(a.name ?? "", b.name ?? "");
      if (nameCmp !== 0) return nameCmp;
    }

    // 3) tie-breaker: giữ thứ tự gốc ổn định
    return (a._pos ?? 0) - (b._pos ?? 0);
  });
};



  const totalRemainingSKU = useMemo(
    () => items.filter(i => !i.done).reduce((sum, it) => sum + Math.max(0, it.pick ?? 0), 0),
    [items]
  );
  const remainingItemCount = useMemo(
    () => items.filter(i => !i.done).length,
    [items]
  );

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

  // trước đây: cur: { ZoneID?: number; LocationID?: number; OrderBy?: number }
  const findNextItem = (
    list: any[],
    cur?: { ZoneID?: number; LocationID?: number; OrderBy?: number } | null
  ) => {
    if (!cur) return null;

    const sorted = (list || [])
      .filter((x: any) => x.Code !== 0)
      .sort((a: any, b: any) => (a?.OrderBy ?? 0) - (b?.OrderBy ?? 0));

    const curIdx = sorted.findIndex((x: any) =>
      x.ZoneID === cur.ZoneID &&
      (x.LocationID ?? 0) === (cur.LocationID ?? 0) &&
      (x.OrderBy ?? 0) === (cur.OrderBy ?? 0)
    );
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


  const orderBrief: OrderBrief = loadOrderBriefFromCache(SO);
const buildPickStrategy = (): PickStrategyDTO => {
  const staffId = zustandMMKVStorage.getItem("STAFF_ID");
  return compact({
    Code: typeof Code === "number" ? Code : (Number(SelectedStrategy?.Code) || 0),
    SO,
    ZoneID,
    LocationID,
    StaffID: staffId ? Number(staffId) : undefined,
    OrderBy: SelectedStrategy?.OrderBy,
    StatusID: SelectedStrategy?.StatusID,
    StatusName: SelectedStrategy?.StatusName,
    ZoneCode: SelectedStrategy?.ZoneCode,
    ZoneName: SelectedStrategy?.ZoneName,
    SKU: SelectedStrategy?.SKU,
    CreatedBy: SelectedStrategy?.CreatedBy,
    CreatedTime: SelectedStrategy?.CreatedTime,
    LastModifiedBy: SelectedStrategy?.LastModifiedBy,
    LastModifiedTime: SelectedStrategy?.LastModifiedTime,
  });
};
  // Đặt cạnh normalizeBarcode
const normalizeKey = (raw: string) =>
  (raw || "")
    .replace(/[\u200B-\u200D\u2060]/g, "") // zero-width
    .replace(/\s+/g, "")                   // bỏ tất cả khoảng trắng nội bộ
    .trim()
    .toUpperCase();

  const normalizeBarcode = (raw: string) =>
    (raw || "").replace(/[\u200B-\u200D\u2060]/g, "").replace(/\r?\n/g, "").replace(/\t/g, "").trim();
  const formatDateNoPad = (value: string | number | Date): string => {
    const d = new Date(value);
    if (isNaN(d.getTime())) return "";
    const day = d.getDate();           // 1..31 (không pad)
    const month = d.getMonth() + 1;    // 1..12 (không pad)
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  };

useEffect(() => {
  const textRaw = normalizeBarcode(barcodeText);
  const text = textRaw.toUpperCase();

  if (!text) {
    setSelectedId(null);
    setQty("");
    return;
  }

  // 1) Ưu tiên barcode
  const hitByBarcode = items.find(
    i => normalizeKey(i.barcode) === normalizeKey(text)
  );

  let hit: ItemRow | undefined = hitByBarcode;

  // 2) Nếu không có, thử Poscode (ẩn nhưng vẫn search)
  if (!hit) {
    const normText = normalizeKey(text);
    const candidates = items.filter(i => normalizeKey(i.posCode ?? "") === normText);

    // Ưu tiên chưa done, sau đó giữ thứ tự UI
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



// Lưu thùng theo từng SO để không lẫn giữa các đơn
const SESSION_BIN_KEY = React.useMemo(
  () => `PICKING.SESSION_BIN.${SO}`,
  [SO]
);
const saveSessionBin = React.useCallback((v: string | null) => {
  // MMKV không có removeItem? -> set "" coi như xóa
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

  const compact = (o: Record<string, any>) =>
  Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== null));
  // đặt cạnh các hooks khác

const clearEntryInputs = React.useCallback(() => {
  setQty("");
  setBarcodeText("");

  // 🔒 Không tự bật bàn phím sau khi xác nhận
  setImeEnabled(false);           // showSoftInputOnFocus = false
  Keyboard.dismiss();             // đóng IME nếu đang mở

  // refocus chỉ để hiện caret (không mở IME)
  setShouldFocusBarcode(false);
  requestAnimationFrame(() => setShouldFocusBarcode(true));
}, []);


const doConfirm = async () => {
  if (!selectedId) return;

  const sel = items.find(i => i.id === selectedId);
  if (!sel) return;

  // Tổng cần pick của SKU (toàn đơn)
  const orderQty = Math.max(0, sel.orderQty ?? 0);

  // "Đã pick" toàn SKU hiện tại (đang hiển thị ở UI)
  const totalPickedAll = Math.max(0, sel.pickedQty ?? 0);

  // Số đã pick ở chính dòng (line) hiện tại
  const lineQtyNow = Math.max(0, sel.myPick ?? 0);

  // Đã pick ở các dòng khác = tổng toàn SKU - line hiện tại
  const pickedOtherLines = Math.max(0, totalPickedAll - lineQtyNow);

  // Trần tối đa line này có thể có, để không vượt Confirmed của toàn SKU
  const maxLineQty = Math.max(0, orderQty - pickedOtherLines);

  const qtyNumInput = Math.max(0, parseInt(qty || "0", 10) || 0);

  // ❗Validate: khi item CHƯA DONE & ĐANG NHẬP TAY, không cho vượt RemainQuantity (pick)
  if (!sel.done && !scanEach) {
    const remain = Math.max(0, sel.pick ?? 0); // RemainQuantity toàn SKU đang còn
    if (qtyNumInput > remain) {
      openError(`Số lượng nhập (${qtyNumInput}) lớn hơn SL còn lại (${remain}).`);
      return;
    }
  }

  let newLineQty = lineQtyNow; // tổng mới của line sau confirm

  if (sel.done || (sel.pick ?? 0) === 0) {
    // Dòng đã hoàn tất (remain = 0): coi input là TỔNG mới của line, nhưng vẫn không vượt trần
    newLineQty = Math.min(qtyNumInput, maxLineQty);
  } else {
    // Dòng CHƯA hoàn tất
    if (scanEach) {
      // Quét từng cái: +1 cho line, nhưng không vượt trần
      if (maxLineQty <= lineQtyNow) {
        openError("SKU này đã đủ số lượng.");
        return;
      }
      newLineQty = Math.min(lineQtyNow + 1, maxLineQty);
    } else {
      // Nhập tay: tăng thêm
      const inc = qtyNumInput;
      if (inc <= 0) {
        openError("Vui lòng nhập số lượng hợp lệ.");
        return;
      }
      newLineQty = Math.min(lineQtyNow + inc, maxLineQty);
    }
  }

  // Không thay đổi gì -> không gọi API
  if (newLineQty === lineQtyNow) {
    openError("Số lượng không thay đổi hoặc đã đủ.");
    return;
  }

  // Tính lại tổng toàn SKU & remain toàn SKU theo line mới
  const newTotalPickedAll = pickedOtherLines + newLineQty;
  const newRemainAll = Math.max(0, orderQty - newTotalPickedAll);

  // Payload: Quantity là TỔNG của CHÍNH DÒNG
  const dto = {
    Code: sel.pickingCode!,
    COProduct: sel.coProduct!,
    Barcode: sel.barcode || undefined,
    ProductName: sel.name || undefined,
    CaseMask: sel.caseMask ?? null,
    PickStrategy: getPickStrategyId(),
    SO,
    Quantity: newLineQty,              // tổng của line
    PickedQuantity: newTotalPickedAll, // tổng đã pick toàn SKU
    ConfirmedQuantity: orderQty,
    RemainQuantity: newRemainAll,
  };

  try {
    const res: any = await APIUpdateOrderPicking.fetchData(dto);

    const wasDone = !!sel.done;

    // Cập nhật local ngay để phản hồi nhanh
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

      // Auto-jump nếu lần này MỚI hoàn tất
      if (newRemainAll <= 0 && !wasDone) {
        const curIdx = prev.findIndex(i => i.id === selectedId);
        const candidates = next.slice(curIdx + 1).concat(next.slice(0, curIdx + 1));
        const nxt = candidates.find(i => !i.done) ?? null;
        setSelectedId(nxt?.id ?? null);
        if (nxt) setBarcodeText(nxt.barcode ?? "");
      }
      return next;
    });

    if (res?.StatusCode !== 0) {
      openError(res?.ErrorString ?? "Xác nhận số lượng thất bại.");
      return;
    }

    // Dọn input, refetch để đồng bộ
    clearEntryInputs();
    setRefreshing(true);
    await fetchOrderPicking();
    setRefreshing(false);
    setTimeout(scrollSelectedIntoView, 0);
  } catch (e: any) {
    openError(e?.message ?? "Không thể xác nhận số lượng.");
  }
};

const getPickStrategyId = () => {
  // ưu tiên Code từ route; fallback SelectedStrategy.Code; NoPosition => 0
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

  const doCompletePosition = async () => {
    const remainQty = Math.max(0, totalRemainingSKU);
    const statusId = remainQty === 0 ? 2 : 3; // 2=done, 3=partial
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

      const cur = { ZoneID, LocationID, OrderBy: SelectedStrategy?.OrderBy };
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


  const fetchOrderPicking = async () => {
    try {
      const payload = { Code, SO };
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

        const rawDate = it?.DateMin ?? it?.date ?? it?.Date ?? null;
        const uiDate = rawDate ? formatDateNoPad(rawDate) : "";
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
          date: uiDate,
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
    // đợi layout tính xong 1 nhịp rồi cuộn
    const t = setTimeout(scrollSelectedIntoView, 0);
    return () => clearTimeout(t);
  }, [selectedId, items.length, scrollSelectedIntoView]);

  useEffect(() => {
    fetchOrderPicking();
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

  const handleToggleScanEach = (val: boolean) => {
    setScanEach(val);
    setQty(val ? "1" : String(current?.pick ?? 0));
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

  if (selectedId) {
    setItems(prev => prev.map(i => (i.id === selectedId ? { ...i, caseMask: code } : i)));
  } else {
    setPendingCaseMask(null);
  }
  setBinCode("");
  binCodeRef.current = "";
};



useEffect(() => {
  if (!selectedId || !sessionBin) return;
  const sel = items.find(i => i.id === selectedId);
  if (!sel) return;
  if (!sel.caseMask || !sel.caseMask.trim()) {
    setItems(prev => prev.map(i => (i.id === selectedId ? { ...i, caseMask: sessionBin } : i)));
  }
}, [selectedId, sessionBin, items]);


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
    // Chỉ huỷ chọn khi đã hoàn tất VÀ tôi pick không còn gì
    if (sel && sel.done && Number(sel.myPick ?? 0) <= 0) {
      setSelectedId(null);
    }
  }, [items, selectedId]);
  
  useEffect(() => {
    // mỗi lần đổi item đang chọn → tắt ưu tiên session (trở lại quy tắc “item > session”)
    setPreferSessionBin(false);
  }, [selectedId]);


  useFocusEffect(
    React.useCallback(() => {
      const t = setTimeout(() => setShouldFocusBarcode(true), 80); // đợi layout xong 1 nhịp
      return () => {
        clearTimeout(t);
        setShouldFocusBarcode(false); // rời màn thì tắt
      };
    }, [])
  );
useFocusEffect(
  React.useCallback(() => {
    const cached = loadSessionBin();
    if (cached) setSessionBin(cached);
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
    // Vào màn: focus để có caret nhưng không mở IME (Android)
    setImeEnabled(false);
    setTimeout(() => setShouldFocusBarcode(true), 80);
    return () => setShouldFocusBarcode(false);
  }, [])
);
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
                  setSelectedId(it.id);
                  setBarcodeText(it.barcode ?? "");
                  const initQty = it.done
                    ? String(it.myPick ?? 0)
                    : (scanEach ? "1" : String(it.pick ?? 0));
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
          {/* PICKING block — hiện khi có item được chọn HOẶC đã quét thùng (pendingCaseMask) */}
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

                {/* Luôn hiện banner khi có pendingCaseMask hoặc thùng của current */}
                {showBinBanner ? (
                  <View style={st.binBanner}>
                    <Text style={st.binBannerText}>
                      ĐANG ĐÓNG THÙNG :{" "}
                      <Text style={st.binBannerCode}>{current?.caseMask ?? pendingCaseMask}</Text>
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
          {/* HÀNG 1: INPUTS */}
          <View style={st.footerInputs}>
            <View style={[st.inputBox, { flex: 1, marginRight: 8 }]}>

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
                placeholder="Nhập hoặc quét mã sản phẩm"
              />
              {!imeEnabled && (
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

            <View style={[st.inputBox, { width: 100 }, scanEach && st.inputDisabled]}>
              <CCustomInput
                label=""
                placeholder="Số lượng"
                value={qty}
                onChangeValue={setQty}
                keyboardType="number-pad"
                editable={!scanEach && (!selectedId || hasScannedBin(current))}
                height={isTinyW ? 50 : 52}
                showScanButton={false}
                colorText={"#36C8CF"}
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
              style={[st.btn, st.btnPrimary]}
              onPress={() => {
                if (selectedId) {
                  if (!hasScannedBin(current)) {
                    openRequireBinError();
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
            closeDialog();          // đóng dialog hiện tại
            setTimeout(next, 0);    // mở dialog mới sau khi đã đóng xong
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
          {/* Bấm nền hoặc nút X để đóng */}
          <TouchableOpacity
            style={StyleSheet.absoluteFill}
            activeOpacity={1}
            onPress={() => setImageViewer({ visible: false, uri: null })}
          />
          {/* iOS: pinch-to-zoom bằng ScrollView; Android: chỉ full-screen (không pinch) */}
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

          {/* Nút đóng */}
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
