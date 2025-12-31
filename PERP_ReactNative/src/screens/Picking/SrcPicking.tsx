// SrcPicking.tsx
import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
  useCallback,
} from "react";
import type { StyleProp, TextStyle } from "react-native";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  BackHandler,
  RefreshControl,
  FlatList,
} from "react-native";
import { CommonActions, useNavigation } from "@react-navigation/native";
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum";
import { ENUM_FUNCTION_NAME } from "@/shared/enum/function-name.enum";
import useApiFunction from "@/shared/services/hooks/useApiFunction";
import { zustandMMKVStorage } from "@/shared/utils/storage";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faChevronDown } from "@fortawesome/free-solid-svg-icons";
import st from "./SrcPickingStyle";
import CLoading from "@/shared/components/C-Loading/C-Loading";
import { useFocusEffect } from "@react-navigation/native";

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
const ORDER_LIST_CACHE = "PICKING.ORDER_LIST_V1";
const FIXED_FILTER = "StatusID~eq~1~or~StatusID~eq~2";

const saveCurrentOrderToCache = (o: Order) => {
  try {
    zustandMMKVStorage.setItem(ORDER_CACHE_KEY, JSON.stringify(o));
    const code =
      o?.id != null ? String(o.id) : o?.code != null ? String(o.code) : "";
    if (code) zustandMMKVStorage.setItem(ORDER_CODE_CACHE_KEY, code);
  } catch {}
};

const fmtDate = (d?: string | null) => {
  if (!d) return "";
  const date = new Date(d);
  if (isNaN(date.getTime())) return "";
  return `${String(date.getDate()).padStart(2, "0")}/${String(
    date.getMonth() + 1
  ).padStart(2, "0")}/${date.getFullYear()}`;
};

const fmtDateTime = (d?: string | null) => {
  if (!d) return "";
  const date = new Date(d);
  if (isNaN(date.getTime())) return "";
  return `${fmtDate(d)} ${String(date.getHours()).padStart(2, "0")}:${String(
    date.getMinutes()
  ).padStart(2, "0")}`;
};

