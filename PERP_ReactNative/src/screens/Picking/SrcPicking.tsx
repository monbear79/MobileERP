// SrcPicking.tsx
import React, { useEffect, useMemo, useRef, useState, useCallback } from "react";
import type { StyleProp, TextStyle } from "react-native";
import { View, Text, TouchableOpacity, ScrollView, BackHandler, RefreshControl } from "react-native";
import { CommonActions, useNavigation } from "@react-navigation/native";
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum";
import { ENUM_FUNCTION_NAME } from "@/shared/enum/function-name.enum";
import useApiFunction from "@/shared/services/hooks/useApiFunction";
import { zustandMMKVStorage } from "@/shared/utils/storage";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faChevronDown } from "@fortawesome/free-solid-svg-icons";
import st from "./SrcPickingStyle";
import CLoading from "@/shared/components/C-Loading/C-Loading";

type Order = {
  id?: number;
  code: string;
  date: string;
  store: string;
  startAt?: string;
  staff?: string;
  isMaster?: boolean;
  confirmedQuantity?: number;
  sku?: number;
  statusId?: number;
};

const GREEN = "#1d7a44";
const ORDER_CACHE_KEY = "PICKING.CURRENT_ORDER";
const ORDER_CODE_CACHE_KEY = "PICKING.CURRENT_CODE";
const FIXED_FILTER = "StatusID~eq~1~or~StatusID~eq~2"; 

const saveCurrentOrderToCache = (o: Order) => {
  try {
    zustandMMKVStorage.setItem(ORDER_CACHE_KEY, JSON.stringify(o));
    const code = o?.id != null ? String(o.id) : (o?.code != null ? String(o.code) : "");
    if (code) zustandMMKVStorage.setItem(ORDER_CODE_CACHE_KEY, code);
  } catch {}
};

function fmtDate(d?: string | null) {
  if (!d) return "";
  const date = new Date(d);
  if (isNaN(date.getTime())) return "";
  const dd = String(date.getDate()).padStart(2, "0");
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const yyyy = date.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function fmtDateTime(d?: string | null) {
  if (!d) return "";
  const date = new Date(d);
  if (isNaN(date.getTime())) return "";
  const dd = String(date.getDate()).padStart(2, "0");
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const yyyy = date.getFullYear();
  const HH = String(date.getHours()).padStart(2, "0");
  const MM = String(date.getMinutes()).padStart(2, "0");
  return `${dd}/${mm}/${yyyy} ${HH}:${MM}`;
}

const SrcPicking = () => {
  const [mine, setMine] = useState<Order[]>([]);
  const [waiting, setWaiting] = useState<Order[]>([]);
  const [others, setOthers] = useState<Order[]>([]);
  const [expandMine, setExpandMine] = useState(true);
  const [expandWaiting, setExpandWaiting] = useState(false);
  const [expandOthers, setExpandOthers] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const functionCache = zustandMMKVStorage.getItem(ENUM_FUNCTION_NAME.PICKING_FUNCTION);
  const apiFunction = useApiFunction(functionCache);
  const navigation = useNavigation<any>();
  const APIGetListOrderMaster = apiFunction?.GetListOrderMaster?.() ?? null;
  const [loading, setLoading] = useState(false);

  // 🔒 Ghìm tham chiếu API để fetch không đổi deps mỗi render
const apiRef = useRef<typeof APIGetListOrderMaster | null>(null);
  useEffect(() => { apiRef.current = APIGetListOrderMaster; }, [APIGetListOrderMaster]);

  const handleBack = React.useCallback(() => {
  if (navigation.canGoBack()) {
    navigation.goBack();
  } else {
    // Nếu đang là root của stack hiện tại, thử back parent (nếu có)
    const parent = navigation.getParent?.();
    if (parent && parent.canGoBack?.()) {
      parent.goBack();
    } else {
      // Fallback: reset về màn Home thực sự của app
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: ENUM_SCREEN_NAME.DASHBOARD_SCREEN }], // ← đổi thành route Home của bạn
        })
      );
    }
  }
  return true; // chặn default behavior
}, [navigation]);

