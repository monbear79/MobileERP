import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  BackHandler,
  KeyboardAvoidingView,
  Platform,
  Image,
  RefreshControl
} from "react-native";
import { s, vs, font } from "@/shared/utils/scale";
import { SafeAreaView } from "react-native-safe-area-context";
import { Toggle } from "@/shared/components/C-SwitchInput/C-SwitchInput";
import { useNavigation, useFocusEffect, useRoute } from "@react-navigation/native";
import ScanActionBox from "../shared/components/ScanActionBox";
import { useToast } from "@/shared/contexts/toast.context"; // sửa path đúng chỗ bạn đặt
import { ENumToastType } from "@/shared/enum/toast-type.enum";
import { ENUM_FUNCTION_NAME } from "@/shared/enum/function-name.enum";
import useApiFunction from "@/shared/services/hooks/useApiFunction";
import { zustandMMKVStorage } from "@/shared/utils/storage";
import CDialog from "@/shared/components/C-Dialog/C-Dialog";
import OrderSplitDetailSheet from "../shared/components/OrderSplitDetailSheet";
import { styles, prod, ord } from "./SrcSplitDetailStyle";

/* ================== Types ================== */
type ApiOrder = {
  SO: string;
  Code?: number;
  DeliveryDate: string | null;
  NoOfChild: number;
  SKU: number;
  ConfirmedQuantity: number;
  IsMine: boolean;
  StatusID: number;
  Typedata: number;
  ClientName?: string;
  CurrentCaseMask?: string | number | null;
  ParentID?: number;
};

type ApiOrderDetail = {
  TypeData: any;
  Code: number;
  Barcode: string;
  ProductName: string;
  ImageThumb?: string;
  ConfirmedQuantity: number; // SL đơn
  Quantity: number;          // SL đã chia
  RemainQuantity: number;    // SL còn
  COProduct?: string | number;
};

type SplitItem = {
  code?: number;
  barcode: string;
  productName: string;
  imageThumb?: string;
  orderQty: number;    // SL đơn (local đoán từ API barcode)
  remainQty: number;   // SL còn
  typedata?: number;   // để xử lý rule allowExtra
  coProduct?: string | number;
};

type OrderAcc = {
  so: string;
  clientName: string;
  mask: string;
  sku: number;            // hiển thị "| 03 SKU"
  expanded?: boolean;
};

type OrderDetailRow = {
  code: number;
  barcode: string;
  productName: string;
  imageThumb?: string;
  confirmedQty: number;
  remainQty: number;
  quantity: number;
  isExtra?: boolean;
  isNew?: boolean;

  // 👇 THÊM:
  coProduct?: string | number;
  typeData?: number;  // 1: thuộc đơn, 2: extra...
};


/* ================== Utils ================== */
const pad2 = (n: number) => String(Math.max(0, Number(n) || 0)).padStart(2, "0");
const FILTER = "(StatusID~eq~3~or~StatusID~eq~4)~and~Typedata~eq~2";
type ScanMode = "split" | "replaceBox" | "orderSplit";

const fmtDate = (iso: string | null) => {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(+d)) return "";
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
};
const fmtNum = (n?: number) =>
  Number(n ?? 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");

/* ========= ONE custom hook to keep hook order stable ========= */
function useSplitApiHooks(functionCache: any) {
  const api = useApiFunction(functionCache);

  // GIỮ THỨ TỰ, chỉ thêm mới ở CUỐI
  const GetListOrderMasterSplit = api.GetListOrderMasterSplit();
  const GetOrderMasterBySO = api.GetOrderMasterBySO();
  const UpdateOrderMaster = api.UpdateOrderMaster();
  const GetOrderDetailByBarcode = api.GetOrderDetailByBarcode();
  const GetOrderMasterSplit = api.GetOrderMasterSplit();
  const GetListOrderDetail = api.GetListOrderDetail();
  const UpdateOrderDetail = api.UpdateOrderDetail();
  return {
    GetListOrderMasterSplit,
    GetOrderMasterBySO,
    UpdateOrderMaster,
    GetOrderDetailByBarcode,
    GetOrderMasterSplit,
    GetListOrderDetail,
    UpdateOrderDetail,
  };
}

const SrcSplitDetail: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();

  /* ===== UI states ===== */
  const [locationCode, setLocationCode] = useState("");
  const [isFocusLocation, setIsFocusLocation] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [allowExtra, setAllowExtra] = useState(true);
  const [allowEmptySuccessGroup, setAllowEmptySuccessGroup] = useState(false);

  const [showScanBox, setShowScanBox] = useState(true);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showClearDlg, setShowClearDlg] = useState(false);
  const [detailVisible, setDetailVisible] = useState(false);
  const [detailContext, setDetailContext] = useState<{
    so: string;
    clientName?: string;
  } | null>(null);
  const [detailRow, setDetailRow] = useState<OrderDetailRow | null>(null);
  const [selectedOrderSO, setSelectedOrderSO] = useState<string | null>(null);
  const [selectedItemKey, setSelectedItemKey] = useState<string | null>(null); // ví dụ: `${so}:${barcode}`
  const [refreshing, setRefreshing] = useState(false);
  const { showToast } = useToast();

  // flow control
  const [scanMode, setScanMode] = useState<ScanMode>("split");
  const [rbStep2, setRbStep2] = useState(false);      // replaceBox step2?
  const [rbTopTitle, setRbTopTitle] = useState("");   // "SO | ClientName"
  const [rbCurrentMask, setRbCurrentMask] = useState("");
  
  // ===== DATA (bind InfoRow) =====
  const [masterCode, setMasterCode] = useState<number | undefined>(undefined);
  const [so, setSO] = useState<string>("");   // SO master
  const [deliveryDate, setDeliveryDate] = useState<string>("");
  const [noOfChild, setNoOfChild] = useState<number>(0);
  const [sku, setSKU] = useState<number>(0);
  const [confirmedQty, setConfirmedQty] = useState<number>(0);
  const splitChildCodeRef = useRef<number | undefined>(undefined);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [scanKey, setScanKey] = useState(0);

  // replaceBox – SO đơn con sau khi quét bước 1
  const [rbSO, setRbSO] = useState<string>("");
  const [rbChildCode, setRbChildCode] = useState<number | undefined>(undefined); // 👈 THÊM

  // split – Code đơn con để gọi GetOrderDetailByBarcode
  const [splitChildCode, setSplitChildCode] = useState<number | undefined>(undefined);

  // split – danh sách item đã quét (accordion)
  const [splitItems, setSplitItems] = useState<SplitItem[]>([]);
  const [expandSplitItems, setExpandSplitItems] = useState(true);

  // orderSplit – danh sách đơn đã thêm
  const [orderAccs, setOrderAccs] = useState<OrderAcc[]>([]);
  // map SO -> list chi tiết để render như ảnh
  const [orderDetails, setOrderDetails] = useState<Record<string, OrderDetailRow[]>>({});
  const [orderCodeBySO, setOrderCodeBySO] = useState<Record<string, number>>({});

  /* ===== API hooks (stable order) ===== */
  const functionCache = zustandMMKVStorage.getItem(ENUM_FUNCTION_NAME.SPLIT_MASTER_FUNCTION);
  const apis = useSplitApiHooks(functionCache);
  const [detailIndexBySO, setDetailIndexBySO] = useState<Record<string, number>>({});

  // Refs cho từng API để dùng trong callbacks mà không làm đổi deps
  const listRef = useRef(apis.GetListOrderMasterSplit);
  const splitMasterRef = useRef(apis.GetOrderMasterSplit);
  const childRef = useRef(apis.GetOrderMasterBySO);
  const updateRef = useRef(apis.UpdateOrderMaster);
  const detailRef = useRef(apis.GetOrderDetailByBarcode);
  const listDetailRef = useRef(apis.GetListOrderDetail);
  const updateDetailRef = useRef(apis.UpdateOrderDetail);
  const scanIdleTimerRef = useRef<NodeJS.Timeout | null>(null);
  const suppressEchoRef = useRef(false);

  useEffect(() => {
    listRef.current = apis.GetListOrderMasterSplit;
    splitMasterRef.current = apis.GetOrderMasterSplit;
    childRef.current = apis.GetOrderMasterBySO;
    updateRef.current = apis.UpdateOrderMaster;
    detailRef.current = apis.GetOrderDetailByBarcode;
    listDetailRef.current = apis.GetListOrderDetail;
    updateDetailRef.current = apis.UpdateOrderDetail;
  }, [apis]);

  /* ===== Params ===== */
  const passedKey = useMemo(() => {
    const raw = route?.params?.id ?? route?.params?.code ?? route?.params?.SO;
    return raw != null ? String(raw) : null;
  }, [route?.params?.id, route?.params?.code, route?.params?.SO]);

  const pickRecord = useCallback((rows: ApiOrder[]): ApiOrder | undefined => {
    if (passedKey) {
      const bySO = rows.find((x) => String(x.SO) === passedKey);
      if (bySO) return bySO;
      const byCode = rows.find((x) => String(x.Code ?? "") === passedKey);
      if (byCode) return byCode;
    }
    const mine = rows.find((x) => x.IsMine === true);
    return mine ?? rows[0];
  }, [passedKey]);
  
 const shouldShowSuccessGroup = showSuccess && (splitItems.length > 0 || allowEmptySuccessGroup);



  const bindFromApiItem = useCallback((x?: ApiOrder) => {
    if (!x) {
      setMasterCode(undefined);
      setSO(""); setDeliveryDate(""); setNoOfChild(0); setSKU(0); setConfirmedQty(0);
      return;
    }
    setMasterCode(x.ParentID ?? x.Code ?? undefined);
    setSO(x.SO ?? "");
    setDeliveryDate(fmtDate(x.DeliveryDate ?? null));
    setNoOfChild(Number(x.NoOfChild ?? 0));
    setSKU(Number(x.SKU ?? 0));
    setConfirmedQty(Number(x.ConfirmedQuantity ?? 0));
  }, []);

