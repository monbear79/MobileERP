import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  BackHandler,
  RefreshControl,
} from "react-native";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faChevronDown, faChevronUp, faUser } from "@fortawesome/free-solid-svg-icons";
import { useNavigation, useFocusEffect, CommonActions } from "@react-navigation/native";
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum";
import { ENUM_FUNCTION_NAME } from "@/shared/enum/function-name.enum";
import styles, { RED } from "./SrcSplitMasterStyle";
import useApiFunction from "@/shared/services/hooks/useApiFunction";
import { zustandMMKVStorage } from "@/shared/utils/storage";

// ===== Types từ API =====
type ApiOrder = {
  SKU: number;
  ConfirmedQuantity: number;
  NoOfChild: number;
  SO: string;
  DeliveryDate: string | null;
  IsMine: boolean;
  StatusID: number;
  Typedata: number;
  ListStaff?: any[];
  TypedataName?: string;
  ClientName?: string;
  StartDate?: string | null;
  Code?: number;
};

type Order = {
  so: string;       // SO
  date: string;       // DeliveryDate dd/MM/yyyy
  spPicked: number;   // SKU
  spTotal: number;    // ConfirmedQuantity
  splitCount: number; // NoOfChild
};

const FILTER = "(StatusID~eq~3~or~StatusID~eq~4)~and~Typedata~eq~2";
// Thêm hằng số để dễ đọc
const STATUS_MINE = new Set([2, 4]);   // Tôi đang chia
const STATUS_WAIT = new Set([1, 3]);   // Chờ chia

// ===== Utils =====
const formatVN = (n: number) => n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const pad2 = (n: number) => String(n).padStart(2, "0");
const fmtDate = (iso: string | null) => {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(+d)) return "";
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
};
const mapApiToOrder = (x: ApiOrder): Order => ({
  so: x.SO ?? "",
  date: fmtDate(x.DeliveryDate ?? null),
  spPicked: Number(x.SKU ?? 0),
  spTotal: Number(x.ConfirmedQuantity ?? 0),
  splitCount: Number(x.NoOfChild ?? 0),
});

const SrcSplitMaster: React.FC = () => {
  const navigation = useNavigation<any>();

  // Accordion states
  const [expandMine, setExpandMine] = useState(true);
  const [expandWaiting, setExpandWaiting] = useState(false);

  // Data
  const [mineOrders, setMineOrders] = useState<Order[]>([]);
  const [waitingOrders, setWaitingOrders] = useState<Order[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(false);

  // Hook API
  const functionCache = zustandMMKVStorage.getItem(ENUM_FUNCTION_NAME.SPLIT_MASTER_FUNCTION);
  const apiFunction = useApiFunction(functionCache);
  const apiGetListOrderMasterSplit = apiFunction.GetListOrderMasterSplit(); // ApiHookResult

  // Khóa tham chiếu để tránh đổi deps
  const apiRef = useRef(apiGetListOrderMasterSplit);
  useEffect(() => { apiRef.current = apiGetListOrderMasterSplit; }, [apiGetListOrderMasterSplit]);

  const waitingLabel = useMemo(
    () => `${String(waitingOrders.length).padStart(2, "0")} ĐƠN`,
    [waitingOrders.length]
  );

 const fetchOrders = useCallback(async () => {
  try {
    setLoading(true);
    const res: any = await apiRef.current.fetchData({ filter: FILTER });

    if (res?.StatusCode === 0 && Array.isArray(res?.ObjectReturn)) {
      const raw: ApiOrder[] = res.ObjectReturn;

      // Lọc Typedata=2 đã ở FILTER. Chia theo StatusID:
      const mine = raw
        .filter(x => STATUS_MINE.has(Number(x.StatusID)))
        .map(mapApiToOrder);

      const waiting = raw
        .filter(x => STATUS_WAIT.has(Number(x.StatusID)))
        .map(mapApiToOrder);

      setMineOrders(mine);
      setWaitingOrders(waiting);

      // Mở accordion theo dữ liệu
      setExpandMine(mine.length > 0);
      setExpandWaiting(waiting.length > 0);
    } else {
      setMineOrders([]);
      setWaitingOrders([]);
      console.warn("GetListOrderMasterSplit: unexpected response", res);
    }
  } catch (e) {
    console.error("GetListOrderMasterSplit error:", e);
    setMineOrders([]);
    setWaitingOrders([]);
  } finally {
    setLoading(false);
  }
}, []);


  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchOrders();
    setRefreshing(false);
  }, [fetchOrders]);

const handleBack = React.useCallback(() => {
  // Nếu còn accordion đang mở → thu gọn và chặn back
  if (expandMine || expandWaiting) {
    setExpandMine(false);
    setExpandWaiting(false);
    return true; // chặn mặc định
  }

  // Có màn trước trong stack → goBack()
  if (navigation.canGoBack()) {
    navigation.goBack();
  } else {
    // Không còn màn trước (đang là root) → reset về Home
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: ENUM_SCREEN_NAME.DASHBOARD_SCREEN }], 
      })
    );
  }
  return true; // chặn mặc định
}, [expandMine, expandWaiting, navigation]);

