// SrcPicking.tsx
import React, { useMemo, useState } from "react";
import type { StyleProp, TextStyle } from "react-native";

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum";
import { ENUM_FUNCTION_NAME } from "@/shared/enum/function-name.enum";
type Order = {
  code: string;
  date: string;         
  store: string;
  startAt?: string;    
  staff?: string;      
  isMaster?: boolean;
};

const myDraft: Order[] = [
  { code: "DH00001", date: "12/12/2025", store: "Family Mart", startAt: "10/12/2025 11:12", staff: "Nguyễn Văn A | Nguyễn Thị B" },
];

const waitingDraftCount = 9;
const othersDraft: Order[] = [
  { code: "DH00001", date: "12/12/2025", store: "Family Mart", startAt: "10/12/2025 11:12", staff: "Nguyễn Văn A" },
  { code: "DH00001", date: "12/12/2025", store: "Family Mart", startAt: "10/12/2025 11:12", staff: "Nguyễn Văn A | Nguyễn Thị B" },
  { code: "MT00001", date: "12/12/2025", store: "Đơn hàng Master", startAt: "10/12/2025 11:12", staff: "Nguyễn Văn A | Nguyễn Thị B", isMaster: true },
];

const GREEN = "#1d7a44";      // xanh tiêu đề
const RED = "#c0423d";
const GRAY = "#666";

const SrcPicking = () => {
  const [expandMine, setExpandMine] = useState(true);
  const [expandWaiting, setExpandWaiting] = useState(false);
  const [expandOthers, setExpandOthers] = useState(true);

  const waitingLabel = useMemo(() => `| ${String(waitingDraftCount).padStart(2, "0")} ĐƠN`, []);
  const othersLabel = useMemo(() => `| ${String(othersDraft.length).padStart(2, "0")} ĐƠN`, []);
  const navigation = useNavigation<any>();

 const goToMap = (order: Order) => {
  navigation.navigate(ENUM_SCREEN_NAME.PICKING_MAP_SCREEN, { order });
};
  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
        {/* Mục: ĐƠN HÀNG TÔI ĐANG SOẠN (giữ như trước) */}
        <Accordion
          icon="person-circle-outline"
          title="ĐƠN HÀNG TÔI ĐANG SOẠN"
          expanded={expandMine}
          onToggle={() => setExpandMine(v => !v)}
          headerColor="#f26b6b"
        >
          {myDraft.map((o, idx) => (
            <OrderRow key={`mine-${idx}`} order={o} showDashed={false} />
          ))}
        </Accordion>

        {/* Mục: ĐƠN HÀNG CHỜ SOẠN - header xanh lá như ảnh */}
        <Accordion
          icon="time-outline"
          title="ĐƠN HÀNG CHỜ SOẠN"
          rightText={waitingLabel}
          expanded={expandWaiting}
          onToggle={() => setExpandWaiting(v => !v)}
          headerColor={GREEN}
        >
          {/* Demo: bạn có thể map danh sách thật vào đây */}
          <Text style={styles.hint}>Có {waitingDraftCount} đơn đang chờ.</Text>
        </Accordion>

        {/* Mục: ĐƠN HÀNG ĐANG SOẠN BỞI NHÂN SỰ KHÁC - đúng mẫu ảnh */}
        <Accordion
          icon="people-outline"
          title="ĐƠN HÀNG ĐANG SOẠN BỞI NHÂN SỰ KHÁC"
          rightText={othersLabel}
          expanded={expandOthers}
          onToggle={() => setExpandOthers(v => !v)}
          headerColor={GREEN}
          
        >
          {othersDraft.map((o, idx) => (
      <OrderRow key={`other-${idx}`} order={o} onPress={goToMap} showDashed />
          ))}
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
    <View style={styles.accordionWrapper}>
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={onToggle}
        style={styles.header}
      >
        <View style={styles.headerLeft}>
          <Text style={[styles.headerTitle, { color: headerColor }]} numberOfLines={1}>
            {title}
          </Text>
        </View>

        <View style={styles.headerRight}>
          {!!rightText && <Text style={styles.headerCount}>{rightText}</Text>}
        
        </View>
      </TouchableOpacity>

      {expanded && <View style={styles.sectionBody}>{children}</View>}
    </View>
  );
};

const OrderRow = ({
  order, showDashed, onPress,
}: { order: Order; showDashed?: boolean; onPress?: (o: Order) => void }) => {
  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={() => onPress?.(order)}
      style={[styles.row, showDashed && styles.rowDashed]}
    >
      {/* Cột trái */}
      <View style={styles.leftCol}>
        <Text style={styles.code}>
          {order.code} <Text style={styles.date}>| {order.date}</Text>
        </Text>
        <Text style={[styles.store, order.isMaster && styles.masterText]} numberOfLines={1}>
          {order.store}
        </Text>
      </View>

      {/* Cột phải */}
      <View style={styles.rightCol}>
        {!!order.startAt && (
          <Text style={styles.rightText}>
            <Text style={{ fontStyle: "italic" }}>Bắt đầu: </Text>
            {order.startAt}
          </Text>
        )}
        {!!order.staff && <Text style={styles.rightText}>{order.staff}</Text>}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },

  accordionWrapper: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#F0F3F5",
    paddingTop:10
  },
  header: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: "#f0f3f4", 
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerLeft: { flexDirection: "row", alignItems: "center", gap: 8 },
  headerTitle: { fontWeight: "700", fontSize: 14 },
  headerRight: { flexDirection: "row", alignItems: "center", gap: 6 },
  headerCount: { color: RED, fontWeight: "700", fontSize: 12 },

  sectionBody: { paddingVertical: 6, paddingHorizontal: 12, backgroundColor: "#fff" },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    paddingVertical: 10,
  },

  rowDashed: {
    borderBottomWidth: 1,
    borderStyle: "dashed",
    borderColor: "#9b9b9b",
  },

  leftCol: { flexShrink: 1, flexGrow: 1 },
  rightCol: { alignItems: "flex-end", justifyContent: "flex-start" },

  code: { fontWeight: "700", color: "#1d1d1f", fontSize: 14 },
  date: { fontWeight: "400", color: "#666", fontSize: 14 },

  store: { color: "#1d1d1f", marginTop: 4, fontSize: 14 },
  masterText: { color: RED },

  rightText: {
    textAlign: "right",
    color: GRAY,
    fontSize: 13,
    marginTop: 0, // sát phía trên
  },

  hint: { color: "#666", paddingVertical: 10, fontStyle: "italic" },
});

export default SrcPicking;