const openDetailSheet = useCallback((order: OrderAcc, row: OrderDetailRow, rowIndex?: number) => {
  setDetailContext({ so: order.so, clientName: order.clientName });
  setDetailRow(row);
  setSelectedOrderSO(order.so);
  setSelectedItemKey(`${order.so}:${row.barcode}`);
  if (typeof rowIndex === "number") {
    setDetailIndexBySO(prev => ({ ...prev, [order.so]: rowIndex }));
  } else {
    // fallback: tự tìm index hiện tại nếu chưa có
    const rows = orderDetails[order.so] ?? [];
    const idx = rows.findIndex(r => r.barcode === row.barcode);
    if (idx >= 0) setDetailIndexBySO(prev => ({ ...prev, [order.so]: idx }));
  }
  setDetailVisible(true);
}, [orderDetails]);



  const closeDetailSheet = useCallback(() => {
    // đóng sheet
    setDetailVisible(false);
    setDetailRow(null);

    // mở overlay ScanActionBox với SuccessGroup
    setScanMode("split");        // đảm bảo không ở orderSplit
    setShowScanBox(true);        // hiển thị overlay
    setShowSuccess(true);        // bật nhóm nút SuccessGroup
    setIsFocusLocation(false);   // không focus input
    setLocationCode("");         // clear input

    // reset bước replaceBox nếu có
    setRbStep2(false);
    setRbSO("");
    setRbTopTitle("");
    setRbCurrentMask("");
  }, []);

 // --- helpers giữ nguyên ---
const typeOf = (v: any) =>
  Number(v?.TypeData ?? v?.Typedata ?? v?.TypeDataID ?? v?.TypeDataId ?? 0);

const keyOf = (id: string | number, t: number) => `${String(id)}::${t}`;

const sameType = (apiItem: any, typedataLocal?: number) =>
  typeOf(apiItem) === Number(typedataLocal);

// --- main builder ---
const buildOrderDetailRows = useCallback(
  (apiItems: ApiOrderDetail[], localSplit: SplitItem[], canExtra: boolean): OrderDetailRow[] => {
    const apiByBarcodeType = new Map<string, ApiOrderDetail>();
    const apiByCOType = new Map<string, ApiOrderDetail>();

    apiItems.forEach(it => {
      const t = typeOf(it);
      const bc = String(it.Barcode ?? "");
      const co = String(it.COProduct ?? "");
      if (bc) apiByBarcodeType.set(keyOf(bc, t), it);
      if (co) apiByCOType.set(keyOf(co, t), it);
    });

    const pickApiHit = (ls: SplitItem): ApiOrderDetail | null => {
      const tLocal = Number(ls.typedata ?? 0);
      const bc = String(ls.barcode ?? "");
      const co = String(ls.coProduct ?? "");
      if (bc) {
        const hit = apiByBarcodeType.get(keyOf(bc, tLocal));
        if (hit && sameType(hit, tLocal)) return hit;
      }
      if (co) {
        const hit = apiByCOType.get(keyOf(co, tLocal));
        if (hit && sameType(hit, tLocal)) return hit;
      }
      return null;
    };

    // ===== CASE 1: allowExtra = true =====
    if (canExtra) {
      return (localSplit || [])
        .map(ls => {
          const tLocal = Number(ls.typedata ?? 0);
          const hit = pickApiHit(ls);

          // Không có hit:
          // - Nếu typedata=2 (ngoài đơn) => VẪN bind theo local
          // - Nếu typedata!=2 => bỏ qua
          if (!hit) {
            if (tLocal !== 2) return null;

            const barcode = String(ls.barcode ?? "").trim();
            if (!barcode) return null;

            return {
              code: Number(ls.code ?? 0),
              barcode,
              productName: String(ls.productName ?? ""),
              imageThumb: ls.imageThumb,
              confirmedQty: Number(ls.orderQty ?? 0),
              remainQty: Number(ls.remainQty ?? 0),
              quantity: Number(ls.orderQty ?? 0),
              isExtra: true,
              isNew: true,
              coProduct: ls.coProduct,
              typeData: 2,
            } as OrderDetailRow;
          }

          // Có hit đúng (barcode/CO + typedata) => bind theo API
          return {
            code: Number(ls.code ?? hit.Code ?? 0),
            barcode: String(ls.barcode ?? hit.Barcode ?? ""),
            productName: String(ls.productName ?? hit.ProductName ?? ""),
            imageThumb: ls.imageThumb ?? hit.ImageThumb,
            confirmedQty: Number(hit.ConfirmedQuantity ?? ls.orderQty ?? 0),
            remainQty: Number(hit.RemainQuantity ?? ls.remainQty ?? 0),
            quantity: Number(hit.Quantity ?? ls.orderQty ?? 0),
            isExtra: tLocal === 2,
            isNew: tLocal === 2,
            coProduct: ls.coProduct ?? hit.COProduct,
            typeData: tLocal,
          } as OrderDetailRow;
        })
        .filter(Boolean) as OrderDetailRow[];
    }

    // ===== CASE 2: giữ nguyên =====
    const rows: OrderDetailRow[] = (localSplit || [])
      .filter(ls => Number(ls.typedata ?? 0) !== 2)
      .map(ls => {
        const hit = pickApiHit(ls);
        if (!hit) return null;
        const tLocal = Number(ls.typedata ?? typeOf(hit) ?? 1);
        return {
          code: Number(hit?.Code ?? ls.code ?? 0),
          barcode: String(hit?.Barcode ?? ls.barcode ?? ""),
          productName: String(hit?.ProductName ?? ls.productName ?? ""),
          imageThumb: hit?.ImageThumb ?? ls.imageThumb,
          confirmedQty: Number(hit?.ConfirmedQuantity ?? ls.orderQty ?? 0),
          remainQty: Number(hit?.RemainQuantity ?? ls.remainQty ?? 0),
          quantity: Number(hit?.Quantity ?? ls.orderQty ?? 0),
          isExtra: false,
          isNew: false,
          coProduct: hit?.COProduct ?? ls.coProduct,
          typeData: tLocal,
        } as OrderDetailRow;
      })
      .filter(Boolean) as OrderDetailRow[];

    return rows;
  },
  []
);


