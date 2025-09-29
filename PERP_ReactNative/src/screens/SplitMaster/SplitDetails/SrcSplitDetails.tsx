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
const FILTER = "StatusID~eq~3~and~Typedata~eq~2";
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

  // replaceBox – SO đơn con sau khi quét bước 1
  const [rbSO, setRbSO] = useState<string>("");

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

  // Refs cho từng API để dùng trong callbacks mà không làm đổi deps
  const listRef = useRef(apis.GetListOrderMasterSplit);
  const splitMasterRef = useRef(apis.GetOrderMasterSplit);
  const childRef = useRef(apis.GetOrderMasterBySO);
  const updateRef = useRef(apis.UpdateOrderMaster);
  const detailRef = useRef(apis.GetOrderDetailByBarcode);
  const listDetailRef = useRef(apis.GetListOrderDetail);
  const updateDetailRef = useRef(apis.UpdateOrderDetail);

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
  
const shouldShowSuccessGroup = showSuccess;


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

  const openDetailSheet = useCallback((order: OrderAcc, row: OrderDetailRow) => {
    setDetailContext({ so: order.so, clientName: order.clientName });
    setDetailRow(row);
    setSelectedOrderSO(order.so);                     // lưu SO hiện tại
    setSelectedItemKey(`${order.so}:${row.barcode}`); // đánh dấu item đang chọn
    setDetailVisible(true);
  }, []);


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

  /* === Build rows theo 3 trường hợp === */
  const buildOrderDetailRows = useCallback(
    (apiItems: ApiOrderDetail[], localSplit: SplitItem[], canExtra: boolean): OrderDetailRow[] => {
      // set để chống trùng
      const apiBarcodes = new Set(apiItems.map(it => String(it.Barcode ?? "")));
      const apiCOs = new Set(apiItems.map(it => String(it.COProduct ?? "")));

      // 1) luôn render tất cả item từ API
      const rows: OrderDetailRow[] = apiItems.map(it => ({
        code: Number(it.Code),
        barcode: String(it.Barcode ?? ""),
        productName: String(it.ProductName ?? ""),
        imageThumb: it.ImageThumb ? String(it.ImageThumb) : undefined,
        confirmedQty: Number(it.ConfirmedQuantity ?? 0),
        remainQty: Number(it.RemainQuantity ?? 0),
        quantity: Number(it.Quantity ?? 0),
        isExtra: false,
        isNew: false,
        coProduct: it.COProduct,
        typeData: it.TypeData,      // ⬅️ giữ nguyên
    // ⬅️ giữ nguyên

      }));

      if (canExtra) {
        // extra do typedata = 2
        localSplit
          .filter(x => Number(x.typedata) === 2)
          .forEach(ls => {
            const bc = String(ls.barcode ?? "");
            if (!bc || apiBarcodes.has(bc)) return;
            rows.push({
              code: Number(ls.code ?? 0),
              barcode: bc,
              productName: String(ls.productName ?? ""),
              imageThumb: ls.imageThumb,
              confirmedQty: Number(ls.orderQty ?? 0),
              remainQty: Number(ls.remainQty ?? 0),
              quantity: Number(ls.orderQty ?? 0),
              isExtra: true,
              isNew: true,
            });
          });

        // extra do trùng COProduct (có thể không phải typedata=2)
        localSplit.forEach(ls => {
          const bc = String(ls.barcode ?? "");
          const co = String(ls.coProduct ?? "");
          if (!co) return;
          const sameCO = apiCOs.has(co);
          const notYet = bc && !apiBarcodes.has(bc) && !rows.some(r => r.barcode === bc);
          if (sameCO && notYet) {
            rows.push({
              code: Number(ls.code ?? 0),
              barcode: bc,
              productName: String(ls.productName ?? ""),
              imageThumb: ls.imageThumb,
              confirmedQty: Number(ls.orderQty ?? 0),
              remainQty: Number(ls.remainQty ?? 0),
              quantity: Number(ls.orderQty ?? 0),
              isExtra: true,
              isNew: Number(ls.typedata) === 2,  // chỉ tô đỏ + nhãn nếu đúng typedata=2
            });
          }
        });
      }

      return rows;
    },
    []
  );
