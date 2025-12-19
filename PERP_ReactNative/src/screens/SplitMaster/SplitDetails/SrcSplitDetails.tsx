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
  RefreshControl,
  Keyboard,
} from "react-native";
import { s, vs, font } from "@/shared/utils/scale";
import { SafeAreaView } from "react-native-safe-area-context";
import { Toggle } from "@/shared/components/C-SwitchInput/C-SwitchInput";
import { useNavigation, useFocusEffect, useRoute } from "@react-navigation/native";
import ScanActionBox from "../shared/components/ScanActionBox";
import { useToast } from "@/shared/contexts/toast.context";
import { ENumToastType } from "@/shared/enum/toast-type.enum";
import { ENUM_FUNCTION_NAME } from "@/shared/enum/function-name.enum";
import useApiFunction from "@/shared/services/hooks/useApiFunction";
import { zustandMMKVStorage } from "@/shared/utils/storage";
import CDialog from "@/shared/components/C-Dialog/C-Dialog";
import OrderSplitDetailSheet from "../shared/components/OrderSplitDetailSheet";
import { styles, prod, ord,orderForUI } from "./SrcSplitDetailStyle";
import CLoading from "@/shared/components/C-Loading/C-Loading";
import HelloBaoPopup from "../shared/components/ProductLookup";
import ProductLookup from "../shared/components/ProductLookup";
import ProductLookupSheet from "../shared/components/ProductLookupSheet";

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
  ConfirmedQuantity: number; 
  Quantity: number;         
  RemainQuantity: number;  
  COProduct?: string | number;
};

type SplitItem = {
  code?: number;
  barcode: string;
  productName: string;
  imageThumb?: string;
  orderQty: number;   
  remainQty: number;   
  typedata?: number;   
  coProduct?: string | number;
  createdAt?: number;
};

type OrderAcc = {
  so: string;
  clientName: string;
  mask: string;
  sku: number;            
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

  coProduct?: string | number;
  typeData?: number;  // 1: thuộc đơn, 2: extra...
};


/* ================== Utils ================== */
const pad2 = (n: number) => String(Math.max(0, Number(n) || 0)).padStart(2, "0");
const FILTER = "(StatusID~eq~3~or~StatusID~eq~4)~and~Typedata~eq~2";
type ScanMode = "split" | "replaceBox" | "orderSplit";
const last4SO = (v: any) => {
  const s = String(v ?? "").trim();
  return s.length > 4 ? s.slice(-4) : s;
};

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
  const [isFocusCaseQty, setIsFocusCaseQty] = useState(false);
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
  const [selectedItemKey, setSelectedItemKey] = useState<string | null>(null); 
  const [refreshing, setRefreshing] = useState(false);
  const { showToast } = useToast();
  const [pageLoading, setPageLoading] = useState(true);
  const [orderInfoExpanded, setOrderInfoExpanded] = useState(true);
  const [showLookup, setShowLookup] = useState(false);
  const [lookupBarcode, setLookupBarcode] = useState("");

  // flow control
  const [scanMode, setScanMode] = useState<ScanMode>("split");
  const [rbStep2, setRbStep2] = useState(false);      
  const [rbTopTitle, setRbTopTitle] = useState("");  
  const [rbCurrentMask, setRbCurrentMask] = useState("");
  const loading = isSubmitting || refreshing || pageLoading;


  // ===== DATA (bind InfoRow) =====
  const [masterCode, setMasterCode] = useState<number | undefined>(undefined);
  const [so, setSO] = useState<string>(""); 
  const [deliveryDate, setDeliveryDate] = useState<string>("");
  const [noOfChild, setNoOfChild] = useState<number>(0);
  const [sku, setSKU] = useState<number>(0);
  const [confirmedQty, setConfirmedQty] = useState<number>(0);
  const splitChildCodeRef = useRef<number | undefined>(undefined);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [scanKey, setScanKey] = useState(0);
  // ngay cạnh các state maskCode/… ở trên
  const [maskCode, setMaskCode] = useState("");
  const [caseMaskQty, setCaseMaskQty] = useState<string>("1"); 
  const [caseMaskQtyBySO, setCaseMaskQtyBySO] = useState<Record<string, number>>({});

  // replaceBox – SO đơn con sau khi quét bước 1
  const [rbSO, setRbSO] = useState<string>("");
  const [rbChildCode, setRbChildCode] = useState<number | undefined>(undefined); 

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
  const AUTO_MS = 10; 
  const autoEnterEnabledRef = useRef(true);

  // --- Persist to MMKV: chỉ xóa khi bấm nút "xóa sản phẩm"
  const PERSIST_KEYS = {
    ITEMS: "split.persist.items",                 // SplitItem[]
    ORDER_ACCS: "split.persist.orderAccs",        // OrderAcc[]
    ORDER_DETAILS: "split.persist.orderDetails",  // Record<SO, OrderDetailRow[]>
    ORDER_CODES: "split.persist.orderCodeBySO",   // Record<SO, number>
    CASE_QTY_BY_SO: "split.persist.caseMaskQtyBySO", // Record<SO, number>
    ALLOW_EXTRA: "split.persist.allowExtra",
  } as const;

  // alias cho instance đang dùng trong app
  const mmkv = zustandMMKVStorage as any;
// ===== Lấy username hiện tại để scope cache theo tài khoản =====
const getCurrentUsername = React.useCallback((): string => {
  // Tìm theo một số key thường dùng trong MMKV / auth store
  const CANDIDATES = [
    "AUTH.USERNAME",
    "auth.username",
    "USER.USERNAME",
    "LOGIN_USERNAME",
    "account.username",
    "username",
  ];

  for (const k of CANDIDATES) {
    const v = mmkvRead(k);
    if (v && String(v).trim().length > 0) return String(v).trim();
  }


  return "__guest__"; // fallback
}, []);

  // helper tương thích các wrapper khác nhau
  const mmkvRead = (k: string): string | undefined => {
    try {
      if (typeof mmkv.getString === "function") return mmkv.getString(k);
      if (typeof mmkv.getItem === "function") return mmkv.getItem(k);
      return undefined;
    } catch { return undefined; }
  };
  const mmkvWrite = (k: string, v: string) => {
    try {
      if (typeof mmkv.set === "function") mmkv.set(k, v);
      else if (typeof mmkv.setItem === "function") mmkv.setItem(k, v);
    } catch {/* ignore */ }
  };
  const mmkvDel = (k: string) => {
    try {
      if (typeof mmkv.delete === "function") mmkv.delete(k);
      else if (typeof mmkv.removeItem === "function") mmkv.removeItem(k);
    } catch {/* ignore */ }
  };

  const jsonParse = <T,>(s: string | undefined, fallback: T): T => {
    try { return s ? JSON.parse(s) as T : fallback; } catch { return fallback; }
  };
// ===== PERSIST *THEO USER + THEO ĐƠN* =====
const userKey = React.useMemo(() => {
  const u = getCurrentUsername();
  return (u || "__guest__").toLowerCase();
}, [getCurrentUsername]);