// đếm tất cả SKU của đơn theo list chi tiết đang render
const skuCountFor = useCallback((soKey: string) => {
  return (orderDetails[soKey]?.length ?? 0);
}, [orderDetails]);

// (tuỳ chọn) nếu muốn “SKU cần chia” (còn Remain > 0)
const skuRemainCountFor = useCallback((soKey: string) => {
  const rows = orderDetails[soKey] ?? [];
  return rows.filter(r => Number(r.remainQty) > 0).length;
}, [orderDetails]);

const refreshOrderDetails = useCallback(
  async (soKey?: string): Promise<OrderDetailRow[] | undefined> => {
    setRefreshing(true);
    try {
      if (soKey) {
        // refresh đúng 1 đơn theo childCode
        const childCode = orderCodeBySO[soKey];
        if (!Number.isFinite(childCode)) return;
        listDetailRef
        const listRes: any = await listDetailRef.current?.fetchData?.({ SO: childCode });
        const apiItems = unwrapApiArray(listRes) as ApiOrderDetail[];

        const rows = buildOrderDetailRows(apiItems, splitItems, !!allowExtra);
        setOrderDetails(prev => ({ ...prev, [soKey]: rows }));
        return rows; 
      } else {
        // Kéo-to-refresh: refresh tất cả đơn theo childCode từng đơn
        const pairs = await Promise.all(
          orderAccs.map(async o => {
            const childCode = orderCodeBySO[o.so];
            if (!Number.isFinite(childCode)) return null;
            const listRes: any = await listDetailRef.current?.fetchData?.({ SO: childCode });
            const apiItems = unwrapApiArray(listRes) as ApiOrderDetail[];
            const rows = buildOrderDetailRows(apiItems, splitItems, !!allowExtra);
            return [o.so, rows] as const;
          })
        );

        setOrderDetails(prev => {
          const next = { ...prev };
          pairs.forEach(p => {
            if (p) {
              const [soK, rows] = p;
              next[soK] = rows;
            }
          });
          return next;
        });
      }
    } finally {
      setRefreshing(false);
    }
  },
  [orderAccs, orderCodeBySO, listDetailRef, buildOrderDetailRows, splitItems, allowExtra]
);
// Giữ bản tham chiếu ổn định để dùng trong useEffect khác
const refreshOrderDetailsRef = useRef<typeof refreshOrderDetails>();
useEffect(() => {
  refreshOrderDetailsRef.current = refreshOrderDetails;
}, [refreshOrderDetails]);

// (tuỳ bạn) xử lý submit “số lượng chia”
const submitSplitQty = useCallback(async (qty: number) => {
  if (!detailRow || !detailContext?.so) return;

  const soKey = detailContext.so;
  const childCode = orderCodeBySO[soKey];
  const caseMask = (orderAccs.find(x => x.so === soKey)?.mask) || "";

  if (!childCode) {
    const m = "Không tìm thấy Code đơn con để cập nhật.";
    setErrorMsg(m);
    showToast(m, ENumToastType.ERROR);
    return;
  }
  if (!caseMask)  {
    const m = "Chưa xác định được mã thùng (CaseMask) của đơn.";
    setErrorMsg(m);
    showToast(m, ENumToastType.ERROR);
    return;
  }

  // DTO: tránh gửi COProduct = null
  const dto: any = {
    Code: detailRow.code,
    Barcode: detailRow.barcode,
    ProductName: detailRow.productName,
    CaseMask: caseMask,
    ListCaseMask: [caseMask],
    PickStrategy: null,
    SO: childCode,
    Quantity: Number(qty) || 0,
    PickedQuantity: Number(qty) || 0,
    ImageThumb: detailRow.imageThumb,
    TypeData: detailRow.typeData ?? (detailRow.isExtra ? 2 : 1),
  };
  if (detailRow.coProduct != null && detailRow.coProduct !== "") {
    dto.COProduct = Number(detailRow.coProduct);
  }

  try {
    setIsSubmitting(true);
    const resUpd: any = await updateDetailRef.current?.fetchData?.(dto);

    // (optional) bind tạm vào sheet nếu backend trả về detail mới
    const updated = unwrapApiFirst(resUpd);
    if (updated) {
      setDetailRow(r => r ? {
        ...r,
        confirmedQty: Number(updated.ConfirmedQuantity ?? r.confirmedQty),
        remainQty:    Number(updated.RemainQuantity   ?? r.remainQty),
        quantity:     Number(updated.Quantity        ?? r.quantity),
        coProduct:    updated.COProduct ?? r.coProduct,
        typeData:     Number(updated.TypeData ?? r.typeData),
      } : r);
    }

    // ---- kiểm tra kết quả API ----
    if (!apiOK(resUpd)) {
      const m = extractErrorString(resUpd, "Cập nhật số lượng thất bại.");
      setErrorMsg(m);
      showToast(m, ENumToastType.ERROR);
      return;
    }

    showToast(`Đã chia ${qty} cho ${detailRow.productName}`, ENumToastType.SUCCESS);

    // 🔧 TRỪ NGAY Ở "DANH SÁCH SẢN PHẨM CHIA HÀNG" (splitItems)
    // 🔧 TRỪ NGAY Ở "DANH SÁCH SẢN PHẨM CHIA HÀNG"
const qtyNum = Number(qty) || 0;
setSplitItems(prev =>
  prev.map(it => {
    const sameBarcode = it.barcode.trim() === String(detailRow.barcode || "").trim();
    const sameType    = Number(it.typedata ?? 0) === Number(detailRow.typeData ?? (detailRow.isExtra ? 2 : 1));
    const sameCo      = String(it.coProduct ?? "") === String(detailRow.coProduct ?? "");
    if (!(sameBarcode && sameType && sameCo)) return it;

    const baseRemain = Number.isFinite(Number(it.remainQty))
      ? Number(it.remainQty)                 
      : Number(it.orderQty || 0);           

    return { ...it, remainQty: baseRemain - qtyNum }; 
  })
);


 setDetailRow(r => {
  if (!r) return r;
  const newRemain = (Number(r.remainQty) || 0) - qtyNum;   
  const newPicked = (Number(r.quantity)   || 0) + qtyNum;
  return { ...r, remainQty: newRemain, quantity: newPicked };
});

    const rows = await refreshOrderDetails(soKey);
    if (!rows || rows.length === 0) {
      setDetailVisible(false);
      setShowScanBox(true);
      setShowSuccess(true);
      return;
    }

    const curIdx =
      detailIndexBySO[soKey] ??
      rows.findIndex(r => r.barcode === detailRow.barcode);

    const nextIdx = curIdx + 1;

    if (nextIdx >= rows.length) {
      setDetailVisible(false);
      setShowScanBox(true);
      setShowSuccess(true);
      return;
    }

    const nextRow = rows[nextIdx];
    const ord = orderAccs.find(o => o.so === soKey);
    if (ord) {
      setOrderAccs(prev => prev.map(x => ({ ...x, expanded: x.so === soKey })));
      setSelectedItemKey(`${soKey}:${nextRow.barcode}`);
      setDetailIndexBySO(prev => ({ ...prev, [soKey]: nextIdx }));
      setDetailRow(nextRow); 
    }
  } finally {
    setIsSubmitting(false);
  }
}, [detailRow, detailContext?.so, orderAccs, orderCodeBySO, refreshOrderDetails, openDetailSheet]);



  const ensureChildCode = useCallback(async (): Promise<number | undefined> => {
    if (splitChildCodeRef.current != null) return splitChildCodeRef.current;

    const m = Number(masterCode);
    if (Number.isFinite(m)) {
      splitChildCodeRef.current = m;
      setSplitChildCode(m);
      return m;
    }

    try {
      const res: any = await listRef.current?.fetchData?.({ filter: FILTER });
      const rows: ApiOrder[] =
        (res?.StatusCode === 0 && Array.isArray(res?.ObjectReturn))
          ? res.ObjectReturn
          : (Array.isArray(res?.data?.data) ? res.data.data
            : Array.isArray(res?.data) ? res.data
              : Array.isArray(res) ? res : []);

      const picked = pickRecord(rows);
      const code = Number(picked?.Code);
      if (Number.isFinite(code)) {
        setSplitChildCode(code);
        splitChildCodeRef.current = code;
        return code;
      }
    } catch { /* ignore */ }
    return undefined;
  }, [masterCode, pickRecord]);

  useEffect(() => { ensureChildCode(); }, [ensureChildCode]);

  /* ===== Load Master ===== */
  const fetchInfo = useCallback(async () => {
    try {
      const res: any = await listRef.current?.fetchData?.({ filter: FILTER });
      const rows: ApiOrder[] =
        (res?.StatusCode === 0 && Array.isArray(res?.ObjectReturn))
          ? res.ObjectReturn
          : (Array.isArray(res?.data?.data) ? res.data.data
            : Array.isArray(res?.data) ? res.data
              : Array.isArray(res) ? res : []);
      bindFromApiItem(pickRecord(rows));
    } catch {
      bindFromApiItem(undefined);
    }
  }, [pickRecord, bindFromApiItem]);
  useEffect(() => { fetchInfo(); }, [fetchInfo]);

  /* ===== Handlers ===== */
  const handleBack = useCallback(() => {
   if (scanMode === "orderSplit") {
     setScanMode("split");    
     setShowScanBox(true);     
     setShowSuccess(true);
 setAllowEmptySuccessGroup(true);     
 setLocationCode("");
 setIsFocusLocation(false);
     return true;
   }

    if (showScanBox) {
      setShowScanBox(false);
      setShowSuccess(false);
      return true;
    }
    navigation.goBack();
    return true;
}, [navigation, showScanBox, scanMode, splitItems.length]);

  const openClearDialog = useCallback(() => setShowClearDlg(true), []);
  const confirmClearProducts = useCallback(() => {
    setSplitItems([]);
    setShowSuccess(false);
    setScanMode("split");
    setShowScanBox(true);
    setLocationCode("");
    setIsFocusLocation(true);
    setShowClearDlg(false);
  }, []);
  const goToNextInSheet = useCallback(() => {
  if (!detailRow || !detailContext?.so) return;
  const soKey = detailContext.so;
  const rows = orderDetails[soKey] ?? [];
  if (rows.length === 0) return;

  const curIdx = (detailIndexBySO[soKey] ?? rows.findIndex(r => r.barcode === detailRow.barcode));
  let nextIdx = curIdx + 1;

  while (nextIdx < rows.length && (Number(rows[nextIdx].remainQty) <= 0)) {
    nextIdx++;
  }

  if (nextIdx >= rows.length) {
    // đã tới cuối list => dừng hẳn, KHÔNG mở lại item đầu
    //  show toast hoặc disable nút Next
    // showToast("Đã đến sản phẩm cuối cùng", ENumToastType.INFO);
    return;
  }

  const nextRow = rows[nextIdx];
  const ord = orderAccs.find(o => o.so === soKey);
  if (!ord) return;

  setOrderAccs(prev => prev.map(x => ({ ...x, expanded: x.so === soKey })));
  setSelectedItemKey(`${soKey}:${nextRow.barcode}`);
  setDetailIndexBySO(prev => ({ ...prev, [soKey]: nextIdx }));  
  setDetailRow(nextRow);
}, [detailRow, detailContext?.so, orderDetails, detailIndexBySO, orderAccs]);

  const hasCaseMask = (v: any) => v != null && String(v).trim() !== "";
  const unwrapApiFirst = (res: any) => {
    const raw = res?.ObjectReturn ?? res?.data ?? res;
    return Array.isArray(raw) ? raw[0] : raw;
  };
  const unwrapApiArray = (res: any): any[] => {
    const raw = res?.ObjectReturn ?? res?.data ?? res;unwrapApiFirst
    if (Array.isArray(raw)) return raw;
    if (Array.isArray(raw?.data)) return raw.data;
    if (Array.isArray(raw?.List)) return raw.List;
    return [];
  };