// ⬇️ thay TOÀN BỘ refreshOrderDetails bằng phiên bản này
const refreshOrderDetails = useCallback(
  async (soKey?: string): Promise<OrderDetailRow[] | undefined> => {
    setRefreshing(true);
    try {
      if (soKey) {
        // refresh đúng 1 đơn theo childCode
        const childCode = orderCodeBySO[soKey];
        if (!Number.isFinite(childCode)) return;

        const listRes: any = await listDetailRef.current?.fetchData?.({ SO: childCode });
        const apiItems = unwrapApiArray(listRes) as ApiOrderDetail[];

        const rows = buildOrderDetailRows(apiItems, splitItems, !!allowExtra);
        setOrderDetails(prev => ({ ...prev, [soKey]: rows }));
        return rows; // ⬅️ TRẢ VỀ rows để submitSplitQty dùng chọn "next"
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
const   submitSplitQty = useCallback(async (qty: number) => {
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
const ok = !resUpd || resUpd?.StatusCode === 0 || resUpd?.isSuccess || resUpd?.Success;
if (ok) {
  showToast(`Đã chia ${qty} cho ${detailRow.productName}`, ENumToastType.SUCCESS);
} else {
  const m = String(resUpd?.Message || "Cập nhật số lượng thất bại");
  showToast(m, ENumToastType.ERROR);
}
    // 🔁 reload lại danh sách của đúng đơn (theo childCode) & CHỌN NEXT
    const rows = await refreshOrderDetails(soKey);
    if (rows && rows.length > 0) {
      const curIdx = rows.findIndex(r => r.barcode === detailRow.barcode);

      // Ưu tiên next có remainQty > 0; nếu không, lấy item kế tiếp theo index; nếu hết thì đóng
      const nextByRemain = rows.slice(curIdx + 1).find(r => (r.remainQty ?? 0) > 0)
                        || rows.find(r => (r.remainQty ?? 0) > 0 && r.barcode !== detailRow.barcode);
      const fallbackNext = rows[curIdx + 1];

      const nextRow = nextByRemain || fallbackNext;

      if (nextRow) {
        // mở/giữ sheet và focus vào item kế tiếp
        const ord = orderAccs.find(o => o.so === soKey);
        if (ord) {
          // đảm bảo accordion của đơn đang expand
          setOrderAccs(prev => prev.map(x => ({ ...x, expanded: x.so === soKey })));
          // highlight & mở sheet
          setSelectedItemKey(`${soKey}:${nextRow.barcode}`);
          openDetailSheet(ord, nextRow);
        }
      } else {
        // không còn item kế tiếp => đóng sheet và hiện success
        setDetailVisible(false);
        setShowScanBox(true);
        setShowSuccess(true);
      }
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
      setShowSuccess(true);
      setShowScanBox(true);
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
  }, [navigation, showScanBox, scanMode]);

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

  const curIdx = rows.findIndex(r => r.barcode === detailRow.barcode);

  // Ưu tiên item còn SL > 0; fallback là item kế tiếp
  const nextByRemain =
    rows.slice(curIdx + 1).find(r => (r.remainQty ?? 0) > 0) ||
    rows.find(r => (r.remainQty ?? 0) > 0 && r.barcode !== detailRow.barcode);

  const fallbackNext = rows[curIdx + 1];
  const nextRow = nextByRemain || fallbackNext;

  if (nextRow) {
    const ord = orderAccs.find(o => o.so === soKey);
    if (ord) {
      // Giữ đúng đơn đang expand + highlight item kế
      setOrderAccs(prev => prev.map(x => ({ ...x, expanded: x.so === soKey })));
      setSelectedItemKey(`${soKey}:${nextRow.barcode}`);
      openDetailSheet(ord, nextRow); // sheet vẫn mở
    }
  } else {
    // KHÔNG đóng sheet khi đã hết — giữ nguyên item hiện tại
    // (tuỳ chọn) có thể show toast / setErrorMsg('Đã là sản phẩm cuối cùng')
  }
}, [detailRow, detailContext?.so, orderAccs, orderDetails, openDetailSheet]);

  const hasCaseMask = (v: any) => v != null && String(v).trim() !== "";
  const unwrapApiFirst = (res: any) => {
    const raw = res?.ObjectReturn ?? res?.data ?? res;
    return Array.isArray(raw) ? raw[0] : raw;
  };
  const unwrapApiArray = (res: any): any[] => {
    const raw = res?.ObjectReturn ?? res?.data ?? res;
    if (Array.isArray(raw)) return raw;
    if (Array.isArray(raw?.data)) return raw.data;
    if (Array.isArray(raw?.List)) return raw.List;
    return [];
  };





  /* === Thêm ĐƠN vào accordion + fetch chi tiết === */
  const handleAddOrderSplit = useCallback(async () => {
    const trimmed = locationCode.trim();
    if (!trimmed || isSubmitting) return;

    if (splitItems.length === 0) {
      setErrorMsg("Vui lòng quét sản phẩm cần chia trước khi quét mã đơn hàng");
      return;
    }
    if (!masterCode) {
      setErrorMsg("Chưa có Code đơn cha để gọi GetOrderMasterBySO.");
      return;
    }

    try {
      setIsSubmitting(true);
      const res: any = await childRef.current?.fetchData?.({ SO: trimmed, ParentID: masterCode });
      const obj = unwrapApiFirst(res);

      // Check CaseMask
      if (!hasCaseMask(obj?.CurrentCaseMask)) {
        setErrorMsg(
          "KHÔNG TỒN TẠI DATA\n\nHiện KHÔNG tồn tại dữ liệu THÙNG HÀNG của đơn hàng.\n\nVui lòng xác lập thùng hàng chứa sản phẩm cho đơn hàng này."
        );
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
        return;
      }

      // === Gọi danh sách chi tiết của đơn (SO := Code) ===
      const listRes: any = await listDetailRef.current?.fetchData?.({ SO: childCode });
      const apiItems = unwrapApiArray(listRes) as ApiOrderDetail[];

      // Ghép theo 3 case
      // Ghép theo 3 case
      const rows = buildOrderDetailRows(apiItems, splitItems, !!allowExtra);
      setOrderDetails(prev => ({ ...prev, [soChild]: rows }));
      if (rows.length > 0) {
        setDetailContext({ so: soChild, clientName: client });
        setDetailRow(rows[0]);
        setSelectedOrderSO(soChild);                                // ✅
        setSelectedItemKey(`${soChild}:${rows[0].barcode}`);        // ✅ đánh dấu item đầu
        setDetailVisible(true);
        setOrderCodeBySO(prev => ({ ...prev, [soChild]: childCode }));

      }
      // ======= TẮT SCANMODE orderSplit SAU KHI QUÉT XONG =======
      setScanMode("split");        // về lại mode chia hàng
      setShowScanBox(false);       // đóng overlay ScanActionBox
      setShowSuccess(false);
      setLocationCode("");
      setIsFocusLocation(false);

      // (khuyến nghị) focus vào list đơn vừa thêm: collapse list sản phẩm & expand đơn này
      setExpandSplitItems(false);
      setOrderAccs(prev => prev.map(x => ({ ...x, expanded: x.so === soChild })));
      // =========================================================

      showToast(`Đã thêm đơn: ${soChild}`, ENumToastType.SUCCESS);

      setLocationCode("");
      setIsFocusLocation(true);
    } finally {
      setIsSubmitting(false);
    }
  }, [locationCode, isSubmitting, splitItems, masterCode, allowExtra, buildOrderDetailRows]);

  // điều kiện tối thiểu để coi là hợp lệ khi scan barcode
  const isValidDetail = (obj: any) => {
    const hasBarcode = typeof obj?.Barcode === "string" && obj.Barcode.trim().length > 0;
    const hasCodeNum = Number.isFinite(Number(obj?.Code));
    const hasName = typeof obj?.ProductName === "string" && obj.ProductName.trim().length > 0;
    return hasBarcode && (hasCodeNum || hasName);
  };

  // replaceBox – bước 1: nhập/blur SO đơn con
  const handleGetLocationCodeInfo = useCallback(async (code: string) => {
    const trimmed = code?.trim();
    if (!trimmed || scanMode !== "replaceBox" || rbStep2 || !masterCode) return;

    try {
      setIsSubmitting(true);
      const res: any = await childRef.current?.fetchData?.({ SO: trimmed, ParentID: masterCode });
      const obj = unwrapApiFirst(res);

      const soChild = obj?.SO ?? trimmed;
      const store = obj?.ClientName ?? obj?.TypedataName ?? "";
      const mask = obj?.CurrentCaseMask ?? "";

      setRbSO(String(soChild));
      setRbTopTitle([soChild, store].filter(Boolean).join(" | "));
      setRbCurrentMask(mask ? String(mask) : "");
      setRbStep2(true);
      setLocationCode("");
      setShowSuccess(false);
      setIsFocusLocation(true);
      showToast(`Đã nạp thông tin đơn ${soChild}. Vui lòng quét mã thùng mới.`, ENumToastType.INFO);

    } finally { setIsSubmitting(false); }
  }, [scanMode, rbStep2, masterCode]);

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

  const mapDetailToItem = useCallback((obj: any): SplitItem => ({
    code: toNum(obj?.Code),
    barcode: String(obj?.Barcode ?? ""),
    productName: String(obj?.ProductName ?? ""),
    imageThumb: obj?.ImageThumb ? String(obj.ImageThumb) : undefined,
    orderQty: toNum(obj?.Quantity),
    remainQty: toNum(obj?.RemainQuantity),
    typedata: toNum(obj?.TypeData ?? obj?.Typedata ?? obj?.TypeDataID ?? obj?.TypeDataId),
    coProduct: obj?.COProduct ?? obj?.CoProduct ?? obj?.COPRODUCT ?? obj?.coProduct,
  }), []);

const handleScanBarcode = useCallback(async () => {
  const barcode = locationCode.trim();
  if (!barcode || isSubmitting) return;

  // ✅ KHÓA QUÉT Ở SPLIT KHI allowExtra TẮT
  if (scanMode === "split" && !allowExtra) {
    setErrorMsg("Đã tắt 'Cho phép thêm sản phẩm'. Vào mục ĐƠN HÀNG CẦN CHIA để thao tác hoặc bật lại tuỳ chọn.");
    return;
  }

    try {
      setIsSubmitting(true);

      let codeForSplit = splitChildCodeRef.current ?? splitChildCode;
      if (!codeForSplit) codeForSplit = await ensureChildCode();
      if (!codeForSplit) {
        setErrorMsg("Chưa có Code đơn con để gọi GetOrderDetailByBarcode.");
        return;
      }

      const res: any = await detailRef.current?.fetchData?.({ Barcode: barcode, SO: codeForSplit });
      const apiOK = res?.StatusCode === 0 || res?.isSuccess === true || res?.Success === true || typeof res?.StatusCode === "undefined";
      const obj = unwrapApiFirst(res);

      if (!apiOK || !isValidDetail(obj)) {
        const msg = res?.Message || res?.ErrorMessage || "Mã barcode không hợp lệ hoặc không thuộc đơn hàng.";
        setErrorMsg(String(msg));
        return;
      }

      const td = Number(obj?.Typedata);
      if (td === 2 && !allowExtra) {
        setErrorMsg("Sản phẩm thuộc nhóm Typedata = 2. Bạn đang tắt 'Cho phép thêm sản phẩm không thuộc đơn hàng'. Hãy bật switch để thêm sản phẩm này.");
        return;
      } 
      
      const newItem = mapDetailToItem(obj);
      setSplitItems(prev => {
        const i = prev.findIndex(x => x.barcode === newItem.barcode);
        if (i >= 0) { const cp = [...prev]; cp[i] = newItem; return cp; }
        return [newItem, ...prev];
      });
      showToast(`Đã thêm SKU: ${newItem.productName} (${newItem.barcode})`, ENumToastType.SUCCESS);

      setExpandSplitItems(true);
      setLocationCode("");
      setIsFocusLocation(true);
    } finally {
      setIsSubmitting(false);
    }
    
  }, [locationCode, splitChildCode, ensureChildCode, mapDetailToItem, isSubmitting, allowExtra]);
  // Khi tắt allowExtra, dọn sạch item ngoài đơn & refresh lại danh sách
// Khi tắt allowExtra, dọn SKU ngoài đơn & refresh lại danh sách (không phụ thuộc refreshOrderDetails)
useEffect(() => {
  if (!allowExtra) {
    // 1) Gỡ SKU ngoài đơn ra khỏi splitItems (chỉ set khi có thay đổi)
    setSplitItems(prev => {
      const next = prev.filter(x => Number(x.typedata) !== 2);
      return next.length === prev.length ? prev : next;
    });

    // 2) Nếu đang xem item extra thì đóng sheet (chỉ set khi cần)
    if (detailRow?.isExtra) {
      setDetailVisible(false);
      setSelectedItemKey(prev => (prev == null ? prev : null));
    }

    // 3) Refresh lại toàn bộ orderDetails ở tick tiếp theo
    //    (không đưa refreshOrderDetails vào deps để tránh vòng lặp)
    setTimeout(() => {
      refreshOrderDetailsRef.current?.();
    }, 0);
  }
  // Khi bật lại allowExtra: không auto khôi phục extra (đúng yêu cầu "tắt là mất")
}, [allowExtra, detailRow?.isExtra]);


  const handleComplete = useCallback(async () => {
    if (scanMode === "replaceBox") {
      if (!rbStep2) {
        await handleGetLocationCodeInfo(locationCode);
        return;
      }
      const mask = locationCode.trim();
      if (!mask || !rbSO) return;

      try {
        setIsSubmitting(true);
        await updateRef.current?.fetchData?.({ SO: rbSO, CurrentCaseMask: mask });
        setRbCurrentMask(mask);
        setLocationCode("");
        setIsFocusLocation(true);
        setRbStep2(false); setRbSO(""); setRbTopTitle("");
        showToast(`Đã gán thùng mới: ${mask}`, ENumToastType.SUCCESS);

      } finally { setIsSubmitting(false); }
      return;
    }

    if (scanMode === "orderSplit") {
      await handleAddOrderSplit();
      return;
    }

    setShowSuccess(true);
    setIsFocusLocation(false);
  }, [scanMode, rbStep2, locationCode, rbSO, handleGetLocationCodeInfo, handleAddOrderSplit]);




  // CHIA HÀNG
const reopenScan = useCallback(() => {
  if (splitItems.length > 0) {
    // ĐÃ có SKU -> mở overlay SuccessGroup, KHÔNG mở ô quét
    setScanMode("split");        // vẫn ở split nhưng không focus input
    setShowScanBox(true);        // mở overlay
    setShowSuccess(true);        // hiện SuccessGroup
    setIsFocusLocation(false);   // không focus input
    setLocationCode("");         // sạch input
    return;
  }

  // CHƯA có SKU -> mở overlay quét bình thường
  setScanMode("split");
  setShowScanBox(true);
  setShowSuccess(false);
  setRbStep2(false);
  setRbTopTitle("");
  setRbCurrentMask("");
  setLocationCode("");
  setIsFocusLocation(true);
}, [splitItems.length]);


  // ĐÓNG THÙNG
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
  setRbSO("");

  if (splitItems.length > 0) {
    // ĐÃ có SKU trong "DANH SÁCH SẢN PHẨM CHIA HÀNG"
    // -> đóng overlay, quay về footer, KHÔNG mở lại scan split
    setShowScanBox(false);
    setIsFocusLocation(false);
    // giữ nguyên scanMode hiện tại (thường là "split")
  } else {
    // Chưa có SKU -> mở lại scan split như bình thường
    setScanMode("split");
    setShowScanBox(true);
    setLocationCode("");
setShowSuccess(true);      // mở SuccessGroup
setIsFocusLocation(false);  }
}, [splitItems.length]);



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
    : (isOrderSplit ? "Nhập hoặc quét mã ĐƠN HÀNG" : "Nhập hoặc quét mã vị trí");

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
                    <Text style={ord.headerRightText}>{`| ${pad2(o.sku)} SKU`}</Text>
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
                            openDetailSheet(o, it);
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
        onChangeValue={setLocationCode}
        onBlurValue={isReplace ? handleGetLocationCodeInfo : undefined}
        requestFocus={isFocusLocation}
        isFocus={isFocusLocation}
        onBack={handleBack}
        onSubmit={handleComplete}
        onInputEnter={
          isReplace
            ? undefined
            : (isOrderSplit ? handleAddOrderSplit : handleScanBarcode)
        }
        disableSubmit={disableSubmitForScan}
        loadingSubmit={isSubmitting}
        submitLabel={submitLabelForScan}
        // ⬇️ dùng cờ đã sửa ở mục (1)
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
            title="KHÔNG THỂ THÊM SẢN PHẨM"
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