React.useEffect(() => {
  const backHandler = BackHandler.addEventListener("hardwareBackPress", handleBack);
  return () => backHandler.remove();
}, [handleBack]);
const formatStaffLine = (names: string[]) => {
  if (names.length === 0) return "";
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} | ${names[1]}`;
  return `${names[0]} | + ${String(names.length - 1).padStart(2,"0")} nhân sự`;
};

  // mapper từ item API -> Order
  const mapItemToOrder = (it: any): Order => {
    const isMaster = Number(it?.Typedata) === 2;
    const staffNames: string[] = Array.isArray(it?.ListStaff)
      ? it.ListStaff
          .map((s: any) => s?.Name ?? s?.FullName ?? s?.StaffName ?? (typeof s === "string" ? s : ""))
          .filter(Boolean)
      : [];
    let staff = "";
    if (staffNames.length > 0) {
      const remain = Math.max(0, staffNames.length - 1);
      const remainText = remain > 0 ? ` | + ${String(remain).padStart(2, "0")} nhân sự` : "";
      staff = formatStaffLine(staffNames);    
}
    return {
      id: it?.Code ?? undefined,
      code: it?.SO ?? "",
      date: fmtDate(it?.DeliveryDate),
      store: isMaster ? (it?.TypedataName ?? "Đơn hàng Master") : (it?.ClientName ?? ""),
      startAt: fmtDateTime(it?.StartDate),
      staff,
      isMaster,
      confirmedQuantity: it?.ConfirmedQuantity ?? 0,
      sku: it?.SKU ?? 0,
      statusId: Number(it?.StatusID),
    };
  };
const fetchOrders = useCallback(async () => {
  if (!apiRef.current) return;
  try {
    setLoading(true);                          // ⬅️ start
    const res: any = await apiRef.current.fetchData({ filter: FIXED_FILTER });
    if (res?.StatusCode === 0 && Array.isArray(res?.ObjectReturn)) {
      const mineArr: Order[] = [];
      const waitingArr: Order[] = [];
      const othersArr: Order[] = [];

      for (const it of res.ObjectReturn) {
        const ord = mapItemToOrder(it);
        const statusId = Number(it?.StatusID);
        const isMine = it?.IsMine === true;
        const isOthers = it?.IsMine === false;

        if (statusId === 1) waitingArr.push(ord);
        else if (statusId === 2 && isMine) mineArr.push(ord);
        else if (statusId === 2 && isOthers) othersArr.push(ord);
      }

      setMine(mineArr);
      setWaiting(waitingArr);
      setOthers(othersArr);

      setExpandMine(mineArr.length > 0);
      setExpandWaiting(waitingArr.length > 0);
      setExpandOthers(othersArr.length > 0);
    } else {
      setMine([]); setWaiting([]); setOthers([]);
      console.warn("APIGetListOrderMaster: unexpected response", res);
    }
  } catch (e) {
    console.error("APIGetListOrderMaster error:", e);
    setMine([]); setWaiting([]); setOthers([]);
  } finally {
    setLoading(false);                         // ⬅️ stop
  }
}, []);



  // Lần đầu vào màn hình → tải dữ liệu
  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  // Pull-to-refresh
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchOrders();
    setRefreshing(false);
  }, [fetchOrders]);

  const waitingLabel = useMemo(
    () => (waiting.length ? `| ${String(waiting.length).padStart(2, "0")} ĐƠN` : undefined),
    [waiting.length]
  );
  const othersLabel = useMemo(
    () => (others.length ? `| ${String(others.length).padStart(2, "0")} ĐƠN` : undefined),
    [others.length]
  );
  const mineLabel = useMemo(
  () => (mine.length ? `| ${String(mine.length).padStart(2, "0")} ĐƠN` : undefined),
  [mine.length]
);
  const goToMap = (order: Order) => {
    saveCurrentOrderToCache(order);
    navigation.navigate(ENUM_SCREEN_NAME.PICKING_MAP_SCREEN, {
      orderCode: order.id,
      order,
    });
  };

  return (
    <View style={st.container}>
      <CLoading loading={loading || refreshing} /> 
      <ScrollView
        contentContainerStyle={{ paddingBottom: 24 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <Accordion
          icon="person-circle-outline"
          title="ĐƠN HÀNG TÔI ĐANG SOẠN"
          expanded={expandMine}
          rightText={mineLabel}
          onToggle={() => setExpandMine(v => !v)}
          headerColor="#f26b6b"
        >
          {mine.length === 0 ? (
            <Text style={st.hint}>Không có đơn.</Text>
          ) : (
            mine.map((o, idx) => (
              <OrderRow key={`mine-${idx}`} order={o} section="mine" onPress={goToMap} showDashed />
            ))
          )}
        </Accordion>

        <Accordion
          icon="time-outline"
          title="ĐƠN HÀNG CHỜ SOẠN"
          rightText={waitingLabel}
          expanded={expandWaiting}
          onToggle={() => setExpandWaiting(v => !v)}
          headerColor={"#26282E99"}
        >
          {waiting.length === 0 ? (
            <Text style={st.hint}>Không có đơn.</Text>
          ) : (
            waiting.map((o, idx) => (
              <OrderRow key={`wait-${idx}`} order={o} section="waiting" onPress={goToMap} showDashed />
            ))
          )}
        </Accordion>

        <Accordion
          icon="people-outline"
          title="ĐH SOẠN BỞI NHÂN SỰ KHÁC"
          rightText={othersLabel}
          expanded={expandOthers}
          onToggle={() => setExpandOthers(v => !v)}
          headerColor={GREEN}
        >
          {others.length === 0 ? (
            <Text style={st.hint}>Không có đơn.</Text>
          ) : (
            others.map((o, idx) => (
              <OrderRow key={`other-${idx}`} order={o} section="others" onPress={goToMap} showDashed />
            ))
          )}
        </Accordion>
      </ScrollView>
    </View>
  );
};

const Accordion = ({
  icon,
  title,
  rightText,
  expanded,
  onToggle,
  headerColor = "#4a4a4a",
  children,
  titleStyle,
  rightTextStyle,
}: {
  icon: string;
  title: string;
  rightText?: string;
  expanded: boolean;
  onToggle: () => void;
  headerColor?: string;
  children?: React.ReactNode;
  titleStyle?: StyleProp<TextStyle>;
  rightTextStyle?: StyleProp<TextStyle>;
}) => {
  return (
    <View style={st.accordionWrapper}>
      <TouchableOpacity activeOpacity={0.7} onPress={onToggle} style={st.header}>
        <View style={st.headerLeft}>
          <Text style={[st.headerTitle, { color: headerColor }]} numberOfLines={1}>
            {title}
          </Text>
        </View>
        <View style={st.headerRight}>
          {!!rightText && <Text style={[st.headerCount, rightTextStyle]}>{rightText}</Text>}
          <FontAwesomeIcon
            icon={faChevronDown}
            size={14}
            color={headerColor}
            style={[st.chevron, expanded && st.chevronExpanded]}
          />
        </View>
      </TouchableOpacity>
      {expanded && <View style={st.sectionBody}>{children}</View>}
    </View>
  );
};

const OrderRow = ({
  order,
  section,
  showDashed,
  onPress,
}: {
  order: Order;
  section: "mine" | "waiting" | "others";
  showDashed?: boolean;
  onPress?: (o: Order) => void;
}) => {
  return (
    <TouchableOpacity activeOpacity={0.7} onPress={() => onPress?.(order)} style={[st.row, showDashed && st.rowDashed]}>
     <View style={st.leftCol}>
  <View style={st.topLineRow}>
     <Text
    style={[st.store, order.isMaster && st.storeMaster, section === "mine" && { color: "#31ADFF" }]}
    numberOfLines={1}
  >
    {order.store || "—"}
  </Text>

    <Text style={st.pipe}>|</Text>

    <Text style={st.spValue}>
      {`${order.sku ?? 0}/${order.confirmedQuantity ?? 0}`}
    </Text>
  </View>

 
  <Text
      style={[st.codeBold, section === "mine" && { color: "#31ADFF" }]}
      numberOfLines={1}
      ellipsizeMode="tail"
    >
      {order.code}
    </Text>
</View>

   <View style={st.rightCol}>
  {!!order.startAt && (
    <Text
      style={[st.rightText, section === "mine" && { color: "#31ADFF" }]}
      numberOfLines={1}               
      ellipsizeMode="tail"
    >
      <Text style={{ fontStyle: "italic" }}>Bắt đầu: </Text>
      {order.startAt}
    </Text>
  )}
  {!!order.staff && (
    <Text
      style={[st.rightText, section === "mine" && { color: "#31ADFF" }]}
      numberOfLines={1}              
      ellipsizeMode="tail"
    >
      {order.staff}
    </Text>
  )}
</View>
    </TouchableOpacity>
  );
};

export default SrcPicking;