const hasNonEmptyObjectReturn = (res: any) => {
  if (!res) return false;
  const o = res.ObjectReturn;
  if (Array.isArray(o)) return o.length > 0;
  if (o == null) return false;
  if (typeof o === "object") return Object.keys(o).length > 0;
  return !!o;
};

const isEmptyObjectReturnArray = (res: any) =>
  Array.isArray(res?.ObjectReturn) && res.ObjectReturn.length === 0;

const apiOK = (
  res: any,
  opts?: { requireNonEmptyObjectReturn?: boolean }
) => {
  if (res == null) return false;

  const statusOk =
    typeof res.StatusCode === "undefined" ? true : Number(res.StatusCode) === 0;

  const flagsOk =
    (typeof res.isSuccess === "undefined" || !!res.isSuccess) &&
    (typeof res.Success === "undefined" || !!res.Success);

  const payloadOk = opts?.requireNonEmptyObjectReturn
    ? hasNonEmptyObjectReturn(res)
    : true;

  return statusOk && flagsOk && payloadOk;
};

const extractErrorString = (
  res: any,
  fallback = "Đã xảy ra lỗi không xác định."
) => {
  const pickMsg = (o: any) => {
    if (!o || typeof o !== "object") return null;
    const cands: any[] = [
      o.ErrorString,
      o.Message,
      o.ErrorMessage,
      o.Error,
      o.error,
      o.Description,
      o.detail,
    ].filter((x) => typeof x === "string" && x.trim() !== "");

    if (Array.isArray(o.Errors) && o.Errors.length) cands.push(o.Errors.join("\n"));
    if (Array.isArray(o.data?.Errors) && o.data.Errors.length)
      cands.push(o.data.Errors.join("\n"));

    return (cands[0] as string) ?? null;
  };

  const statusCode = Number(res?.StatusCode);
  const isExplicitFailure =
    (Number.isFinite(statusCode) && statusCode !== 0) ||
    res?.isSuccess === false ||
    res?.Success === false;

  let msg = pickMsg(res) || pickMsg(res?.data) || null;

  if (!msg && isEmptyObjectReturnArray(res)) {
    msg = "KHÔNG TỒN TẠI DỮ LIỆU";
  }

  if (isExplicitFailure || isEmptyObjectReturnArray(res)) {
    return msg ?? fallback;
  }
  return "";
};



const resetScanInput = useCallback((focus = true) => {
  suppressEchoRef.current = true;
  setLocationCode("");
  lastFiredRef.current = "";
  if (autoEnterTimerRef.current) {
    clearTimeout(autoEnterTimerRef.current);
    autoEnterTimerRef.current = null;
  }
  setIsFocusLocation(focus);
  setScanKey(k => k + 1);
  setTimeout(() => { suppressEchoRef.current = false; }, 80);
}, []);