const persistScope = React.useMemo(() => {
  // scope theo ĐƠN (giữ logic cũ)
  const orderScope = (so && so.trim()) || (masterCode != null ? String(masterCode) : "__global__");
  // thêm tiền tố theo USER
  return `user.${userKey}.split.scope.${orderScope}`;
}, [so, masterCode, userKey]);

const scopedKey = React.useCallback((k: string) => `${persistScope}.${k}`, [persistScope]);

const CACHE_TTL_MS = 3 * 24 * 60 * 60 * 1000; // 72h
// const CACHE_TTL_MS = 5 * 1000;

const readS = React.useCallback((k: string) => {
  return mmkvRead(scopedKey(k));
}, [scopedKey]);

const writeS = React.useCallback((k: string, v: string) => {
  const key = scopedKey(k);
  mmkvWrite(key, v);
  try {
    // lưu timestamp (ms) của lần ghi mới nhất
    const tsKey = `${key}.ts`;
    mmkvWrite(tsKey, String(Date.now()));
  } catch { /* ignore */ }
}, [scopedKey]);

const delS = React.useCallback((k: string) => {
  const key = scopedKey(k);
  try { mmkvDel(key); } catch {}
  try { mmkvDel(`${key}.ts`); } catch {}
}, [scopedKey]);

// helper: check nếu key scoped quá hạn -> xóa
const purgeIfExpired = React.useCallback((k: string) => {
  try {
    const key = scopedKey(k);
    const tsRaw = mmkvRead(`${key}.ts`);
    if (!tsRaw) return false;
    const ts = Number(tsRaw || 0);
    if (!Number.isFinite(ts)) {
      // không hợp lệ -> xóa luôn
      mmkvDel(key);
      mmkvDel(`${key}.ts`);
      return true;
    }
    if (Date.now() - ts > CACHE_TTL_MS) {
      mmkvDel(key);
      mmkvDel(`${key}.ts`);
      return true;
    }
  } catch { /* ignore */ }
  return false;
}, [scopedKey]);




  useEffect(() => {
    listRef.current = apis.GetListOrderMasterSplit;
    splitMasterRef.current = apis.GetOrderMasterSplit;
    childRef.current = apis.GetOrderMasterBySO;
    updateRef.current = apis.UpdateOrderMaster;
    detailRef.current = apis.GetOrderDetailByBarcode;
    listDetailRef.current = apis.GetListOrderDetail;
    updateDetailRef.current = apis.UpdateOrderDetail;
  }, [apis]);
 const bootedScopesRef = useRef<Set<string>>(new Set());
useEffect(() => {
  const scope = persistScope;
  if (bootedScopesRef.current.has(scope)) return;
  bootedScopesRef.current.add(scope);
  try {
  Object.values(PERSIST_KEYS).forEach(k => {
    purgeIfExpired(k);
  });
} catch { /* ignore */ }

  // --- Migrate 1: từ key global cực cũ -> scoped theo "đơn" (đã có sẵn) ---
  const migrateLegacyIfAny = () => {
    const legacyItems   = mmkvRead(PERSIST_KEYS.ITEMS);
    const legacyAccs    = mmkvRead(PERSIST_KEYS.ORDER_ACCS);
    const legacyDetails = mmkvRead(PERSIST_KEYS.ORDER_DETAILS);
    const legacyCodes   = mmkvRead(PERSIST_KEYS.ORDER_CODES);
    const legacyCaseQty = mmkvRead(PERSIST_KEYS.CASE_QTY_BY_SO);

    if (legacyItems)   { writeS(PERSIST_KEYS.ITEMS, legacyItems);   mmkvDel(PERSIST_KEYS.ITEMS); }
    if (legacyAccs)    { writeS(PERSIST_KEYS.ORDER_ACCS, legacyAccs); mmkvDel(PERSIST_KEYS.ORDER_ACCS); }
    if (legacyDetails) { writeS(PERSIST_KEYS.ORDER_DETAILS, legacyDetails); mmkvDel(PERSIST_KEYS.ORDER_DETAILS); }
    if (legacyCodes)   { writeS(PERSIST_KEYS.ORDER_CODES, legacyCodes); mmkvDel(PERSIST_KEYS.ORDER_CODES); }
    if (legacyCaseQty) { writeS(PERSIST_KEYS.CASE_QTY_BY_SO, legacyCaseQty); mmkvDel(PERSIST_KEYS.CASE_QTY_BY_SO); }
  };

  // --- Migrate 2: từ scoped THEO ĐƠN nhưng CHƯA CÓ USER -> scoped THEO USER + ĐƠN ---
  const migrateOrderScopeToUserScopeIfAny = () => {
    // Scope trước đây (không có userKey)
    const orderScope = (so && so.trim()) || (masterCode != null ? String(masterCode) : "__global__");
    const oldScopePrefix = `split.scope.${orderScope}`;
    const oldScopedKey = (k: string) => `${oldScopePrefix}.${k}`;

    const tryMove = (k: string) => {
      const val = mmkvRead(oldScopedKey(k));
      if (typeof val !== "undefined") {
        // ghi vào scope mới (đã có userKey) rồi xoá key cũ
        writeS(k, val);
        mmkvDel(oldScopedKey(k));
      }
    };

    tryMove(PERSIST_KEYS.ITEMS);
    tryMove(PERSIST_KEYS.ORDER_ACCS);
    tryMove(PERSIST_KEYS.ORDER_DETAILS);
    tryMove(PERSIST_KEYS.ORDER_CODES);
    tryMove(PERSIST_KEYS.CASE_QTY_BY_SO);
  };

  migrateLegacyIfAny();
  migrateOrderScopeToUserScopeIfAny();

  // Đọc cache cho scope hiện tại (đÃ THEO USER + ĐƠN)
  const items = jsonParse<SplitItem[]>(readS(PERSIST_KEYS.ITEMS), []);
  if (items.length) setSplitItems(items);

  const accs = jsonParse<OrderAcc[]>(readS(PERSIST_KEYS.ORDER_ACCS), []);
  if (accs.length) setOrderAccs(accs);

  const details = jsonParse<Record<string, OrderDetailRow[]>>(readS(PERSIST_KEYS.ORDER_DETAILS), {});
  if (Object.keys(details).length) setOrderDetails(details);

  const codes = jsonParse<Record<string, number>>(readS(PERSIST_KEYS.ORDER_CODES), {});
  if (Object.keys(codes).length) setOrderCodeBySO(codes);

  const caseQty = jsonParse<Record<string, number>>(readS(PERSIST_KEYS.CASE_QTY_BY_SO), {});
  if (Object.keys(caseQty).length) setCaseMaskQtyBySO(caseQty);
}, [persistScope, readS, writeS, so, masterCode]);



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
    setScanMode("split");        
    setShowScanBox(true);        
    setShowSuccess(true);        
    setIsFocusLocation(false);   
    setLocationCode("");         

    // reset bước replaceBox nếu có
    setRbStep2(false);
    setRbSO("");
    setRbTopTitle("");
    setRbCurrentMask("");
  }, []);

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

  const refreshOrderDetails = useCallback(async (soKey?: string) => {
    setRefreshing(true);
    try {
      const refreshOne = async (soK: string) => {
        let childCode = orderCodeBySO[soK];

        if (!Number.isFinite(childCode)) {
          try {
            const resChild: any = await childRef.current?.fetchData?.({ SO: soK, ParentID: masterCode });
            const objChild = unwrapApiFirst(resChild);
            const code = Number(objChild?.Code);
            if (Number.isFinite(code)) {
              childCode = code;
              setOrderCodeBySO(prev => ({ ...prev, [soK]: code })); // cache lại
            }
          } catch {/* ignore */ }
        }

        if (!Number.isFinite(childCode)) return;

        const listRes: any = await listDetailRef.current?.fetchData?.({ SO: childCode });
        const apiItems = unwrapApiArray(listRes) as ApiOrderDetail[];
        const rows = buildOrderDetailRows(apiItems, splitItems, !!allowExtra);
        setOrderDetails(prev => ({ ...prev, [soK]: rows }));
        return rows;
      };

      if (soKey) {
        return await refreshOne(soKey);
      } else {
        const pairs = await Promise.all(orderAccs.map(async o => {
          await refreshOne(o.so);
          return null;
        }));
        return undefined;
      }
    } finally {
      setRefreshing(false);
    }
  }, [orderAccs, orderCodeBySO, listDetailRef, buildOrderDetailRows, splitItems, allowExtra, childRef, masterCode]);

  // Giữ bản tham chiếu ổn định để dùng trong useEffect khác
  const refreshOrderDetailsRef = useRef<typeof refreshOrderDetails>();
  useEffect(() => {
    refreshOrderDetailsRef.current = refreshOrderDetails;
  }, [refreshOrderDetails]);