// ✅ 2) Đăng ký BackHandler theo kiểu giống mẫu
useEffect(() => {
  const sub = BackHandler.addEventListener("hardwareBackPress", handleBack);
  return () => sub.remove();
}, [handleBack]);

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 24 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* ===== ĐƠN HÀNG TÔI ĐANG CHIA ===== */}
        <Accordion
          iconLeft={faUser}
          dotColor={RED}
          title="ĐƠN HÀNG TÔI ĐANG CHIA"
          expanded={expandMine}
          onToggle={() => setExpandMine(v => !v)}
          titleColor={RED}
        >
          {loading && mineOrders.length === 0 ? (
            <Text style={styles.hint}>Đang tải...</Text>
          ) : mineOrders.length === 0 ? (
            <Text style={styles.hint}>Không có đơn.</Text>
          ) : (
            mineOrders.map((o, idx) => (
              <OrderRow
                key={`mine-${o.so}-${idx}`}
                order={o}
                showDashed={false}
                onPress={(ord) =>
                  navigation.navigate(
                    ENUM_SCREEN_NAME.SPLIT_MASTER_DETAIL_SCREEN,
                    { id: ord.so } // code = SO
                  )
                }
              />
            ))
          )}
        </Accordion>

        {/* ===== ĐƠN HÀNG CHỜ CHIA ===== */}
        <Accordion
          iconLeft={faUser}
          dotColor={"#26282e1f"}
          title="ĐƠN HÀNG CHỜ CHIA"
          rightText={waitingLabel}
          expanded={expandWaiting}
          onToggle={() => setExpandWaiting(v => !v)}
          titleColor={"#26282e58"}
          rightTextColor={RED}
        >
          {loading && waitingOrders.length === 0 ? (
            <Text style={styles.hint}>Đang tải...</Text>
          ) : waitingOrders.length === 0 ? (
            <Text style={styles.hint}>Không có đơn chờ.</Text>
          ) : (
            waitingOrders.map((o, idx) => (
              <OrderRow
                key={`waiting-${o.so}-${idx}`}
                order={o}
                showDashed
                soBold                 
                textColor="#26282E"
                onPress={(ord) =>
                  navigation.navigate(
                    ENUM_SCREEN_NAME.SPLIT_MASTER_DETAIL_SCREEN,
                    { id: ord.so }
                  )
                }
              />
            ))
          )}
        </Accordion>
      </ScrollView>
    </View>
  );
};

// ========== Accordion ==========
const Accordion = ({
  iconLeft,
  dotColor,
  title,
  rightText,
  expanded,
  onToggle,
  titleColor = "#4a4a4a",
  rightTextColor = RED,
  children,
}: {
  iconLeft: any;
  dotColor: string;
  title: string;
  rightText?: string;
  expanded: boolean;
  onToggle: () => void;
  titleColor?: string;
  rightTextColor?: string;
  children?: React.ReactNode;
}) => {
  return (
    <View style={styles.accordionWrapper}>
      <TouchableOpacity activeOpacity={0.7} onPress={onToggle} style={styles.header}>
        {/* trái */}
        <View style={styles.headerLeft}>
          <FontAwesomeIcon icon={iconLeft} size={16} style={{ marginRight: 8 }} color={titleColor} />
          <Text style={[styles.headerTitle, { color: titleColor }]} numberOfLines={1}>
            {title}
          </Text>
        </View>

        {/* phải */}
        <View style={styles.headerRight}>
          {!!rightText && (
            <Text style={[styles.headerCount, { color: rightTextColor }]}>{rightText}</Text>
          )}
          <FontAwesomeIcon icon={expanded ? faChevronUp : faChevronDown} size={16} color={"#6b6b6b"} />
        </View>
      </TouchableOpacity>

      {expanded && <View style={styles.sectionBody}>{children}</View>}
    </View>
  );
};

// ========== Order Row ==========
const OrderRow = ({
  order,
  showDashed,
  onPress,
  textColor = "#31ADFF",
  soBold = false,
}: {
  order: Order;
  showDashed?: boolean;
  onPress?: (o: Order) => void;
  textColor?: string;
  soBold?: boolean; 
}) => {
   const c = { color: textColor };

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={() => onPress?.(order)}
      style={[rowSt.row, showDashed && rowSt.rowSeparator]}
    >
      <View style={rowSt.leftCol}>
        {/* Dòng 1: SO | DeliveryDate */}
    <Text style={[rowSt.line, c]} numberOfLines={1}>
         <Text style={[soBold ? rowSt.bold : null, c]}>{order.so}</Text>
         {" "}<Text style={c}>|</Text>{" "} {order.date}
       </Text>

        {/* Dòng 2: SP: SKU/ConfirmedQuantity | Đơn hàng chia: NoOfChild */}
   <Text style={[rowSt.line, c, { marginTop: 2 }]} numberOfLines={1}>
        SP: <Text style={[ c]}>{formatVN(order.spPicked)}</Text>/
        <Text style={[ c]}>{formatVN(order.spTotal)}</Text>
        {"  "}<Text style={c}>|</Text>{"  "}
        Đơn hàng chia: <Text style={[ c]}>{pad2(order.splitCount)}</Text> đơn
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const rowSt = StyleSheet.create({
  row: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: "#fff",
  },
  rowSeparator: {
    borderStyle: "dashed",
    borderTopWidth: 1,
    borderColor: "#e5e7eb",
  },
  leftCol: { flex: 1 },
  lineBlue: { color: "#31ADFF", fontWeight: "400" },
  pipeBlue: { color: "#31ADFF", fontWeight: "400" },
    line: { fontWeight: "400" },
 bold: { fontWeight: "700" },
});

export default SrcSplitMaster;