const handleAddOrderSplit = useCallback(async (codeArg?: string) => {
  const trimmed = (codeArg ?? locationCode).trim();
  if (!trimmed || isSubmitting) return;

    if (splitItems.length === 0) {
      setErrorMsg("Vui lòng quét sản phẩm cần chia trước khi quét mã đơn hàng");
      resetScanInput(true);
 return;
    }
    if (!masterCode) {
      setErrorMsg("Chưa có Code đơn cha để gọi GetOrderMasterBySO.");
      resetScanInput(true);
 return;
    }

    try {
      setIsSubmitting(true);

const res: any = await childRef.current?.fetchData?.({ SO: trimmed, ParentID: masterCode });
if (!apiOK(res, { requireNonEmptyObjectReturn: true })) {
  const m = extractErrorString(res, "Không thể tải thông tin đơn hàng.");
  if (m) { setErrorMsg(m); showToast(m, ENumToastType.ERROR); }
  resetScanInput(true);
  return;
}

const obj = unwrapApiFirst(res);

if (!hasCaseMask(obj?.CurrentCaseMask)) {
  const m = "Đơn chưa có thùng. Vui lòng đóng thùng trước khi thêm vào chia hàng.";
  setErrorMsg(m);
  showToast(m, ENumToastType.ERROR);
  return;
}

      const soChild = String(obj?.SO ?? trimmed);
      const client = String(obj?.ClientName ?? obj?.StoreName ?? "");
      const mask = String(obj?.CurrentCaseMask);
      const skuCnt = Number(obj?.SKU ?? obj?.NoOfSKU ?? 0);

      setOrderAccs(prev => {
        if (prev.some(x => x.so === soChild)) return prev;
        return [...prev, { so: soChild, clientName: client, mask, sku: skuCnt, expanded: true }];
      });

      const childCode = Number(obj?.Code);
      if (!Number.isFinite(childCode)) {
        setErrorMsg("Không xác định được CODE của đơn hàng con để gọi GetListOrderDetail.");
        resetScanInput(true);
 return;
      }

     const listRes: any = await listDetailRef.current?.fetchData?.({ SO: childCode });
if (!apiOK(listRes)) {
  const m = extractErrorString(listRes, "Không thể tải chi tiết đơn hàng.");
  setErrorMsg(m); showToast(m, ENumToastType.ERROR);
  return;
}
const apiItems = unwrapApiArray(listRes) as ApiOrderDetail[];


      const rows = buildOrderDetailRows(apiItems, splitItems, !!allowExtra);
      setOrderDetails(prev => ({ ...prev, [soChild]: rows }));
      if (rows.length > 0) {
        setDetailContext({ so: soChild, clientName: client });
        setDetailRow(rows[0]);
        setSelectedOrderSO(soChild);                               
        setSelectedItemKey(`${soChild}:${rows[0].barcode}`);       
        setDetailVisible(true);
        setOrderCodeBySO(prev => ({ ...prev, [soChild]: childCode }));

      }
      setScanMode("split");        
      setShowScanBox(false);      
      setShowSuccess(false);
      setLocationCode("");
      setIsFocusLocation(false);

      setExpandSplitItems(false);
      setOrderAccs(prev => prev.map(x => ({ ...x, expanded: x.so === soChild })));
      // =========================================================

      showToast(`Đã thêm đơn: ${soChild}`, ENumToastType.SUCCESS);

      setLocationCode("");
      setIsFocusLocation(true);
    } finally {
      setIsSubmitting(false);
      resetScanInput(true);
    }
  }, [locationCode, isSubmitting, splitItems, masterCode, allowExtra, buildOrderDetailRows,resetScanInput]);

  const isValidDetail = (obj: any) => {
    const hasBarcode = typeof obj?.Barcode === "string" && obj.Barcode.trim().length > 0;
    const hasCodeNum = Number.isFinite(Number(obj?.Code));
    const hasName = typeof obj?.ProductName === "string" && obj.ProductName.trim().length > 0;
    return hasBarcode && (hasCodeNum || hasName);
  };

  const handleGetLocationCodeInfo = useCallback(async (code: string) => {
    const trimmed = code?.trim();
    if (!trimmed || scanMode !== "replaceBox" || rbStep2 || !masterCode) return;

    try {
      setIsSubmitting(true);
const res: any = await childRef.current?.fetchData?.({ SO: trimmed, ParentID: masterCode });
if (!apiOK(res, { requireNonEmptyObjectReturn: true })) {
  const m = extractErrorString(res, "Không thể tải thông tin đơn hàng.");
  if (m) { setErrorMsg(m); showToast(m, ENumToastType.ERROR); }
  resetScanInput(true);
  return;
}

const obj = unwrapApiFirst(res);


      const soChild = obj?.SO ?? trimmed;
      const store = obj?.ClientName ?? obj?.TypedataName ?? "";
      const mask = obj?.CurrentCaseMask ?? "";
const childCode = Number(obj?.Code);
if (Number.isFinite(childCode)) {
  setRbChildCode(childCode);
} else {
  setRbChildCode(undefined);
}
      setRbSO(String(soChild));
      setRbTopTitle([soChild, store].filter(Boolean).join(" | "));
      setRbCurrentMask(mask ? String(mask) : "");
      setRbStep2(true);
      setLocationCode("");
      setShowSuccess(false);
      setIsFocusLocation(true);
      showToast(`Đã nạp thông tin đơn ${soChild}. Vui lòng quét mã thùng mới.`, ENumToastType.INFO);

    } finally { setIsSubmitting(false);
      resetScanInput(true);

     }
  }, [scanMode, rbStep2, masterCode,resetScanInput]);

  const switchToSplitVariant = useCallback(() => {
    setScanMode("split");
    setShowSuccess(false);
    setRbStep2(false);
    setRbSO("");
    setRbTopTitle("");
    setRbCurrentMask("");
    setLocationCode("");
    setIsFocusLocation(true);
  }, []);

  const toNum = (v: any) => {
    const n = Number(v);
    return Number.isFinite(n) ? n : 0;
  };

const mapDetailToItem = useCallback((obj: any): SplitItem => {
  const orderQtyApi = toNum(obj?.ConfirmedQuantity ?? obj?.Quantity);
  return {
    code: toNum(obj?.Code),
    barcode: String(obj?.Barcode ?? ""),
    productName: String(obj?.ProductName ?? ""),
    imageThumb: obj?.ImageThumb ? String(obj.ImageThumb) : undefined,
    orderQty: orderQtyApi,
    remainQty: orderQtyApi,
    typedata: toNum(obj?.TypeData ?? obj?.Typedata ?? obj?.TypeDataID ?? obj?.TypeDataId),
    coProduct: obj?.COProduct ?? obj?.CoProduct ?? obj?.COPRODUCT ?? obj?.coProduct,
  };
}, []);


const handleScanBarcode = useCallback(async (codeArg?: string) => {
  const barcode = (codeArg ?? locationCode).trim();
  if (!barcode || isSubmitting) return;

  try {
    setIsSubmitting(true);
    let codeForSplit = splitChildCodeRef.current ?? splitChildCode;
    if (!codeForSplit) codeForSplit = await ensureChildCode();
    if (!codeForSplit) {
      setErrorMsg("Chưa có Code đơn con để gọi GetOrderDetailByBarcode.");
      resetScanInput(true);
      return;
    }

    const res: any = await detailRef.current?.fetchData?.({ Barcode: barcode, SO: codeForSplit });
    const ok =
      res?.StatusCode === 0 ||
      res?.isSuccess === true ||
      res?.Success === true ||
      typeof res?.StatusCode === "undefined";
    const obj = unwrapApiFirst(res);

   if (!ok || !isValidDetail(obj)) {
  const m = extractErrorString(res, "Mã barcode không hợp lệ hoặc không thuộc đơn hàng.");
  setErrorMsg(m);
  showToast(m, ENumToastType.ERROR);
  resetScanInput(true);
  return;
}

    const td = Number(
      obj?.TypeData ?? obj?.Typedata ?? obj?.TypeDataID ?? obj?.TypeDataId
    );
if (td === 2 && !allowExtra) {
  const blockedMsg =
    extractErrorString(res) ||
    "Sản phẩm không thuộc đơn hàng và đã bị chặn do đang tắt 'Cho phép thêm sản phẩm không thuộc đơn hàng'.";
  showToast(blockedMsg, ENumToastType.ERROR);
  resetScanInput(true);
  return;
}



    const newItem = mapDetailToItem(obj);
   setSplitItems(prev => {
  const i = prev.findIndex(x => x.barcode.trim() === newItem.barcode.trim());
  if (i >= 0) {
    const keepRemain = prev[i].remainQty;   
    const merged = { ...newItem, remainQty: keepRemain };
    const cp = [...prev];
    cp[i] = merged;
    return cp;
  }
  return [newItem, ...prev];
});

    showToast(`Đã thêm SKU: ${newItem.productName} (${newItem.barcode})`, ENumToastType.SUCCESS);

    setExpandSplitItems(true);;
  } finally {
    setIsSubmitting(false);
    resetScanInput(true);
  }
}, [
  locationCode,
  splitChildCode,
  ensureChildCode,
  mapDetailToItem,
  isSubmitting,
  allowExtra,
  resetScanInput,
]);


