// SrcPickingOrder.tsx
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
  BackHandler,
  RefreshControl,
  Modal,
  StatusBar,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { useNavigation, useRoute, CommonActions, useFocusEffect } from "@react-navigation/native";
import { zustandMMKVStorage } from "@/shared/utils/storage";
import useApiFunction from "@/shared/services/hooks/useApiFunction";
import { ENUM_FUNCTION_NAME } from "@/shared/enum/function-name.enum";
import st, { GREEN } from "./SrcPickingOrderStyle";
import OrderInfoSection from "../shared/components/PickingOrderHeader";

type InitialSection = "done" | "partial" | "notPicked";

type OrderItem = {
  id: string;
  img: string;
  name: string;
  barcode: string;
  listCaseMark?: any[];
  orderQty: number;
  pickedQty: number;
  myPick: number;
  pick?: number;
  date?: string;
  done?: boolean;
};
const leadingNumber = (s: string): number => {
  const m = (s ?? "").trim().match(/^(\d+(?:[.,]\d+)*)/);
  if (!m) return NaN;
  const norm = m[1].replace(/[.,](?=\d{3}\b)/g, "");
  const num = Number(norm.replace(",", "."));
  return Number.isFinite(num) ? num : NaN;
};
const collatorVI = new Intl.Collator("vi", { sensitivity: "base", numeric: false });
const byItemNameAsc = (a: OrderItem, b: OrderItem) => {
  const an = leadingNumber(a.name);
  const bn = leadingNumber(b.name);
  const aHas = Number.isFinite(an);
  const bHas = Number.isFinite(bn);

  if (aHas && bHas) {
    if (an !== bn) return an - bn;                     // số tăng dần
    const cmp = collatorVI.compare(a.name ?? "", b.name ?? ""); // tên tăng dần
    if (cmp !== 0) return cmp;
  } else if (aHas !== bHas) {
    return aHas ? -1 : 1;                               // có số đứng trước
  } else {
    const cmp = collatorVI.compare(a.name ?? "", b.name ?? ""); // tên tăng dần
    if (cmp !== 0) return cmp;
  }
  // tie-breaker ổn định
  return String(a.id).localeCompare(String(b.id));
};

const Chevron = ({ open }: { open: boolean }) => (
  <Text style={{ color: "#8A8894", fontWeight: "700" }}>{open ? "▴" : "▾"}</Text>
);