const SrcPicking = () => {
  const navigation = useNavigation<any>();

  const [mine, setMine] = useState<Order[]>([]);
  const [waiting, setWaiting] = useState<Order[]>([]);
  const [others, setOthers] = useState<Order[]>([]);

  const [expandMine, setExpandMine] = useState(true);
  const [expandWaiting, setExpandWaiting] = useState(false);
  const [expandOthers, setExpandOthers] = useState(true);

  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  const functionCache = zustandMMKVStorage.getItem(
    ENUM_FUNCTION_NAME.PICKING_FUNCTION
  );
  const apiFunction = useApiFunction(functionCache);
  const APIGetListOrderMaster = apiFunction?.GetListOrderMaster?.() ?? null;
  const apiRef = useRef<typeof APIGetListOrderMaster | null>(null);

  useEffect(() => {
    apiRef.current = APIGetListOrderMaster;
  }, [APIGetListOrderMaster]);

  // ================= BACK HANDLER =================
  const handleBack = useCallback(() => {
    if (navigation.canGoBack()) navigation.goBack();
    else {
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: ENUM_SCREEN_NAME.DASHBOARD_SCREEN }],
        })
      );
    }
    return true;
  }, [navigation]);

  useEffect(() => {
    const back = BackHandler.addEventListener(
      "hardwareBackPress",
      handleBack
    );
    return () => back.remove();
  }, [handleBack]);

  // ================= MAP API ITEM =================
  const mapItemToOrder = (it: any): Order => {
    const isMaster = Number(it?.Typedata) === 2;
    const staffNames: string[] = Array.isArray(it?.ListStaff)
      ? it.ListStaff
          .map(
            (s: any) =>
              s?.Name ?? s?.FullName ?? s?.StaffName ?? ""
          )
          .filter(Boolean)
      : [];

    let staff = "";
    if (staffNames.length === 1) staff = staffNames[0];
    else if (staffNames.length > 1)
      staff = `${staffNames[0]} | + ${String(
        staffNames.length - 1
      ).padStart(2, "0")} nhân sự`;

    return {
      id: it?.Code,
      code: it?.SO ?? "",
      date: fmtDate(it?.DeliveryDate),
      store: isMaster
        ? it?.TypedataName ?? "Đơn hàng Master"
        : it?.ClientName ?? "",
      startAt: fmtDateTime(it?.StartDate),
      staff,
      isMaster,
      confirmedQuantity: it?.ConfirmedQuantity ?? 0,
      sku: it?.SKU ?? 0,
      statusId: Number(it?.StatusID),
    };
  };

  // ================= FETCH =================
  const fetchOrders = useCallback(async (opts?: { force?: boolean }) => {
    if (!apiRef.current) return;

    if (!opts?.force) {
      const cached = zustandMMKVStorage.getItem(ORDER_LIST_CACHE);
      if (cached) {
        try {
          const parsed = JSON.parse(cached.toString());
          setMine(parsed.mine ?? []);
          setWaiting(parsed.waiting ?? []);
          setOthers(parsed.others ?? []);
          setInitialLoading(false);
          return;
        } catch {}
      }
    }

    try {
      if (!opts?.force) setInitialLoading(true);
      setLoading(true);

      const res = await apiRef.current.fetchData({
        filter: FIXED_FILTER,
      });

      if (res?.StatusCode === 0 && Array.isArray(res?.ObjectReturn)) {
        const mineArr: Order[] = [];
        const waitingArr: Order[] = [];
        const othersArr: Order[] = [];

        for (const it of res.ObjectReturn) {
          const ord = mapItemToOrder(it);
          if (it?.StatusID === 1) waitingArr.push(ord);
          else if (it?.StatusID === 2 && it?.IsMine)
            mineArr.push(ord);
          else if (it?.StatusID === 2)
            othersArr.push(ord);
        }

        setMine(mineArr);
        setWaiting(waitingArr);
        setOthers(othersArr);

        zustandMMKVStorage.setItem(
          ORDER_LIST_CACHE,
          JSON.stringify({
            mine: mineArr,
            waiting: waitingArr,
            others: othersArr,
            t: Date.now(),
          })
        );
      }
    } finally {
      setLoading(false);
      setInitialLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);
  
  useFocusEffect(
  useCallback(() => {
    // mỗi lần màn được focus lại -> lấy data mới
    fetchOrders({ force: true });
    return () => {};
  }, [fetchOrders])
);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchOrders({ force: true });
    setRefreshing(false);
  }, [fetchOrders]);

  const goToMap = (order: Order) => {
    saveCurrentOrderToCache(order);
    navigation.navigate(ENUM_SCREEN_NAME.PICKING_MAP_SCREEN, {
      orderCode: order.id,
      order,
    });
  };
const mineLabel = useMemo(
  () => (mine.length ? `| ${String(mine.length).padStart(2, "0")} ĐƠN` : undefined),
  [mine.length]
);

const waitingLabel = useMemo(
  () => (waiting.length ? `| ${String(waiting.length).padStart(2, "0")} ĐƠN` : undefined),
  [waiting.length]
);