useEffect(() => {
  if (!allowExtra) {
    setSplitItems(prev => {
      const next = prev.filter(x => Number(x.typedata) !== 2);
      return next.length === prev.length ? prev : next;
    });

    if (detailRow?.isExtra) {
      setDetailVisible(false);
      setSelectedItemKey(prev => (prev == null ? prev : null));
    }
    setTimeout(() => {
      refreshOrderDetailsRef.current?.();
    }, 0);
  }
}, [allowExtra, detailRow?.isExtra]);
const safeTrim = (v: any) => {
  if (typeof v === "string") return v.trim();
  if (typeof v === "number" || typeof v === "boolean") return String(v).trim();
  return "";
};

  const handleComplete = useCallback(async (maskArg?: string) => {
  if (scanMode === "replaceBox") {
    if (!rbStep2) {
      await handleGetLocationCodeInfo(locationCode);
      resetScanInput(true);
      return;
    }
    const mask = safeTrim(maskArg ?? locationCode);   
    if (!mask || !rbSO) { resetScanInput(true); return; }
  const codeForUpdate =
    (Number.isFinite(rbChildCode!) ? rbChildCode :
     Number.isFinite(orderCodeBySO[rbSO]) ? orderCodeBySO[rbSO] :
     undefined);

  if (!Number.isFinite(codeForUpdate)) {
    setErrorMsg("Không xác định được CODE của đơn con để cập nhật thùng.");
    showToast("Không xác định được CODE của đơn con để cập nhật thùng.", ENumToastType.ERROR);
    resetScanInput(true);
    return;
  }
   try {
  setIsSubmitting(true);

  const res: any = await updateRef.current?.fetchData?.({
    Code: Number(codeForUpdate),
    SO: rbSO,
    CurrentCaseMask: mask,
  });

  // helper: ObjectReturn có giá trị?
  const hasValue = (v: any) => {
    if (v === null || v === undefined) return false;
    if (typeof v === "string") return v.trim().length > 0;
    if (Array.isArray(v)) return v.length > 0;
    if (typeof v === "object") return Object.keys(v).length > 0;
    // số/bool: coi khác 0/false là có giá trị
    if (typeof v === "number") return v !== 0 && !Number.isNaN(v);
    if (typeof v === "boolean") return v === true;
    return !!v;
  };

  const status = Number(res?.StatusCode ?? NaN);

  if (status === 0 && hasValue(res?.ObjectReturn)) {
    // ✅ THÀNH CÔNG
    setRbCurrentMask(mask);
    setLocationCode("");
    setIsFocusLocation(true);
    setRbStep2(false);
    setRbSO("");
    setRbTopTitle("");
    setRbChildCode(undefined);

    showToast(`Đã gán thùng mới: ${mask}`, ENumToastType.SUCCESS);
  } else if (status === 500) {
    const msg = String(res?.ErrorString || "Có lỗi xảy ra (500).");
    setErrorMsg(msg);
    showToast(msg, ENumToastType.ERROR);
  } else {
    const msg =
      String(res?.ErrorString || "Cập nhật thùng thất bại hoặc phản hồi không hợp lệ.");
    setErrorMsg(msg);
    showToast(msg, ENumToastType.ERROR);
  }
} catch (e: any) {
  const msg = String(e?.message || "Không thể cập nhật thùng.");
  setErrorMsg(msg);
  showToast(msg, ENumToastType.ERROR);
} finally {
  setIsSubmitting(false);
  resetScanInput(true);
}

    return;
  }

  if (scanMode === "orderSplit") {
    await handleAddOrderSplit();
    resetScanInput(true);
    return;
  }

  setShowSuccess(true);
setAllowEmptySuccessGroup(true);  
setIsFocusLocation(false);
resetScanInput(false);
}, [scanMode, rbStep2, locationCode, rbSO, handleGetLocationCodeInfo, handleAddOrderSplit, resetScanInput]);

const enterLockRef = useRef(false);
const autoEnterTimerRef = useRef<NodeJS.Timeout | null>(null);





const lastFiredRef = useRef<string>("");




  // CHIA HÀNG
const reopenScan = useCallback(() => {
  if (splitItems.length > 0) {
    setScanMode("split");      
    setShowScanBox(true);        
    setShowSuccess(true);      
    setIsFocusLocation(false);   
    setLocationCode("");         
    return;
  }

  setScanMode("split");
  setShowScanBox(true);
  setShowSuccess(false);
  setRbStep2(false);
  setRbTopTitle("");
  setRbCurrentMask("");
  setLocationCode("");
  setIsFocusLocation(true);
}, [splitItems.length]);

const lastScanRef = useRef<string>("");

const handleScanBlur = useCallback(
  async (raw?: string, opts?: { dontEcho?: boolean }) => {
    if (ignoreNextBlurRef.current) {
      ignoreNextBlurRef.current = false;
      return;
    }

    const v = String(raw ?? lastScanRef.current ?? locationCode).trim();
    if (!v) return;

    if (!opts?.dontEcho) setLocationCode(v);

    if (scanMode === "replaceBox") {
      // giữ nguyên logic replace cũ
      if (!rbStep2) await handleGetLocationCodeInfo(v);
      else await handleComplete(v);
    } else if (scanMode === "orderSplit") {
      await handleAddOrderSplit(v);        
    } else {
      await handleScanBarcode(v);          
    }
  },
  [locationCode, scanMode, rbStep2, handleGetLocationCodeInfo, handleComplete, handleAddOrderSplit, handleScanBarcode]
);

  const openReplaceBoxScan = useCallback(() => {
    setScanMode("replaceBox");
    setShowScanBox(true);
    setShowSuccess(false);
    setRbStep2(false);
    setRbSO("");
    setRbTopTitle("");
    setRbCurrentMask("");
    setLocationCode("");
    setIsFocusLocation(true);
  }, []);

const successBackToScan = useCallback(() => {
  // Tắt trạng thái SuccessGroup
  setShowSuccess(false);
  setAllowEmptySuccessGroup(false);
  setRbSO("");

  if (splitItems.length > 0) {
    // ĐÃ có SKU trong "DANH SÁCH SẢN PHẨM CHIA HÀNG"
    // -> đóng overlay, quay về footer, KHÔNG mở lại scan split
    setShowScanBox(false);
    setIsFocusLocation(false);
    // giữ nguyên scanMode hiện tại (thường là "split")
 } else {
  setScanMode("split");
  setShowScanBox(true);
  setLocationCode("");
 setShowSuccess(false);     
 setIsFocusLocation(true)
}

}, [splitItems.length]);

  
const ignoreNextBlurRef = useRef(false);



  const goProducts = useCallback(() => {
    setShowScanBox(false);
    setShowSuccess(false);
  }, []);
  const goOrders = useCallback(() => {
    setScanMode("orderSplit");
    setShowScanBox(true);
    setShowSuccess(false);
    setLocationCode("");
    setIsFocusLocation(true);
  }, []);

  useFocusEffect(
    useCallback(() => {
      const sub = BackHandler.addEventListener("hardwareBackPress", handleBack);
      return () => sub.remove();
    }, [handleBack])
  );

  // quyết định mode lúc vào màn