const submitSplitQty = useCallback(async (qty: number) => {
  if (!detailRow || !detailContext?.so) return;

  // 1) Parse & context
  const qtyNum = Math.trunc(Number(qty));
  if (!Number.isFinite(qtyNum)) {
    showToast("Số lượng không hợp lệ.", ENumToastType.ERROR);
    return;
  }

  const soKey = detailContext.so;
  const childCode = orderCodeBySO[soKey];
  const caseMask = (orderAccs.find(x => x.so === soKey)?.mask) || "";
  const caseQtyRaw = caseMaskQtyBySO[soKey];
  const caseQty = Number.isFinite(Number(caseQtyRaw)) && Number(caseQtyRaw) > 0 ? Number(caseQtyRaw) : 1;

  // TypeData: 2 = hàng ngoài đơn (extra) -> không chặn bởi remain/confirmed
  const typeDataNum = Number(detailRow.typeData ?? (detailRow.isExtra ? 2 : 1));
  const isExtraType = typeDataNum === 2;

  if (!childCode) {
    const m = "Không tìm thấy Code đơn con để cập nhật.";
    setErrorMsg(m); showToast(m, ENumToastType.ERROR);
    return;
  }
  if (!caseMask) {
    const m = "Chưa xác định được mã thùng (CaseMask) của đơn.";
    setErrorMsg(m); showToast(m, ENumToastType.ERROR);
    return;
  }

  // ZERO branch
  if (qtyNum === 0) {
    const dtoZero: any = {
      Code: detailRow.code,
      Barcode: detailRow.barcode,
      ProductName: detailRow.productName,
      CaseMask: caseMask,
      ListCaseMask: [caseMask],
      PickStrategy: null,
      SO: childCode,
      Quantity: 0,
      CaseMaskQuantity: caseQty,
      ImageThumb: detailRow.imageThumb,
      TypeData: typeDataNum,
    };
    if (detailRow.coProduct != null && detailRow.coProduct !== "" && Number.isFinite(Number(detailRow.coProduct))) {
      dtoZero.COProduct = Number(detailRow.coProduct);
    }

    try {
      setIsSubmitting(true);
      const resUpd: any = await updateDetailRef.current?.fetchData?.(dtoZero);
      if (!apiOK(resUpd)) {
        const m = extractErrorString(resUpd, "Cập nhật số lượng thất bại.");
        setErrorMsg(m); showToast(m, ENumToastType.ERROR);
          return false;

      }
      
      showToast(`Đã gửi chia  0 cho ${detailRow.productName}`, ENumToastType.SUCCESS);

      const rows = await refreshOrderDetails(soKey);
      await refreshSplitAccordionByAPI();
      if (!rows || rows.length === 0) {
        setDetailVisible(false);
        setShowScanBox(true);
        setShowSuccess(true);
      } else {
        // logic tìm next unchanged (giữ nguyên từ code cũ)
        const curIdx =
          detailIndexBySO[soKey] ??
          rows.findIndex(r => r.barcode === detailRow.barcode);

        const isSelectable = (r: OrderDetailRow) => {
          const confirmed = Number(r.confirmedQty ?? 0);
          const remain = Number(r.remainQty ?? 0);
          return confirmed === remain;
        };

        let nextIdx = curIdx + 1;
        while (nextIdx < rows.length && !isSelectable(rows[nextIdx])) {
          nextIdx++;
        }

        if (nextIdx >= rows.length) {
          nextIdx = 0;
          while (nextIdx < curIdx && !isSelectable(rows[nextIdx])) {
            nextIdx++;
          }
          if (nextIdx >= curIdx) nextIdx = -1;
        }

        if (nextIdx === -1) {
          setDetailVisible(false);
          setShowScanBox(true);
          setShowSuccess(true);
        } else {
          const nextRow = rows[nextIdx];
          const ord = orderAccs.find(o => o.so === soKey);
          if (ord) {
            setOrderAccs(prev => prev.map(x => ({ ...x, expanded: x.so === soKey })));
            setSelectedItemKey(`${soKey}:${nextRow.barcode}`);
            setDetailIndexBySO(prev => ({ ...prev, [soKey]: nextIdx }));
            setDetailRow(nextRow);
          }
        }
      }
      return true;
    } finally {
      setIsSubmitting(false);
    }

  }

  // Lấy remain thực tế (có thể âm). TypeData: 2 = extra -> không chặn
  const remainNow = Number(detailRow.remainQty) || 0;
  const confirmedAbs = Math.max(0, Number(detailRow.confirmedQty) || 0);

  // **CHÍNH**: nếu không phải extra thì kiểm tra với remainQty (không cho nhập lớn hơn remain)
   // **CHÍNH**: nếu không phải extra thì kiểm tra với remainQty (không cho nhập lớn hơn remain)
  if (!isExtraType && qtyNum > remainNow) {
    const m = `Số lượng phải NHỎ HƠN HOẶC BẰNG SL còn lại (${remainNow}).`;
    setErrorMsg(m);
    showToast(m, ENumToastType.ERROR);

    // Reset trạng thái gửi để UI không "mắc kẹt" (nếu caller phụ thuộc)
    setIsSubmitting(false);

    // Giữ nguyên sheet / selection — đảm bảo focus, user có thể sửa
    setDetailVisible(true);
    setSelectedItemKey(prev => prev ?? `${detailContext?.so}:${detailRow.barcode}`);

    // (tùy chọn) bật focus vào ô nhập bên trong sheet nếu bạn có callback để focus:
    // setIsFocusCaseQty(true); // nếu sheet dùng biến này

    return false; // caller nên kiểm tra kết quả này
  }


  if (isExtraType) {
    // nhẹ nhàng cảnh báo (tuỳ chọn)
    showToast(`Sản phẩm ngoài đơn — sẽ chia = ${qtyNum}.`, ENumToastType.INFO);
  }

  // ---- CHÍNH: gửi đúng số lượng nhập (không cộng dồn)
  let quantityToSend = qtyNum;
  if (!isExtraType) {
    // clamp theo remain thực tế (remainNow)
    quantityToSend = Math.min(remainNow, quantityToSend);
  }

  const dto: any = {
    Code: detailRow.code,
    Barcode: detailRow.barcode,
    ProductName: detailRow.productName,
    CaseMask: caseMask,
    ListCaseMask: [caseMask],
    PickStrategy: null,
    SO: childCode,
    Quantity: quantityToSend,
    CaseMaskQuantity: caseQty,
    PickedQuantity: quantityToSend,
    ImageThumb: detailRow.imageThumb,
    TypeData: typeDataNum,
  };
  if (detailRow.coProduct != null && detailRow.coProduct !== "" && Number.isFinite(Number(detailRow.coProduct))) {
    dto.COProduct = Number(detailRow.coProduct);
  }

  try {
    setIsSubmitting(true);

    const resUpd: any = await updateDetailRef.current?.fetchData?.(dto);

    const updated = unwrapApiFirst(resUpd);
    const fallbackRemain = !isExtraType ? Math.max(0, confirmedAbs - quantityToSend) : Number(detailRow.remainQty) || 0;

    if (updated) {
      setDetailRow(r => r ? {
        ...r,
        confirmedQty: Number(updated.ConfirmedQuantity ?? r.confirmedQty),
        remainQty: Number(
          typeof updated.RemainQuantity !== "undefined"
            ? updated.RemainQuantity
            : fallbackRemain
        ),
        quantity: Number(updated.Quantity ?? quantityToSend),
        coProduct: updated.COProduct ?? r.coProduct,
        typeData: Number(updated.TypeData ?? r.typeData ?? typeDataNum),
      } : r);
    }

    if (!apiOK(resUpd)) {
      const m = extractErrorString(resUpd, "Cập nhật số lượng thất bại.");
      setErrorMsg(m); showToast(m, ENumToastType.ERROR);
      return;
    }

    showToast(`Đã gửi chia = ${quantityToSend} cho ${detailRow.productName}`, ENumToastType.SUCCESS);

    // ensure local reflect
    setDetailRow(r => {
      if (!r) return r;
      const newRemain = !isExtraType ? Math.max(0, confirmedAbs - quantityToSend) : r.remainQty;
      return { ...r, remainQty: newRemain, quantity: quantityToSend };
    });

    const rows = await refreshOrderDetails(soKey);

    if (!rows || rows.length === 0) {
      setDetailVisible(false);
      setShowScanBox(true);
      setShowSuccess(true);
    } else {
      const curIdx =
        detailIndexBySO[soKey] ??
        rows.findIndex(r => r.barcode === detailRow.barcode);

      let nextIdx = curIdx + 1;
      while (nextIdx < rows.length && (Number(rows[nextIdx].remainQty) <= 0)) {
        nextIdx++;
      }

      if (nextIdx >= rows.length) {
        setDetailVisible(false);
        setShowScanBox(true);
        setShowSuccess(true);
      } else {
        const nextRow = rows[nextIdx];
        const ord = orderAccs.find(o => o.so === soKey);
        if (ord) {
          setOrderAccs(prev => prev.map(x => ({ ...x, expanded: x.so === soKey })));
          setSelectedItemKey(`${soKey}:${nextRow.barcode}`);
          setDetailIndexBySO(prev => ({ ...prev, [soKey]: nextIdx }));
          setDetailRow(nextRow);
        }
      }
    }

    // refresh split accordion items (giữ logic cũ)
    let soForBarcode: number | undefined;
    if (Number.isFinite(Number(masterCode))) {
      try {
        const resMaster: any = await splitMasterRef.current?.fetchData?.({ Code: Number(masterCode) });
        const objMaster = unwrapApiFirst(resMaster);
        const code = Number(objMaster?.Code);
        if (Number.isFinite(code)) soForBarcode = code;
      } catch { /* ignore */ }
    }
    if (Number.isFinite(soForBarcode)) {
      const curr = [...splitItems];
      const refreshed = await Promise.all(
        curr.map(async (it) => {
          try {
            const res: any = await detailRef.current?.fetchData?.({ Barcode: it.barcode, SO: Number(soForBarcode) });
            const ok =
              res?.StatusCode === 0 ||
              res?.isSuccess === true ||
              res?.Success === true ||
              typeof res?.StatusCode === "undefined";
            const obj = unwrapApiFirst(res);
            if (!ok || !obj) return it;

            const confirmed = Number(obj?.ConfirmedQuantity ?? obj?.Quantity ?? 0);
            const remain = Number.isFinite(Number(obj?.RemainQuantity))
              ? Number(obj?.RemainQuantity)
              : (typeof it.remainQty === "number"
                  ? it.remainQty
                  : Math.max(0, confirmed - (Number(obj?.Quantity) || 0)));

            return {
              ...it,
              productName: String(obj?.ProductName ?? it.productName ?? ""),
              imageThumb: obj?.ImageThumb ?? it.imageThumb,
              orderQty: confirmed,
              remainQty: remain,
            } as SplitItem;
          } catch {
            return it;
          }
        })
      );
      setSplitItems(refreshed);
    }
  } finally {
    setIsSubmitting(false);
  }
}, [
  detailRow,
  detailContext?.so,
  orderAccs,
  orderCodeBySO,
  caseMaskQtyBySO,
  splitItems,
  masterCode,
  updateDetailRef,
  refreshOrderDetails,
  splitMasterRef,
  detailRef,
  setSplitItems,
  setDetailRow,
  setIsSubmitting,
  setErrorMsg,
  setDetailVisible,
  setShowScanBox,
  setShowSuccess,
  detailIndexBySO,
  setOrderAccs,
  setSelectedItemKey,
  setDetailIndexBySO,
  showToast,
]);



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
      // NEW
      setPageLoading(true);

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
    } finally {
      // NEW
      setPageLoading(false);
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
    // Xóa sản phẩm
    setSplitItems([]);
    setExpandSplitItems(false);

    // Xóa luôn đơn & chi tiết
    setOrderAccs([]);
    setOrderDetails({});
    setOrderCodeBySO({});
    setCaseMaskQtyBySO({});

    delS(PERSIST_KEYS.ITEMS);
    delS(PERSIST_KEYS.ORDER_ACCS);
    delS(PERSIST_KEYS.ORDER_DETAILS);
    delS(PERSIST_KEYS.ORDER_CODES);
    delS(PERSIST_KEYS.CASE_QTY_BY_SO);


    setSelectedItemKey(null);
    setDetailVisible(false);

    // Reset scan
    setShowSuccess(false);
    setScanMode("split");
    setShowScanBox(true);
    setLocationCode("");
    setIsFocusLocation(true);

    setShowClearDlg(false);
  }, []);


