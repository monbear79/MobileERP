
// SrcPickingLocation.tsx
import CCustomInput from "@/shared/components/C-CustomInput/CCustomInput";
import CheckBox from "@react-native-community/checkbox";
import { useNavigation, CommonActions, } from "@react-navigation/native";
import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  useWindowDimensions,
  BackHandler,
  RefreshControl 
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
  const showBinBanner = !!(pendingCaseMask || current?.caseMask || current?.caseMaskDisplay);
  const bannerText = pendingCaseMask ?? current?.caseMask ?? current?.caseMaskDisplay ?? "";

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


  const totalRemainingSKU = useMemo(
    () => items.filter(i => !i.done).reduce((sum, it) => sum + Math.max(0, it.pick ?? 0), 0),
    [items]
  );
  const clearInputs = React.useCallback(() => {
    setSelectedId(null);
    setBarcodeText("");
    setQty("");
    setPendingCaseMask(null);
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
    const text = normalizeBarcode(barcodeText);
    if (!text) return;

    if (
      current &&
      normalizeBarcode(current.barcode).toUpperCase() === text.toUpperCase()
    ) {
      return;
    }

    const hit = items.find(
      (i) =>
        normalizeBarcode(i.barcode).toUpperCase() === text.toUpperCase() &&
        !i.done
    );
    if (hit) setSelectedId(hit.id);
  }, [barcodeText, items, current]);


  useEffect(() => {
    if (!current) return;
    setQty(
      scanEach
        ? "1"
        : current.done
          ? String(current.pickedQty ?? current.orderQty ?? 0) 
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

const doConfirm = async () => {
  if (!selectedId) return;

  const sel = items.find(i => i.id === selectedId);
  if (!sel) return;

  const orderQty = Math.max(0, sel.orderQty ?? 0);

  const hasRemain = typeof sel.pick === "number" && !isNaN(sel.pick as any);
  const remainNow = hasRemain
    ? Math.max(0, sel.pick as number)
    : Math.max(0, orderQty - (sel.pickedQty ?? 0));

  const pickedNow = Math.max(0, orderQty - remainNow);
  const qtyNumInput = Math.max(0, parseInt(qty || "0", 10) || 0);

  if (scanEach && remainNow <= 0) {
    openError("SKU này đã đủ số lượng.");
    return;
  }

  let newTotal = pickedNow;
  let add = 0;

  if (scanEach) {
    add = 1;
    newTotal = pickedNow + add;
  } else if (sel.done) {
    // người dùng sửa trực tiếp tổng đã pick
    newTotal = Math.min(qtyNumInput, orderQty);
    add = newTotal - pickedNow;
  } else {
    add = Math.min(qtyNumInput, remainNow);
    newTotal = pickedNow + add;
  }

  if (add <= 0 && newTotal === pickedNow) {
    openError("SKU này đã đủ số lượng.");
    return;
  }

  // ✅ Không cho vượt quá tổng đơn
  newTotal = Math.min(newTotal, orderQty);
  const newRemain = Math.max(0, orderQty - newTotal);

  const dto = {
    Code: sel.pickingCode!,
    COProduct: sel.coProduct!,
    Barcode: sel.barcode || undefined,
    ProductName: sel.name || undefined,
    CaseMask: sel.caseMask ?? null,
    PickStrategy: null,
    SO,
    Quantity: newTotal,
    PickedQuantity: newTotal,
    ConfirmedQuantity: orderQty,
    RemainQuantity: newRemain,
  };
  // console.log("[UpdateOrderPicking] dto:", dto);

  try {
    const res: any = await APIUpdateOrderPicking.fetchData(dto);
    if (res?.StatusCode !== 0) {
      openError(res?.ErrorString ?? "Xác nhận số lượng thất bại.");
      return;
    }

    // Cập nhật UI tức thời
    setItems(prev => {
      const next = prev.map(i =>
        i.id === selectedId
          ? {
              ...i,
              pick: newRemain,
              pickedQty: newTotal,
              myPick: (i.myPick ?? 0) + add,
              done: newRemain <= 0,
            }
          : i
      );

      if (newRemain <= 0) {
        const curIdx = prev.findIndex(i => i.id === selectedId);
        const candidates = next.slice(curIdx + 1).concat(next.slice(0, curIdx + 1));
        const nxt = candidates.find(i => !i.done) ?? null;
        setSelectedId(nxt?.id ?? null);
        if (nxt) setBarcodeText(nxt.barcode ?? "");
      }
      return next;
    });

    if (scanEach) setQty("1");
    else setQty(String(newTotal));

    // gọi lại list sau khi xác nhận
    setRefreshing(true);
    await fetchOrderPicking();
    setRefreshing(false);
    setTimeout(scrollSelectedIntoView, 0);
  } catch (e: any) {
    openError(e?.message ?? "Không thể xác nhận số lượng.");
  }
};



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
      // ✅ Cả vị trí & "không có vị trí" đều xong → thông báo và quay về sơ đồ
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

        } as ItemRow;
      });

      setItems(mapped);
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


  const openError = (msg: string) =>
    openDialog({
      variant: "error",
      title: "SẢN PHẨM ĐÃ ĐỦ SỐ LƯỢNG",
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
  const remainSku = Math.max(0, totalRemainingSKU);
  openDialog({
    variant: "confirmComplete",
    // ⬇️ tiêu đề phù hợp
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
        {remainSku > 0 && (
          <Text style={{ textAlign: "center", marginBottom: 8 }}>
            Hiện còn <Text style={{ color: RED, fontWeight: "800" }}>{String(remainSku).padStart(2,"0")} SKU</Text> chưa hoàn tất.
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

    if (selectedId) {
      setItems(prev => prev.map(i => (i.id === selectedId ? { ...i, caseMask: code } : i)));
    } else {
      setPendingCaseMask(code);
    }

    setBinCode("");
    binCodeRef.current = "";
  };

  useEffect(() => {
    if (!selectedId || !pendingCaseMask) return;
    const sel = items.find(i => i.id === selectedId);
    if (!sel) return;

    if (sel.caseMask && sel.caseMask.trim() !== "") {
      setPendingCaseMask(null);
    } else {
      setItems(prev =>
        prev.map(i => (i.id === selectedId ? { ...i, caseMask: pendingCaseMask } : i))
      );
      setPendingCaseMask(null);
    }
  }, [selectedId, pendingCaseMask, items]);
useEffect(() => {
  const sel = items.find(i => i.id === selectedId);
  if (sel && sel.done && Number(sel.myPick ?? 0) <= 0) {
    setSelectedId(null);
  }
}, [items, selectedId]);

  useEffect(() => {
    if (totalRemainingSKU <= 0) {
      clearInputs();
    }
  }, [totalRemainingSKU, clearInputs]);

  const closeDialog = () => {
    setDlg(prev => ({ ...prev, show: false }));
  };


  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }} edges={["bottom"]}>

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
            <ScrollView   ref={scrollRef} style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 10 }} keyboardShouldPersistTaps="handled" refreshControl={                      // 👈 thêm block này
    <RefreshControl
      refreshing={refreshing}
      onRefresh={onRefresh}
    />
  }>
             {items.map((it, idx) => {
  const isSelected = it.id === selectedId;

  // ❗️Không cho click khi item done và "Tôi pick" <= 0
  const myPickNum = Number(it.myPick ?? 0);
  const blockClick = !!it.done && myPickNum <= 0;

  const handleSelect = () => {
    if (blockClick) return;           // guard an toàn
    setSelectedId(it.id);
    setBarcodeText(it.barcode ?? "");

    const initQty = it.done
      ? String(it.pickedQty ?? it.orderQty ?? 0)
      : (scanEach ? "1" : String(it.pick ?? 0));

    setQty(initQty);
  };

  return (
    <TouchableOpacity
      key={it.id}
      onLayout={(e) => rememberItemY(it.id, e.nativeEvent.layout.y)}
      activeOpacity={blockClick ? 1 : 0.8}
      onPress={blockClick ? undefined : handleSelect}
      disabled={blockClick} // 👈 chính để chặn click
      style={[
        st.itemRow,
        idx !== items.length - 1 && st.itemDivider,
        isSelected && !it.done && { backgroundColor: "#36C8CF4D" },
        it.done && st.itemDone,
      ]}
    >
                    <Image source={{ uri: it.img }} style={st.itemImg} />
                    <View style={{ flex: 1 }}>
                      <Text style={st.itemName} numberOfLines={1} ellipsizeMode="tail">
                        {it.name}
                      </Text>

                      <Text style={st.itemBarcode} numberOfLines={1} ellipsizeMode="tail">
                        <Text>{it.barcode}</Text>
                        {it.caseMaskDisplay  ? (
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
                          <View style={st.dateRow}>
                            <Text style={st.dateLabel}>Date:</Text>
                            <Text style={st.dateValue}>{it.date ?? "-"}</Text>
                          </View>
                        </>
                      )}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          {/* PICKING block */}
          <View style={[st.section, { paddingBottom: 4 }]}>
            <View style={st.titleRow}>
              <Text style={st.sectionTitle2}>2. PICKING SẢN PHẨM</Text>
              <View style={st.switchRow}>
                <CheckBox value={scanEach} onValueChange={val => { setScanEach(val); if (val) setQty("1"); }} />
                <Text style={st.graySmall}>Quét từng sản phẩm</Text>
              </View>
            </View>

            <View style={[st.currentSlot, showBinBanner && { paddingBottom: 28 }]}>
              {current ? (
                <>
                  <View style={st.currentCard}>
                    <Image source={{ uri: current.img }} style={st.currentImg} />
                    <View style={{ flex: 1 }}>
                      <Text style={st.currentBarcode} numberOfLines={1} ellipsizeMode="tail">{current.barcode}</Text>
                      <Text style={[st.currentName, st.currentNameClamp]} numberOfLines={2} ellipsizeMode="tail">
                        {current.name}
                      </Text>
                    </View>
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
                  </View>
                </>
              ) : null}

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
                showSoftInputOnFocus
                selectTextOnFocus
                requestFocus={isFocusLocation}
                isFocus={isFocusShelfPosition}
                value={current ? current.barcode : barcodeText}
                onChangeValue={setBarcodeText}
                height={isTinyW ? 50 : 52}
                onBlurValue={setBarcodeText}
                showScanButton
                label=""
                placeholder="Nhập hoặc quét mã sản phẩm"
              />
            </View>

            <View style={[st.inputBox, { width: 100 }, scanEach && st.inputDisabled]}>
              <CCustomInput
                label=""
                placeholder="Số lượng"
                value={qty}
                onChangeValue={setQty}
                keyboardType="number-pad"
                editable={!scanEach}
                height={isTinyW ? 50 : 52}
                showScanButton={false}
                colorText={ "#36C8CF"}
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
                  doConfirm();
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
          dlg.onOK?.();
          closeDialog();
        }}
      />
    </SafeAreaView>
  );
}