const PickingSection = ({
  index,
  title,
  items,
  selectedId,
  onSelect,
  defaultOpen = true,
  onPressImage,
  loading = false,
  onRetry,
  emptyHint,
}: {
  index: number;
  title: string;
  items: OrderItem[];
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  defaultOpen?: boolean;
  onPressImage?: (uri: string) => void;
  loading?: boolean;            // 👈 NEW: trạng thái loading của parent
  onRetry?: () => void;         // 👈 NEW: callback thử lại khi rỗng/lỗi
  emptyHint?: string;           // 👈 NEW: hint tuỳ biến cho từng section
}) => {
  const [open, setOpen] = useState(defaultOpen);
  const hasItems = Array.isArray(items) && items.length > 0;

  useEffect(() => { setOpen(defaultOpen); }, [defaultOpen]);

  const prevCountRef = useRef(items.length);
  useEffect(() => {
    if (defaultOpen && !open && prevCountRef.current === 0 && items.length > 0) setOpen(true);
    prevCountRef.current = items.length;
  }, [items.length, defaultOpen, open]);

  const CountBadge = (
    <View
      style={{
        marginLeft: 8,
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 10,
        backgroundColor: hasItems ? "rgba(54,200,207,0.15)" : "#F1F3F5",
        alignSelf: "center",
      }}
    >
      <Text style={{ fontSize: 12, fontWeight: "700", color: hasItems ? GREEN : "#8A8894" }}>
        {items.length}
      </Text>
    </View>
  );

  const EmptyState = (
    <View style={{ alignItems: "center", paddingVertical: 16, paddingHorizontal: 10 }}>
      {loading ? (
        <>
          <ActivityIndicator size="small" color={GREEN} />
          <Text style={{ marginTop: 8, color: "#8A8894" }}>Đang tải dữ liệu…</Text>
        </>
      ) : (
        <>
          <Text style={{ fontSize: 28, marginBottom: 4 }}>📭</Text>
          <Text style={{ color: "#8A8894", textAlign: "center" }}>
            {emptyHint || "Không có sản phẩm trong mục này"}
          </Text>
          <Text style={{ color: "#A0A0A0", marginTop: 4, textAlign: "center" }}>
            Kéo xuống để làm mới
          </Text>
          {onRetry && (
            <TouchableOpacity
              onPress={onRetry}
              activeOpacity={0.85}
              style={{
                marginTop: 10,
                paddingHorizontal: 12,
                paddingVertical: 8,
                borderRadius: 8,
                borderWidth: 1,
                borderColor: "#E9ECEF",
                backgroundColor: "#FFFFFF",
              }}
            >
              <Text style={{ color: GREEN, fontWeight: "700" }}>Thử lại</Text>
            </TouchableOpacity>
          )}
        </>
      )}
    </View>
  );

  return (
    <View style={[st.section, { padding: 5, paddingTop: 0, marginTop: 0 }]}>
    <TouchableOpacity
  activeOpacity={hasItems ? 0.8 : 1}
  onPress={() => hasItems && setOpen((x) => !x)}
  disabled={!hasItems}
  style={[
    st.titleRow,
    {
      paddingHorizontal: 5,
      paddingVertical: 5,
      borderBottomWidth: open ? 1 : 0,
      borderBottomColor: "#E9ECEF",
      // đảm bảo căn 2 đầu
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    !open && { backgroundColor: "#f3f5f6" },
  ]}
>
  {/* Trái: tiêu đề */}
  <Text
    style={[
      st.sectionTitle,
      { fontWeight: "400" },
      open ? { color: GREEN } : { color: "#26282E99" },
    ]}
    numberOfLines={1}
  >
    {index}. {title}
  </Text>

  {/* Phải: | 04 SKU + chevron (sát mép phải) */}
  <View style={{ flexDirection: "row", alignItems: "center" }}>
    <Text style={{ color: "#9AA0A6", fontWeight: "700", marginRight: 6 }}>|</Text>
    <Text
      style={{
        color: hasItems ? "#FD7676" : "#9AA0A6",
        fontSize: 14,
        fontWeight: "700",
        marginRight: 6, // tạo khoảng trống trước chevron
      }}
    >
      {String(items.length).padStart(2, "0")} SKU
    </Text>
    <Chevron open={open} />
  </View>
</TouchableOpacity>



      {open && (
        <View>
          <View style={st.listWrap}>
            <ScrollView contentContainerStyle={{}} keyboardShouldPersistTaps="handled">
              {hasItems ? (
                items.map((it, idx) => {
                  const isSelected = it.id === selectedId;
                  const disabled = !!it.done;
                  const imgUri = it.img || "https://via.placeholder.com/64x64.png?text=IMG";

                  return (
                    <TouchableOpacity
                      key={it.id}
                      activeOpacity={disabled ? 1 : 0.85}
                      onPress={() => !disabled && onSelect?.(it.id)}
                      style={[
                        st.itemRow,
                        idx !== items.length - 1 && st.itemDivider,
                        isSelected && !disabled && { backgroundColor: "#36C8CF4D" },
                        disabled && { backgroundColor: "#bdc2d238" },
                      ]}
                    >
                      <TouchableOpacity onPress={() => onPressImage?.(imgUri)} activeOpacity={0.9}>
                        <Image source={{ uri: imgUri }} style={st.itemImg} />
                      </TouchableOpacity>

                      <View style={{ flex: 1 }}>
                        <Text style={st.itemName} numberOfLines={1} ellipsizeMode="tail">
                          {it.name}
                        </Text>

                        <Text style={st.itemBarcode} numberOfLines={1} ellipsizeMode="tail">
                          <Text>{it.barcode}</Text>
                          {Array.isArray(it.listCaseMark) && it.listCaseMark.length > 0 ? (
                            <>
                              <Text>{`  |  `}</Text>
                              <Text style={st.binLink}>{it.listCaseMark.length} thùng</Text>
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
                })
              ) : (
                EmptyState
              )}
            </ScrollView>
          </View>
        </View>
      )}
    </View>
  );
};


export default function SrcPickingOrder() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();

  // ------ Chốt id master & SO 1 lần ------
  const orderIdRef = useRef<number | null>(null);
  if (orderIdRef.current === null) {
    const fromParam = Number(route?.params?.order?.id ?? route?.params?.orderCode);
    const fromCacheMaybe = Number(zustandMMKVStorage.getItem("PICKING.CURRENT_CODE"));
    orderIdRef.current = Number.isFinite(fromParam) ? fromParam : Number.isFinite(fromCacheMaybe) ? fromCacheMaybe : null;
  }
  const orderId = orderIdRef.current;

  const soRef = useRef<string | null>(null);
  if (soRef.current === null) {
    const fromParamSO =
      (route?.params?.SO as string | null) ?? (route?.params?.order?.code as string | null) ?? null;
    soRef.current = fromParamSO ?? null;
  }
  const soParam = soRef.current;

  const initialSection: InitialSection = (route?.params?.initialSection as InitialSection) ?? "partial";

  // ------ API ------
  const functionCache = zustandMMKVStorage.getItem(ENUM_FUNCTION_NAME.PICKING_FUNCTION);
  const apiFunction = useApiFunction(functionCache);
  const APIGetListOrderDetail = apiFunction.GetListOrderDetail();
  const APIGetListOrderMaster = apiFunction.GetListOrderMaster();

  const detailRef = useRef(APIGetListOrderDetail);
  useEffect(() => {
    detailRef.current = APIGetListOrderDetail;
  }, [APIGetListOrderDetail]);

  const masterRef = useRef(APIGetListOrderMaster);
  useEffect(() => {
    masterRef.current = APIGetListOrderMaster;
  }, [APIGetListOrderMaster]);

  // ------ Header state từ API master ------
  const [orderBrief, setOrderBrief] = useState(() => ({
    code: route?.params?.order?.code ?? "",
    date: route?.params?.order?.date ?? "",
    store: route?.params?.order?.store ?? "",
    startAt: route?.params?.order?.startAt ?? "",
    staff: route?.params?.order?.staff ?? "",
  }));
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
  const formatStaffLine = (names: string[]) => {
    if (names.length === 0) return "";
    if (names.length === 1) return names[0];
    if (names.length === 2) return `${names[0]} | ${names[1]}`;
    return `${names[0]} | + ${String(names.length - 1).padStart(2, "0")} nhân sự`;
  };

  const mapMasterToBrief = (it: any) => {
    const staffNames: string[] = Array.isArray(it?.ListStaff)
      ? it.ListStaff.map((s: any) =>
          typeof s === "string"
            ? s.trim()
            : (s?.Name ?? s?.FullName ?? s?.StaffName ?? s?.DisplayName ?? s?.UserName ?? "")
        ).filter(Boolean)
      : [];

    let staff = "";
    if (staffNames.length > 0) {
      staff = formatStaffLine(staffNames);
    }

    return {
      id: it?.Code ?? undefined,
      code: it?.SO ?? "",
      date: it?.DeliveryDate ? new Date(it.DeliveryDate).toLocaleDateString("vi-VN") : "",
      store: Number(it?.Typedata) === 2 ? (it?.TypedataName ?? "Đơn hàng Master") : (it?.ClientName ?? ""),
      startAt: fmtStartVN(it?.StartDate),
      staff,
      statusId: Number(it?.StatusID),
    };
  };

  const refreshOrderMaster = useCallback(async () => {
    if (!Number.isFinite(orderId as any)) return;
    try {
      const res: any = await masterRef.current.fetchData({ filter: `Code~eq~${orderId}` });
      const list = Array.isArray(res?.ObjectReturn) ? res.ObjectReturn : Array.isArray(res?.Data) ? res.Data : [];
      if (list.length) {
        const updated = mapMasterToBrief(list[0]);
        setOrderBrief((prev) => (JSON.stringify(prev) === JSON.stringify(updated) ? prev : updated));
        try {
          const cache = {
            id: list[0]?.Code,
            code: updated.code,
            date: updated.date,
            store: updated.store,
            startAt: updated.startAt,
            staff: updated.staff,
            statusId: Number(list[0]?.StatusID),
          };
          zustandMMKVStorage.setItem("PICKING.CURRENT_ORDER", JSON.stringify(cache));
          zustandMMKVStorage.setItem("PICKING.CURRENT_CODE", String(cache.id ?? orderId));
        } catch {}
      }
    } catch (e) {
      console.log("[SrcPickingOrder] refreshOrderMaster error", e);
    }
  }, [orderId]);

  useFocusEffect(useCallback(() => { refreshOrderMaster(); return () => {}; }, [refreshOrderMaster]));

  // ------ Detail lists ------
  const [doneItems, setDoneItems] = useState<OrderItem[]>([]);
  const [partialItems, setPartialItems] = useState<OrderItem[]>([]);
  const [notPickedItems, setNotPickedItems] = useState<OrderItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  // Viewer ảnh phóng to
  const [imageViewer, setImageViewer] = useState<{ visible: boolean; uri: string | null }>({
    visible: false,
    uri: null,
  });

  const fmtDMY = (iso?: string | null) => {
    if (!iso) return undefined;
    const d = new Date(iso);
    if (isNaN(d.getTime())) return undefined;
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const yyyy = d.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  };

  const mapApiToItem = useCallback((x: any): OrderItem => {
    const qtyAtThisPos = Number(x?.Quantity ?? 0);
    const totalPicked = Number(x?.PickedQuantity ?? 0);
    const totalConfirm = Number(x?.ConfirmedQuantity ?? 0);
    const totalRemain = Number(x?.RemainQuantity ?? 0);
    return {
      id: String(x?.Code ?? `${x?.Barcode}-${x?.PickStrategy ?? 0}`),
      img: String(x?.ImageThumb ?? ""),
      name: String(x?.ProductName ?? ""),
      barcode: String(x?.Barcode ?? ""),
      listCaseMark: Array.isArray(x?.ListCaseMask) ? x.ListCaseMask : [],
      orderQty: totalConfirm,
      pickedQty: totalPicked,
      myPick: qtyAtThisPos,
      pick: totalRemain,
      date: fmtDMY(x?.DateMin),
      done: totalRemain === 0,
    };
  }, []);

  const fetchDetail = useCallback(async () => {
  if (!soParam) {
    setDoneItems([]); setPartialItems([]); setNotPickedItems([]);
    return;
  }
  setLoading(true);
  try {
    const res: any = await detailRef.current.fetchData({ SO: soParam });
    const arr: any[] = Array.isArray(res?.ObjectReturn) ? res.ObjectReturn : Array.isArray(res) ? res : [];
    const mapped = arr.map(mapApiToItem);

    const done = mapped.filter((it) => it.done).sort(byItemNameAsc);
    const notPicked = mapped.filter((it) => it.pickedQty === 0 && (it.pick ?? 0) > 0).sort(byItemNameAsc);
    const partial = mapped.filter((it) => it.pickedQty > 0 && (it.pick ?? 0) > 0).sort(byItemNameAsc);
    setDoneItems(done);
    setNotPickedItems(notPicked);
    setPartialItems(partial);
  } catch {
    setDoneItems([]); setPartialItems([]); setNotPickedItems([]);
  } finally {
    setLoading(false);
  }
}, [soParam, mapApiToItem]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([refreshOrderMaster(), fetchDetail()]);
    setRefreshing(false);
  }, [refreshOrderMaster, fetchDetail]);

  const handleBack = useCallback(() => {
    if (navigation.canGoBack()) navigation.goBack();
    else {
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: "PICKING_MAP_SCREEN", params: { orderCode: orderId ?? undefined } }],
        })
      );
    }
    return true;
  }, [navigation, orderId]);

  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", handleBack);
    return () => sub.remove();
  }, [handleBack]);

  return (
    <View style={st.wrap}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 86 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <OrderInfoSection orderBrief={orderBrief} showLeftLink={false} showRightLinks={false} />

      <PickingSection
  index={1}
  title="DANH SÁCH SẢN PHẨM HOÀN TẤT PICK"
  items={doneItems}
  selectedId={selectedId}
  onSelect={setSelectedId}
  defaultOpen={initialSection === "done"}
  onPressImage={(uri) => setImageViewer({ visible: true, uri })}
  loading={loading}
  onRetry={onRefresh}
  emptyHint="Chưa có sản phẩm nào hoàn tất."
/>

<PickingSection
  index={2}
  title="DANH SÁCH SẢN PHẨM PICK CHƯA ĐỦ"
  items={partialItems}
  selectedId={selectedId}
  onSelect={setSelectedId}
  defaultOpen={initialSection === "partial"}
  onPressImage={(uri) => setImageViewer({ visible: true, uri })}
  loading={loading}
  onRetry={onRefresh}
  emptyHint="Không có sản phẩm nào đang thiếu."
/>

<PickingSection
  index={3}
  title="DANH SÁCH SẢN PHẨM CHƯA PICK"
  items={notPickedItems}
  selectedId={selectedId}
  onSelect={setSelectedId}
  defaultOpen={initialSection === "notPicked"}
  onPressImage={(uri) => setImageViewer({ visible: true, uri })}
  loading={loading}
  onRetry={onRefresh}
  emptyHint="Tất cả sản phẩm đã được pick hoặc không có sản phẩm."
/>

      </ScrollView>

      {/* Modal phóng to ảnh */}
      <Modal
        visible={imageViewer.visible}
        transparent
        animationType="fade"
        onRequestClose={() => setImageViewer({ visible: false, uri: null })}
      >
        <StatusBar hidden />
        <View style={viewerStyles.backdrop}>
          {/* Bấm nền để đóng */}
          <TouchableOpacity
            style={StyleSheet.absoluteFill}
            activeOpacity={1}
            onPress={() => setImageViewer({ visible: false, uri: null })}
          />
          {/* iOS: pinch-to-zoom bằng ScrollView; Android: full-screen */}
          <ScrollView
            style={{ flex: 1, width: "100%" }}
            contentContainerStyle={viewerStyles.center}
            minimumZoomScale={1}
            maximumZoomScale={4}
            showsHorizontalScrollIndicator={false}
            showsVerticalScrollIndicator={false}
          >
            <Image source={{ uri: imageViewer.uri ?? "" }} resizeMode="contain" style={viewerStyles.image} />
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

      <View style={st.footer}>
        <TouchableOpacity style={[st.btn, st.btnOutline]} activeOpacity={0.8} onPress={() => navigation.goBack()}>
          <Text style={[st.btnText, st.btnTextOutline]}>QUAY VỀ</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const viewerStyles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.95)" },
  center: { flexGrow: 1, justifyContent: "center", alignItems: "center" },
  image: { width: "100%", height: "100%" },
  closeBtn: {
    position: "absolute",
    top: 14,
    right: 14,
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  closeTxt: { color: "#fff", fontSize: 18, fontWeight: "600" },
});