// --- helper: tìm index sản phẩm chưa chia tiếp theo (có remainQty > 0)
// trả về -1 nếu không tìm thấy
// TÌM item kế tiếp để nhảy: nhảy nếu confirmedQty === remainQty (bao gồm =0).
// Không loại item extra ở đây — extra cũng đủ điều kiện nếu confirmed === remain.
const findNextUnfilledIndex = useCallback((rows: OrderDetailRow[], startIdx: number) => {
  if (!Array.isArray(rows) || rows.length === 0) return -1;
  const n = rows.length;

  const isSelectable = (r: OrderDetailRow) => {
    const confirmed = Number(r.confirmedQty ?? 0);
    const remain = Number(r.remainQty ?? 0);
    return confirmed === remain;
  };

  // 1) tìm từ startIdx + 1 tới cuối
  for (let i = startIdx + 1; i < n; i++) {
    if (isSelectable(rows[i])) return i;
  }
  // 2) wrap: tìm từ 0 tới startIdx - 1
  for (let i = 0; i < startIdx; i++) {
    if (isSelectable(rows[i])) return i;
  }
  return -1;
}, []);


// --- SỬA goToNextInSheet để dùng helper (và không duplicate logic) ---
const goToNextInSheet = useCallback(() => {
  if (!detailRow || !detailContext?.so) return;
  const soKey = detailContext.so;
  const rows = orderDetails[soKey] ?? [];
  if (!rows || rows.length === 0) return;

  const curIdx = detailIndexBySO[soKey] ?? rows.findIndex(r => r.barcode === detailRow.barcode);
  if (curIdx < 0) return;

  const nextIdx = findNextUnfilledIndex(rows, curIdx);

  if (nextIdx === -1) {
    // không còn sản phẩm cần chia
    // giữ nguyên hành vi hiện tại: không làm gì (hoặc đóng sheet theo UX mong muốn)
    return;
  }

  const nextRow = rows[nextIdx];
  const ord = orderAccs.find(o => o.so === soKey);
  if (!ord) return;

  setOrderAccs(prev => prev.map(x => ({ ...x, expanded: x.so === soKey })));
  setSelectedItemKey(`${soKey}:${nextRow.barcode}`);
  setDetailIndexBySO(prev => ({ ...prev, [soKey]: nextIdx }));
  setDetailRow(nextRow);
}, [detailRow, detailContext?.so, orderDetails, detailIndexBySO, orderAccs, findNextUnfilledIndex]);


  const hasCaseMask = (v: any) => v != null && String(v).trim() !== "";
  const unwrapApiFirst = (res: any) => {
    const raw = res?.ObjectReturn ?? res?.data ?? res;
    return Array.isArray(raw) ? raw[0] : raw;
  };
  const unwrapApiArray = (res: any): any[] => {
    const raw = res?.ObjectReturn ?? res?.data ?? res; unwrapApiFirst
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

  const getSplitSOFromMaster = useCallback(async (): Promise<number | undefined> => {
    if (Number.isFinite(splitChildCodeRef.current as any)) return splitChildCodeRef.current as number;
    if (!Number.isFinite(Number(masterCode))) return undefined;

    try {
      const res: any = await splitMasterRef.current?.fetchData?.({ Code: Number(masterCode) });
      const obj = unwrapApiFirst(res);
      const code = Number(obj?.Code);
      if (Number.isFinite(code)) {
        splitChildCodeRef.current = code;
        setSplitChildCode(code);
        return code;
      }
    } catch {/* ignore */ }
    return undefined;
  }, [masterCode]);

  const refreshSplitAccordionByAPI = useCallback(async () => {
    if (!splitItems || splitItems.length === 0) return;

    const soCode = await getSplitSOFromMaster(); 
    if (!Number.isFinite(soCode)) return;

    const curr = [...splitItems];
    const next = await Promise.all(
      curr.map(async (it) => {
        try {
          const res: any = await detailRef.current?.fetchData?.({
            Barcode: it.barcode,
            SO: Number(soCode),
          });

          const ok =
            res?.StatusCode === 0 ||
            res?.isSuccess === true ||
            res?.Success === true ||
            typeof res?.StatusCode === "undefined";

          const obj = unwrapApiFirst(res);
          if (!ok || !obj) return it;

          const confirmed = Number(obj?.ConfirmedQuantity ?? obj?.Quantity ?? 0);
          const remain = Number.isFinite(Number(obj?.RemainQuantity))
            ? Number(obj?.RemainQuantity)
            : Math.max(0, confirmed - (Number(obj?.Quantity) || 0));

          return {
            ...it,
            productName: String(obj?.ProductName ?? it.productName ?? ""),
            imageThumb: obj?.ImageThumb ?? it.imageThumb,
            orderQty: confirmed,
            remainQty: remain,
          } as SplitItem;
        } catch {
          return it;
        }
      })
    );

    setSplitItems(next);
  }, [splitItems, getSplitSOFromMaster, detailRef, setSplitItems]);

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
      const soChild = String(obj?.SO ?? trimmed);
      const client = String(obj?.ClientName ?? obj?.StoreName ?? "");
      const mask = String(obj?.CurrentCaseMask ?? "");
      const skuCnt = Number(obj?.SKU ?? obj?.NoOfSKU ?? 0);

      if (!hasCaseMask(mask)) {
        const m = "Đơn chưa có thùng. Vui lòng đóng thùng trước khi thêm vào chia hàng.";
        setErrorMsg(m);
        showToast(m, ENumToastType.ERROR);
        return;
      }

      const childCode = Number(obj?.Code);
      if (!Number.isFinite(childCode)) {
        setErrorMsg("Không xác định được CODE của đơn hàng con để gọi GetListOrderDetail.");
        resetScanInput(true);
        return;
      }

      const qtyFromApi = Number(obj?.CaseMaskQuantity);
      const normCaseQty = Number.isFinite(qtyFromApi) && qtyFromApi > 0 ? qtyFromApi : 1;

      const listRes: any = await listDetailRef.current?.fetchData?.({ SO: childCode });
      if (!apiOK(listRes)) {
        const m = extractErrorString(listRes, "Không thể tải chi tiết đơn hàng.");
        setErrorMsg(m); showToast(m, ENumToastType.ERROR);
        return;
      }
      const apiItems = unwrapApiArray(listRes) as ApiOrderDetail[];
      const rows = buildOrderDetailRows(apiItems, splitItems, !!allowExtra);

      setCaseMaskQtyBySO({ [soChild]: normCaseQty });
      setOrderAccs([{ so: soChild, clientName: client, mask, sku: skuCnt, expanded: true }]);
      setOrderCodeBySO({ [soChild]: childCode });
     setOrderDetails({ [soChild]: rows });
setSelectedItemKey(null);

// tìm index dòng "nguyên vẹn" (confirmedQty === remainQty)
const preferIdx = rows.findIndex(r => Number(r.confirmedQty) === Number(r.remainQty));
const startIdx = preferIdx >= 0 ? preferIdx : 0;
setDetailIndexBySO({ [soChild]: startIdx });

if (rows.length > 0) {
  setDetailContext({ so: soChild, clientName: client });
  setDetailRow(rows[startIdx]);
  setSelectedOrderSO(soChild);
  setSelectedItemKey(`${soChild}:${rows[startIdx].barcode}`);
  setDetailVisible(true);

  setScanMode("split");
  setShowScanBox(false);
  setShowSuccess(false);
  setLocationCode("");
  setIsFocusLocation(false);
}
 else {
        setDetailVisible(false);
        setSelectedItemKey(null);

        setScanMode("split");
        setShowScanBox(true);
        setShowSuccess(true);
        setAllowEmptySuccessGroup(true);
        setIsFocusLocation(false);
        setLocationCode("");

      }

      setExpandSplitItems(false);
      showToast(`Đã chọn đơn: ${soChild}`, ENumToastType.SUCCESS);

    } finally {
      setIsSubmitting(false);
      resetScanInput(false);
    }
  }, [
    locationCode,
    isSubmitting,
    splitItems.length,
    masterCode,
    allowExtra,
    buildOrderDetailRows,
    resetScanInput,
    showToast
  ]);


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
      setRbTopTitle([last4SO(soChild), store].filter(Boolean).join(" | "));
      setRbCurrentMask(mask ? String(mask) : "");
      const qtyFromApi = Number(obj?.CaseMaskQuantity);
      setCaseMaskQty(String(Number.isFinite(qtyFromApi) && qtyFromApi > 0 ? qtyFromApi : 1));

      setRbStep2(true);
      setLocationCode("");
      setShowSuccess(false);
      setIsFocusLocation(true);
      setIsFocusLocation(false);
      setIsFocusCaseQty(true);
      setCaseMaskQty((q) => (q && Number(q) > 0 ? q : "1"));
      setCaseMaskQty("");             

      showToast(`Đã nạp thông tin đơn ${soChild}. Vui lòng quét mã thùng mới.`, ENumToastType.INFO);

    } finally {
      setIsSubmitting(false);
      resetScanInput(true);

    }
  }, [scanMode, rbStep2, masterCode, resetScanInput]);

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
      remainQty: toNum(obj?.RemainQuantity),
      typedata: toNum(obj?.TypeData ?? obj?.Typedata ?? obj?.TypeDataID ?? obj?.TypeDataId),
      coProduct: obj?.COProduct ?? obj?.CoProduct ?? obj?.COPRODUCT ?? obj?.coProduct,
      createdAt: Date.now(), 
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
  const barcode = newItem.barcode.trim();
  const i = prev.findIndex(x => x.barcode.trim() === barcode);

  if (i >= 0) {
    // merge: giữ createdAt cũ (để không thay đổi thứ tự khi chỉ update info)
    const keep = prev[i];
    const merged: SplitItem = {
      ...keep,
      ...newItem,
      remainQty: keep.remainQty, // giữ remain hiện tại (như trước)
      createdAt: keep.createdAt ?? keep.createdAt, // giữ timestamp cũ
    };
    const cp = [...prev];
    cp[i] = merged;
    return cp;
  }

  // append mới vào cuối: giữ thứ tự quét tăng dần (quét trước ở đầu mảng)
  return [...prev, newItem];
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
const itemsToRender = useMemo(() => {
  return [...splitItems].sort((a, b) => ( (a.createdAt ?? 0) - (b.createdAt ?? 0) ));
}, [splitItems]);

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

      const qtyNum = Number((caseMaskQty || "").replace(/[^\d]/g, ""));
      if (!Number.isFinite(qtyNum) || qtyNum <= 0) {
        const m = "Vui lòng nhập SL THÙNG LỚN HƠN 0.";
        setErrorMsg(m);
        showToast(m, ENumToastType.ERROR);
        setIsFocusCaseQty(true);
        return;
      }

      const codeForUpdate =
        (Number.isFinite(rbChildCode!) ? rbChildCode :
          Number.isFinite(orderCodeBySO[rbSO]) ? orderCodeBySO[rbSO] :
            undefined);

      if (!Number.isFinite(codeForUpdate)) {
        const m = "Không xác định được CODE của đơn con để cập nhật thùng.";
        setErrorMsg(m);
        showToast(m, ENumToastType.ERROR);
        resetScanInput(true);
        return;
      }

      try {
        setIsSubmitting(true);
        const res: any = await updateRef.current?.fetchData?.({
          Code: Number(codeForUpdate),
          SO: rbSO,
          CurrentCaseMask: mask,
          CaseMaskQuantity: qtyNum,
        });

        const hasValue = (v: any) => {
          if (v === null || v === undefined) return false;
          if (typeof v === "string") return v.trim().length > 0;
          if (Array.isArray(v)) return v.length > 0;
          if (typeof v === "object") return Object.keys(v).length > 0;
          if (typeof v === "number") return v !== 0 && !Number.isNaN(v);
          if (typeof v === "boolean") return v === true;
          return !!v;
        };
        const status = Number(res?.StatusCode ?? NaN);

        if (status === 0 && hasValue(res?.ObjectReturn)) {
          setRbCurrentMask(mask);
          setLocationCode("");
          setIsFocusLocation(true);
          setIsFocusCaseQty(false);
          setRbStep2(false);
          setRbSO("");
          setRbTopTitle("");
          setRbChildCode(undefined);
          setCaseMaskQty("");
          setOrderAccs(prev => prev.map(x => x.so === rbSO ? { ...x, mask } : x));
          setCaseMaskQtyBySO(prev => ({ ...prev, [rbSO]: qtyNum }));
          // reset
          showToast(`Đã gán thùng mới: ${mask} (x${qtyNum})`, ENumToastType.SUCCESS);
        } else if (status === 500) {
          const msg = String(res?.ErrorString || "Có lỗi xảy ra (500).");
          setErrorMsg(msg); showToast(msg, ENumToastType.ERROR);
        } else {
          const msg = String(res?.ErrorString || "Cập nhật thùng thất bại hoặc phản hồi không hợp lệ.");
          setErrorMsg(msg); showToast(msg, ENumToastType.ERROR);
        }
      } catch (e: any) {
        const msg = String(e?.message || "Không thể cập nhật thùng.");
        setErrorMsg(msg); showToast(msg, ENumToastType.ERROR);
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
  }, [
    scanMode, rbStep2, locationCode, rbSO, rbChildCode, orderCodeBySO,
    caseMaskQty, handleGetLocationCodeInfo, handleAddOrderSplit, resetScanInput
  ]);

  const autoEnterTimerRef = useRef<NodeJS.Timeout | null>(null);
  const lastFiredRef = useRef<string>("");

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
    setMaskCode("");

  }, []);

  const successBackToScan = useCallback(() => {
    setShowSuccess(false);
    setAllowEmptySuccessGroup(false);
    setRbSO("");

    if (splitItems.length > 0) {
      setShowScanBox(false);
      setIsFocusLocation(false);
    } else {
      setScanMode("split");
      setShowScanBox(true);
      setLocationCode("");
      setShowSuccess(false);
      setIsFocusLocation(true)
    }

  }, [splitItems.length]);


  const ignoreNextBlurRef = useRef(false);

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

  const initialModeDecidedRef = useRef(false);

  useEffect(() => {
    if (initialModeDecidedRef.current) return;
    if (!masterCode) return;

    (async () => {
      setPageLoading(true);
      try {
        const res: any = await splitMasterRef.current?.fetchData?.({ Code: masterCode });

        const obj = unwrapApiFirst(res);
        const hasMask =
          obj && obj.CurrentCaseMask != null && String(obj.CurrentCaseMask).trim() !== "";

        const list = obj?.ListChild;
        const hasChildren = Array.isArray(list) && list.length > 0;

        setScanMode(hasMask ? "split" : "replaceBox");
      } catch {
        setScanMode("replaceBox");
      } finally {
        setShowScanBox(true);
        setShowSuccess(false);
        setRbStep2(false);
        setLocationCode("");
        setIsFocusLocation(true);
        initialModeDecidedRef.current = true;
        setPageLoading(false);
      }
    })();
  }, [masterCode]);

  useEffect(() => {
    if (orderAccs.length === 0) return;
    refreshOrderDetailsRef.current?.();
  }, [splitItems, allowExtra, orderAccs.length]);

  useEffect(() => {
  const raw = readS(PERSIST_KEYS.ALLOW_EXTRA);
  if (raw === "true") setAllowExtra(true);
  else if (raw === "false") setAllowExtra(false);
}, [readS]);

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
    useEffect(() => { writeS(PERSIST_KEYS.ITEMS, JSON.stringify(splitItems)); }, [splitItems, writeS]);
    useEffect(() => { writeS(PERSIST_KEYS.ORDER_ACCS, JSON.stringify(orderAccs)); }, [orderAccs, writeS]);
    useEffect(() => { writeS(PERSIST_KEYS.ORDER_DETAILS, JSON.stringify(orderDetails)); }, [orderDetails, writeS]);
    useEffect(() => { writeS(PERSIST_KEYS.ORDER_CODES, JSON.stringify(orderCodeBySO)); }, [orderCodeBySO, writeS]);
    useEffect(() => { writeS(PERSIST_KEYS.CASE_QTY_BY_SO, JSON.stringify(caseMaskQtyBySO)); }, [caseMaskQtyBySO, writeS]);
  