const othersLabel = useMemo(
  () => (others.length ? `| ${String(others.length).padStart(2, "0")} ĐƠN` : undefined),
  [others.length]
);

  return (
    <View style={st.container}>
      <CLoading loading={initialLoading || loading} />

      <ScrollView
        contentContainerStyle={{ paddingBottom: 24 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
          />
        }
      >
        <Accordion
          title="ĐƠN HÀNG TÔI ĐANG SOẠN"
          expanded={expandMine}
          onToggle={() => setExpandMine(v => !v)}
          headerColor="#f26b6b"
          rightText={mineLabel}
        >
          <OrderList data={mine} section="mine" onPress={goToMap} />
        </Accordion>

        <Accordion
          title="ĐƠN HÀNG CHỜ SOẠN"
          expanded={expandWaiting}
          onToggle={() => setExpandWaiting(v => !v)}
          headerColor="#26282E99"
          rightText={waitingLabel}

        >
          <OrderList
            data={waiting}
            section="waiting"
            onPress={goToMap}
          />
        </Accordion>

        <Accordion
          title="ĐH SOẠN BỞI NHÂN SỰ KHÁC"
          expanded={expandOthers}
          onToggle={() => setExpandOthers(v => !v)}
          headerColor={GREEN}
           rightText={othersLabel}
        >
          <OrderList
            data={others}
            section="others"
            onPress={goToMap}
          />
        </Accordion>
      </ScrollView>
    </View>
  );
};

// ================= ORDER LIST =================
const OrderList = ({
  data,
  section,
  onPress,
}: {
  data: Order[];
  section: "mine" | "waiting" | "others";
  onPress: (o: Order) => void;
}) => {
  if (!data.length)
    return <Text style={st.hint}>Không có đơn.</Text>;

  return (
    <FlatList
      data={data}
      keyExtractor={(item, idx) =>
        `${section}-${item.id}-${idx}`
      }
      renderItem={({ item }) => (
        <OrderRow
          order={item}
          section={section}
          onPress={onPress}
          showDashed
        />
      )}
      scrollEnabled={false}
      initialNumToRender={5}
      maxToRenderPerBatch={5}
      windowSize={5}
      removeClippedSubviews
    />
  );
};

// ================= ORDER ROW (GIỮ NGUYÊN UI) =================
const OrderRow = React.memo(
  ({
    order,
    section,
    showDashed,
    onPress,
  }: {
    order: Order;
    section: "mine" | "waiting" | "others";
    showDashed?: boolean;
    onPress: (o: Order) => void;
  }) => {
    return (
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => onPress(order)}
        style={[st.row, showDashed && st.rowDashed]}
      >
        <View style={st.leftCol}>
          <View style={st.topLineRow}>
            <Text
              style={[
                st.store,
                order.isMaster && st.storeMaster,
                section === "mine" && { color: "#31ADFF" },
              ]}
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
            style={[
              st.codeBold,
              section === "mine" && { color: "#31ADFF" },
            ]}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {order.code}
          </Text>
        </View>

        <View style={st.rightCol}>
          {!!order.startAt && (
            <Text
              style={[
                st.rightText,
                section === "mine" && { color: "#31ADFF" },
              ]}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              <Text style={{ fontStyle: "italic" }}>
                Bắt đầu:{" "}
              </Text>
              {order.startAt}
            </Text>
          )}
          {!!order.staff && (
            <Text
              style={[
                st.rightText,
                section === "mine" && { color: "#31ADFF" },
              ]}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {order.staff}
            </Text>
          )}
        </View>
      </TouchableOpacity>
    );
  }
);

// ================= ACCORDION =================
const Accordion = ({
  title,
  expanded,
  onToggle,
  headerColor,
  children,
  rightText,
}: {
  title: string;
  rightText?: string;
  expanded: boolean;
  onToggle: () => void;
  headerColor: string;
  children: React.ReactNode;
}) => (
  <View style={st.accordionWrapper}>
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onToggle}
      style={st.header}
    >
      <View style={st.headerLeft}>
        <Text
          style={[st.headerTitle, { color: headerColor }]}
          numberOfLines={1}
        >
          {title}
        </Text>
      </View>
      <View style={st.headerRight}>
         {!!rightText && (
          <Text style={st.headerCount}>{rightText}</Text>
        )}
        <FontAwesomeIcon
          icon={faChevronDown}
          size={14}
          color={headerColor}
          style={[st.chevron, expanded && st.chevronExpanded]}
        />
      </View>
    </TouchableOpacity>
    {expanded && (
      <View style={st.sectionBody}>{children}</View>
    )}
  </View>
);

export default SrcPicking;