// quyết định mode lúc vào màn — DÙNG CurrentCaseMask để quyết định
const initialModeDecidedRef = useRef(false);

useEffect(() => {
  if (initialModeDecidedRef.current) return;
  if (!masterCode) return;

  (async () => {
    try {
      const res: any = await splitMasterRef.current?.fetchData?.({ Code: masterCode });

      // dùng helper đã có sẵn
      const obj = unwrapApiFirst(res);
      // Ưu tiên quyết định theo CurrentCaseMask
      const hasMask =
        obj && obj.CurrentCaseMask != null && String(obj.CurrentCaseMask).trim() !== "";

      // (tuỳ chọn) vẫn có thể tham khảo ListChild, nhưng rule mới ưu tiên CurrentCaseMask
      const list = obj?.ListChild;
      const hasChildren = Array.isArray(list) && list.length > 0;

      setScanMode(hasMask ? "split" : "replaceBox");
    } catch {
      // lỗi API: mặc định yêu cầu đóng thùng trước
      setScanMode("replaceBox");
    } finally {
      setShowScanBox(true);
      setShowSuccess(false);
      setRbStep2(false);
      setLocationCode("");
      setIsFocusLocation(true);
      initialModeDecidedRef.current = true;
    }
  })();
}, [masterCode]);

  // Khi splitItems thay đổi, rebuild lại orderDetails theo localSplit hiện tại
useEffect(() => {
  if (!allowExtra) return;            // chỉ cần khi đang cho phép extra
  if (orderAccs.length === 0) return; // chưa có đơn thì khỏi refresh
  // Rebuild tất cả đơn theo splitItems mới
  refreshOrderDetailsRef.current?.();
}, [splitItems, allowExtra, orderAccs.length]);

useEffect(() => {
  return () => {
    if (autoEnterTimerRef.current) {
      clearTimeout(autoEnterTimerRef.current);
      autoEnterTimerRef.current = null;
    }
  };
}, []);
const prevAllowExtraRef = useRef(allowExtra);