useEffect(() => {
  writeS(PERSIST_KEYS.ALLOW_EXTRA, String(allowExtra));
}, [allowExtra, writeS]);

useEffect(() => {
  const show = Keyboard.addListener("keyboardDidShow", () => {
    autoEnterEnabledRef.current = false;
  });
  const hide = Keyboard.addListener("keyboardDidHide", () => {
    autoEnterEnabledRef.current = true;
  });

  return () => {
    show.remove();
    hide.remove();
  };
}, []);


  /* ====== Derivations cho ScanActionBox theo variant ====== */
  const isReplace = scanMode === "replaceBox";
  const isOrderSplit = scanMode === "orderSplit";

  const titleForScan = isReplace
    ? (rbStep2 ? "QUÉT SẢN PHẨM CẦN CHIA" : "QUÉT ĐƠN HÀNG CẦN THAY THÙNG")
    : (isOrderSplit ? "QUÉT ĐƠN HÀNG CẦN CHIA" : "QUÉT SẢN PHẨM CẦN CHIA");

  const submitLabelForScan = isReplace
    ? (rbStep2 ? "HOÀN TẤT" : "QUÉT THÙNG")
    : "HOÀN TẤT";

  const qtyOk = (q: string) => {
    const n = Number(q);
    return Number.isFinite(n) && n > 0;
  };

  const disableSubmitForScan = isReplace
    ? (rbStep2 ? (!maskCode.trim() || !qtyOk(caseMaskQty)) : !locationCode.trim())
    : false;


  const placeholderForScan = isReplace
    ? (rbStep2 ? "Nhập mã thùng mới" : "Nhập/Quét SO đơn con")
    : (isOrderSplit ? "Nhập hoặc quét mã ĐƠN HÀNG" : "Nhập hoặc quét mã sản phẩm");

  /* ================== Render ================== */
  return (
    <SafeAreaView style={styles.safe} edges={["bottom"]}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <CLoading loading={loading} />
        <View style={styles.container}>
          <ScrollView
            contentContainerStyle={styles.scrollInner}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={() => refreshOrderDetails()}
              />
            }>
            <View style={styles.section}>
  <TouchableOpacity
    activeOpacity={0.8}
    style={orderForUI.header}
    onPress={() => setOrderInfoExpanded(v => !v)}
    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
  >
    <View style={orderForUI.headerLeft}>
      <Text style={[styles.sectionTitle]} numberOfLines={1}>
        THÔNG TIN ĐƠN HÀNG
      </Text>

      {!orderInfoExpanded && (
        <Text style={orderForUI.codeInline} numberOfLines={1} ellipsizeMode="tail">
          | Mã đơn: {so || "—"}
        </Text>
      )}
    </View>

    <Text style={orderForUI.chevron}>{orderInfoExpanded ? "▾" : "▸"}</Text>
  </TouchableOpacity>

  <InfoRow
    label="Số đơn hàng phải chia"
    value={`${String(noOfChild).padStart(2, "0")} đơn`}
  />

  {orderInfoExpanded && (
    <>
      <InfoRow label="Mã đơn hàng" value={so || "—"} />
      <InfoRow label="Ngày giao hàng gần nhất" value={deliveryDate || "—"} />
      <InfoRow label="Tổng số SKU" value={fmtNum(sku)} />
      <InfoRow label="Tổng số sản phẩm" value={fmtNum(confirmedQty)} />
    </>
  )}
</View>

            <View style={styles.switchRow}>
              <Text style={styles.linkText}>Cho phép thêm sản phẩm không thuộc đơn hàng</Text>
              <Toggle value={allowExtra} onValueChange={setAllowExtra} />
            </View>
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
                    {itemsToRender.map((it, idx) => (
                      <View key={`${it.barcode}-${idx}`} style={[prod.row, idx > 0 && prod.rowSep]}>
                        <Image
                          source={{ uri: it.imageThumb || "https://via.placeholder.com/40x40.png" }}
                          style={prod.thumb}
                        />
                        <View style={{ flex: 1, maxWidth: s(160), marginRight: s(8) }}>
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
                    setExpandSplitItems(false);

                    const willExpand = !orderAccs[idx]?.expanded;

                    setOrderAccs(prev =>
                      prev.map((item, i) => ({ ...item, expanded: i === idx ? willExpand : false }))
                    );

                  if (willExpand) {
  const rows = orderDetails[o.so] ?? [];
  if (rows.length > 0) {
    const preferIdx = rows.findIndex(r => Number(r.confirmedQty) === Number(r.remainQty));
    const startIdx = preferIdx >= 0 ? preferIdx : 0;
    openDetailSheet(o, rows[startIdx], startIdx);
  }
}
 else {
                      setDetailVisible(false);
                      setSelectedItemKey(null);
                    }

                  }}
                >

                  <Text style={ord.headerLeftText} numberOfLines={1}>
                    {`${idx + 2}. ${last4SO(o.so)}${o.clientName ? " | " + o.clientName : ""}`}
                  </Text>

                  <View style={ord.rightWrap}>
                    <Text style={ord.headerRightText}>{`| ${pad2(skuCountFor(o.so))} SKU`}</Text>

                    {/* hoặc nếu muốn chỉ đếm SKU còn cần chia */}
                    {/* <Text style={ord.headerRightText}>{`| ${pad2(skuRemainCountFor(o.so))} SKU`}</Text> */}

                    <Text style={ord.headerChevron}>{o.expanded ? "▲" : "▼"}</Text>
                  </View>

                </TouchableOpacity>

                {o.expanded && (
                  <>
                    {(o.mask !== "" || caseMaskQtyBySO[o.so] != null) && (
                      <View style={[ord.banner, ord.bannerRow]}>
                        <Text style={ord.bannerText}>THÙNG HÀNG : {o.mask}</Text>
                      </View>
                    )}

                    {/* Danh sách chi tiết sản phẩm của đơn */}
                    {(orderDetails[o.so] ?? []).map((it, iidx) => {
                      const extra = it.isExtra === true;
                      const isSelected = selectedItemKey === `${o.so}:${it.barcode}`;

                      return (
                        <TouchableOpacity
                          key={`${it.code}-${iidx}`}
                          activeOpacity={0.9}
                          style={[
                            ord.itemRow,
                            iidx > 0 && ord.itemRowSep,
                            isSelected && ord.itemRowSelected,
                          ]}
                          onPress={() => {
                            setSelectedItemKey(`${o.so}:${it.barcode}`);
                            openDetailSheet(o, it, iidx);
                          }}
                        >
                          <Image source={{ uri: it.imageThumb || "https://via.placeholder.com/40x40.png" }} style={ord.itemThumb} />
                          <View style={{ flex: 1, maxWidth: s(160), marginRight: s(8) }}>
                            <Text style={[ord.itemName, extra && ord.extraText]} numberOfLines={1} ellipsizeMode="tail">
                              {it.productName}
                            </Text>
                          <View style={{ flexDirection: "row", alignItems: "center" }}>
                              <Text style={[ord.itemBarcode, extra && ord.extraText]} numberOfLines={1}>
                                  {it.barcode}
                              </Text>
                <TouchableOpacity
  onPress={() => {
    setLookupBarcode(it.barcode);
    setShowLookup(true);
  }}
>
  <Text style={{ color: "#1E88E5" }}>Xem chi tiết</Text>
</TouchableOpacity>



                              </View>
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
                      setLocationCode(s);

                      const v = s.trim();

                      // Nếu auto-enter đang tắt (do user mở keyboard)
                      if (!autoEnterEnabledRef.current) return;

                      // Nếu số ký tự quá ít → user nhập tay → không auto enter
                      if (v.length < 4) return;

                      if (autoEnterTimerRef.current) clearTimeout(autoEnterTimerRef.current);

                      autoEnterTimerRef.current = setTimeout(() => {
                        const value = v;
                        if (!value) return;

                        if (scanMode === "replaceBox") {
                          if (!rbStep2) handleGetLocationCodeInfo(value);
                        } else if (scanMode === "orderSplit") {
                          handleAddOrderSplit(value);
                        } else {
                          handleScanBarcode(value);
                        }
                      }, AUTO_MS);
                    }}

                  // onBlurValue={(v) => handleScanBlur(v, { dontEcho: true })}
                  onInputEnter={(text) => {
                    const v = String(text ?? locationCode).trim();
                    if (!v) return;
                    ignoreNextBlurRef.current = true;
                    if (scanMode === "replaceBox") {
                      if (rbStep2) { /* enter bên trái ở bước 2 thì bỏ qua */ }
                      else { handleGetLocationCodeInfo(v); }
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
                  disableSubmit={
                    isReplace
                      ? (rbStep2 ? !locationCode.trim() : !locationCode.trim()) 
                      : false
                  }
                  loadingSubmit={isSubmitting}
                  submitLabel={submitLabelForScan}
                  showSuccessGroup={shouldShowSuccessGroup}
                  rightValue={isReplace && rbStep2 ? caseMaskQty : undefined}
                  onChangeRightValue={isReplace && rbStep2 ? (v) => {
                    // chỉ nhận số dương
                    const vv = (v || "").replace(/[^\d]/g, "");
                    setCaseMaskQty(vv);
                  } : undefined}
                  onBlurRightValue={isReplace && rbStep2 ? (v) => {
                    const n = Number(v);
                    if (!Number.isFinite(n) || n <= 0) setCaseMaskQty("1");
                  } : undefined}
                  onRightInputEnter={isReplace && rbStep2 ? (t) => {
                    const n = Number((t || "").replace(/[^\d]/g, ""));
                    setCaseMaskQty(String(Math.max(1, n || 1)));
                    // không tự submit; người dùng bấm HOÀN TẤT để gửi
                  } : undefined}
                  rightPlaceholder={isReplace && rbStep2 ? "SL thùng" : undefined}
                  rightRequestFocus={isReplace && rbStep2 ? isFocusCaseQty : undefined}
                  rightIsFocus={isReplace && rbStep2 ? isFocusCaseQty : undefined}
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
            title="LỖI TỪ MÁY CHỦ"          
            titleBarColor="#FD7676"
            okText="ĐỒNG Ý"
            closeText="ĐÓNG"
            okButtonColor="#FD7676"
            cancelButtonColor="#FFFFFF"
            onPressOK={() => setErrorMsg(null)}
            message={<Text style={{ textAlign: "center" }}>{errorMsg}</Text>}
          />
        </View>
 <ProductLookupSheet
  visible={showLookup}
  barcode={lookupBarcode}
  onClose={() => setShowLookup(false)}
/>

        <OrderSplitDetailSheet
  key={
    detailVisible && detailRow
      ? `${detailContext?.so ?? 'so'}:${detailRow.barcode}:${detailRow.confirmedQty}:${detailRow.remainQty}:${detailRow.quantity}`
      : `sheet-empty`
  }
  visible={detailVisible}
  data={
    detailVisible && detailRow
      ? {
          so: last4SO(detailContext?.so ?? ""),
          clientName: detailContext?.clientName,
          productName: detailRow.productName,
          barcode: detailRow.barcode,
          imageThumb: detailRow.imageThumb,
          confirmedQty: detailRow.confirmedQty,
          remainQty: detailRow.remainQty,
          quantity: detailRow.quantity ?? 0,
          isNew: detailRow.isNew === true,
        }
      : null
  }
  onClose={closeDetailSheet}
  onSubmitShare={submitSplitQty}
  onNext={goToNextInSheet}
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