useEffect(() => {
  const prev = prevAllowExtraRef.current;

  // vừa chuyển từ BẬT -> TẮT
  if (prev && !allowExtra) {
    const removed = splitItems.filter(x => Number(x.typedata) === 2).length;

    showToast(
      removed > 0
        ? `Đã tắt "Cho phép thêm sản phẩm ngoài đơn". Đã loại ${removed} SKU ngoài đơn khỏi danh sách.`
        : `Đã tắt "Cho phép thêm sản phẩm ngoài đơn".`,
      ENumToastType.INFO
    );
  }

  prevAllowExtraRef.current = allowExtra;
}, [allowExtra, splitItems, showToast]);

  /* ====== Derivations cho ScanActionBox theo variant ====== */
  const isReplace = scanMode === "replaceBox";
  const isOrderSplit = scanMode === "orderSplit";

  const titleForScan = isReplace
    ? (rbStep2 ? "QUÉT SẢN PHẨM CẦN CHIA" : "QUÉT ĐƠN HÀNG CẦN THAY THÙNG")
    : (isOrderSplit ? "QUÉT ĐƠN HÀNG CẦN CHIA" : "QUÉT SẢN PHẨM CẦN CHIA");

  const submitLabelForScan = isReplace
    ? (rbStep2 ? "HOÀN TẤT" : "QUÉT THÙNG")
    : "HOÀN TẤT";

  const disableSubmitForScan = isReplace ? !locationCode.trim() : false;

  const placeholderForScan = isReplace
    ? (rbStep2 ? "Nhập mã thùng mới" : "Nhập/Quét SO đơn con")
    : (isOrderSplit ? "Nhập hoặc quét mã ĐƠN HÀNG" : "Nhập hoặc quét mã sản phẩm");

  /* ================== Render ================== */
  return (
    <SafeAreaView style={styles.safe} edges={["bottom"]}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <View style={styles.container}>
         <ScrollView
  contentContainerStyle={styles.scrollInner}
  refreshControl={
    <RefreshControl
      refreshing={refreshing}
      onRefresh={() => refreshOrderDetails()} // làm mới tất cả đơn đang add
    />
  }
>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>THÔNG TIN ĐƠN HÀNG</Text>

              <InfoRow label="Mã đơn hàng" value={so || "—"} />
              <InfoRow label="Ngày giao hàng gần nhất" value={deliveryDate || "—"} />
              <InfoRow label="Số đơn hàng phải chia" value={`${String(noOfChild).padStart(2, "0")} đơn`} />
              <InfoRow label="Tổng số SKU" value={fmtNum(sku)} />
              <InfoRow label="Tổng số sản phẩm" value={fmtNum(confirmedQty)} />

              <View style={styles.switchRow}>
                <Text style={styles.linkText}>Cho phép thêm sản phẩm không thuộc đơn hàng</Text>
                <Toggle value={allowExtra} onValueChange={setAllowExtra} />
              </View>
            </View>

              {/* ===== DANH SÁCH SẢN PHẨM CHIA HÀNG ===== */}
            {splitItems.length > 0 && (
              <View style={prod.accordion}>
                <TouchableOpacity
                  activeOpacity={0.8}
                  style={prod.header}
                  onPress={() => setExpandSplitItems(v => !v)}
                >
                  <Text style={prod.headerLeftText}>1. DANH SÁCH SẢN PHẨM CHIA HÀNG</Text>
                  <Text style={prod.headerRightText}>
                    | {String(splitItems.length).padStart(2, "0")} SKU
                  </Text>
                  <Text style={prod.headerChevron}>{expandSplitItems ? "▲" : "▼"}</Text>
                </TouchableOpacity>

                {expandSplitItems && (
                  <View style={prod.body}>
                    {splitItems.map((it, idx) => (
                      <View key={`${it.barcode}-${idx}`} style={[prod.row, idx > 0 && prod.rowSep]}>
                        <Image
                          source={{ uri: it.imageThumb || "https://via.placeholder.com/40x40.png" }}
                          style={prod.thumb}
                        />
                        <View style={{ flex: 1 }}>
                          <Text style={prod.name} numberOfLines={1}>{it.productName}</Text>
                          <Text style={prod.barcode}>{it.barcode}</Text>
                        </View>
                        <View>
                          <Text style={prod.qtyOk}>
                            SL đơn  : <Text style={prod.qtyOkNum}>{it.orderQty}</Text>
                          </Text>
                          <Text style={prod.qtyRemain}>
                            SL còn  : <Text style={prod.qtyRemainNum}>{it.remainQty}</Text>
                          </Text>
                        </View>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            )}

            {/* ===== DANH SÁCH ĐƠN HÀNG CẦN CHIA (orderSplit) ===== */}
            {orderAccs.length > 0 && orderAccs.map((o, idx) => (
              <View key={o.so} style={ord.accordion}>
                <TouchableOpacity
                  activeOpacity={0.8} 
                  style={ord.header}
                  onPress={() => {
                    // đóng danh sách sản phẩm khi chuyển qua đơn
                    setExpandSplitItems(false);

                    const willExpand = !orderAccs[idx]?.expanded;

                    // chỉ giữ đơn đang bấm, các đơn khác đóng
                    setOrderAccs(prev =>
                      prev.map((item, i) => ({ ...item, expanded: i === idx ? willExpand : false }))
                    );

                    // auto-select item đầu nếu có dữ liệu
                    if (willExpand) {
                      const rows = orderDetails[o.so] ?? [];
                      if (rows.length > 0) {
                        openDetailSheet(o, rows[0]);
                      }
                    } else {
                      setDetailVisible(false);
                      setSelectedItemKey(null); 
                    }

                  }}
                >

                  <Text style={ord.headerLeftText} numberOfLines={1}>
                    {`${idx + 2}. ${o.so}${o.clientName ? " | " + o.clientName : ""}`}
                  </Text>

                  {/* nhóm bên phải */}
                  <View style={ord.rightWrap}>
  {/* nếu muốn tổng SKU hiện tại của list */}
  <Text style={ord.headerRightText}>{`| ${pad2(skuCountFor(o.so))} SKU`}</Text>

  {/* hoặc nếu muốn chỉ đếm SKU còn cần chia */}
  {/* <Text style={ord.headerRightText}>{`| ${pad2(skuRemainCountFor(o.so))} SKU`}</Text> */}

  <Text style={ord.headerChevron}>{o.expanded ? "▲" : "▼"}</Text>
</View>

                </TouchableOpacity>

                {o.expanded && (
                  <>
                    {o.mask !== "" && (
                      <View style={ord.banner}>
                        <Text style={ord.bannerText}>THÙNG HÀNG : {o.mask}</Text>
                      </View>
                    )}

                    {/* Danh sách chi tiết sản phẩm của đơn */}
                    {(orderDetails[o.so] ?? []).map((it, iidx) => {
                      const extra = it.isExtra === true;
                      const isSelected = selectedItemKey === `${o.so}:${it.barcode}`; // ✅

                      return (
                        <TouchableOpacity
                          key={`${it.code}-${iidx}`}
                          activeOpacity={0.9}
                          style={[
                            ord.itemRow,
                            iidx > 0 && ord.itemRowSep,
                            isSelected && ord.itemRowSelected, // ✅
                          ]}
                          onPress={() => {
                            setSelectedItemKey(`${o.so}:${it.barcode}`); // ✅ đánh dấu chọn
                            openDetailSheet(o, it, iidx);
                          }}
                        >
                          <Image source={{ uri: it.imageThumb || "https://via.placeholder.com/40x40.png" }} style={ord.itemThumb} />
                          <View style={{ flex: 1 }}>
                            <Text style={[ord.itemName, extra && ord.extraText]} numberOfLines={1}>
                              {it.productName}
                            </Text>
                            <Text style={[ord.itemBarcode, extra && ord.extraText]}>
                              {it.barcode}
                            </Text>
                          </View>
                          <View>
                            <Text style={ord.itemQtyOk}>
                              SL đơn  : <Text style={ord.itemQtyOkNum}>{it.confirmedQty}</Text>
                            </Text>
                            <Text style={ord.itemQtyChia}>
                              SL chia : <Text style={ord.itemQtyRemainNum}>{it.remainQty}</Text>
                              {" | "}
                              <Text style={ord.itemQtyChiaNum}>{it.quantity}</Text>
                            </Text>
                          </View>
                        </TouchableOpacity>
                      );
                    })}
                  </>
                )}
              </View>
            ))}


          </ScrollView>

          {/* ===== OVERLAY SCAN ===== */}
      {showScanBox && (
  <>
    {!shouldShowSuccessGroup && <View style={styles.dim} pointerEvents="auto" />}

    <View style={styles.scanOverlay}>
    <ScanActionBox
    key={scanKey}
  variant={isReplace ? "replace" : (isOrderSplit ? "orderSplit" : "split")}
  hideTitle={isReplace && rbStep2}
  topTitle={isReplace && rbStep2 ? rbTopTitle : undefined}
  currentCaseMask={isReplace && rbStep2 ? rbCurrentMask : undefined}
  onSuccessBack={successBackToScan}
  onSuccessGoProducts={openClearDialog}
  onSuccessGoOrders={goOrders}

  title={titleForScan}
  placeholder={placeholderForScan}
  value={locationCode}
onChangeValue={(raw) => {
  if (suppressEchoRef.current) return;      
  const s = String(raw ?? "");
  lastScanRef.current = s;
  setLocationCode(s);
}}



onBlurValue={(v) => handleScanBlur(v, { dontEcho: true })}

  onInputEnter={(text) => {
    const v = String(text ?? locationCode).trim();
    if (!v) return;

    ignoreNextBlurRef.current = true; 

    if (scanMode === "replaceBox") {
      if (rbStep2) { handleComplete(v); }
      else         { handleGetLocationCodeInfo(v); }
    } else if (scanMode === "orderSplit") {
      handleAddOrderSplit(v);
    } else {
      handleScanBarcode(v);
    }

 
  }}


  requestFocus={isFocusLocation}
  isFocus={isFocusLocation}
  onBack={handleBack}
  onSubmit={() => handleComplete()}
  disableSubmit={disableSubmitForScan}
  loadingSubmit={isSubmitting}
  submitLabel={submitLabelForScan}
  showSuccessGroup={shouldShowSuccessGroup}
/>

    </View>
  </>
)}


          {/* ===== FOOTER ===== */}
          <View style={styles.footer}>
            <TouchableOpacity style={[styles.btn, styles.btnBack]} onPress={handleBack}>
              <Text style={[styles.btnText, { color: "#1d7a44" }]}>QUAY VỀ</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.btn, styles.btnBox]} onPress={openReplaceBoxScan}>
              <Text style={[styles.btnText, { color: "#fff" }]}>ĐÓNG THÙNG</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.btn, styles.btnShip]} onPress={reopenScan}>
              <Text style={[styles.btnText, { color: "#fff" }]}>CHIA HÀNG</Text>
            </TouchableOpacity>
          </View>

          {/* Dialogs */}
          <CDialog
            visible={showClearDlg}
            onClose={() => setShowClearDlg(false)}
            useV2Style
            title="KẾT THÚC CHIA SẢN PHẨM"
            titleBarColor="#FD7676"
            okText="CHẤP NHẬN"
            closeText="ĐÓNG"
            okButtonColor="#FD7676"
            cancelButtonColor="#FFFFFF"
            onPressOK={confirmClearProducts}
            message={
              <View style={{ alignItems: "center" }}>
                <Text style={{ color: "#6B7280", marginBottom: 6 }}>
                  Hiện đang chia hàng cho
                </Text>
                <Text style={{ color: "#FD7676", fontWeight: "800", fontSize: 14 }}>
                  {String(splitItems.length).padStart(2, "0")} SKU
                </Text>
                <Text style={{ textAlign: "center" }}>
                  Bạn có chắc chắn muốn xóa các sản phẩm này để tiến hành chia hàng cho nhóm
                  sản phẩm mới hay không?
                </Text>
              </View>
            }
          />
          <CDialog
            visible={!!errorMsg}
            onClose={() => setErrorMsg(null)}
            useV2Style
            title="LỖI TỪ MÁY CHỦ"          // ⬅️ đổi tiêu đề chung
            titleBarColor="#FD7676"
            okText="ĐỒNG Ý"
            closeText="ĐÓNG"
            okButtonColor="#FD7676"
            cancelButtonColor="#FFFFFF"
            onPressOK={() => setErrorMsg(null)}
            message={<Text style={{ textAlign: "center" }}>{errorMsg}</Text>}
          />
        </View>
        <OrderSplitDetailSheet
          visible={detailVisible}
          data={
            detailVisible && detailRow
              ? {
                so: detailContext?.so ?? "",
                clientName: detailContext?.clientName,
                productName: detailRow.productName,
                barcode: detailRow.barcode,
                imageThumb: detailRow.imageThumb,
                confirmedQty: detailRow.confirmedQty,
                remainQty: detailRow.remainQty,
                isNew: detailRow.isNew === true,
              }
              : null
          }
          onClose={closeDetailSheet}
          onSubmitShare={submitSplitQty}
          onNext={goToNextInSheet}   // <-- thay vì closeDetailSheet
        />
      </KeyboardAvoidingView>

    </SafeAreaView>
  );
};

/* =============== Sub components & styles =============== */
const InfoRow: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <View style={styles.infoRow}>
    <Text style={styles.infoLabel}>{label}</Text>
    <Text style={styles.infoValue}>: {value}</Text>
  </View>
);

export default SrcSplitDetail;
