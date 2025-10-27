// src/modules/picking/components/OrderInfoSection.tsx
import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
// Dùng lại style để đồng bộ giao diện
import styles from "../../PickingMap/SrcPickingMapStyles";

export type OrderBriefVM = {
  code?: string;
  date?: string;
  store?: string;
  startAt?: string;
  staff?: string;
};

type Props = {
  title?: string;
  orderBrief: OrderBriefVM;
  isTinyW?: boolean;

  // Bật/tắt link hàng trái (rowlink) và cụm link cột phải
  showLeftLink?: boolean;   // "SẢN PHẨM CHƯA PICK"
  showRightLinks?: boolean; // "PICK CHƯA ĐỦ" + "HOÀN TẤT"

  // Callback điều hướng (nếu không truyền, link sẽ ẩn)
  goToOrder?: (target: "not_picked" | "partial" | "done") => void;

  // Cho phép chèn thêm nội dung phía cột phải (tuỳ chọn)
  rightExtra?: React.ReactNode;
  onPressRemark?: () => void;
};

const OrderInfoSection: React.FC<Props> = React.memo(
  ({
    title = "1. THÔNG TIN ĐƠN HÀNG",
    orderBrief,
    isTinyW = false,
    showLeftLink = true,
    showRightLinks = true,
    goToOrder,
    rightExtra,
    onPressRemark,
  }) => {
    const canShowLeft = !!goToOrder && showLeftLink;
    const canShowRight = !!goToOrder && showRightLinks;

    return (
      <View style={[styles.section, isTinyW && styles.sectionTiny]}>
        <View style={styles.appHeader}>
          <Text style={[styles.sectionTitle, isTinyW && styles.sectionTitleTiny]}>{title}</Text>
        </View>

       <View style={styles.orderRow}>
  {/* Cột trái */}
  <View style={{ flex: 1, paddingRight: 12, minWidth: 0 }}>
<View style={{ flexDirection: "row", alignItems: "center", minWidth: 0 }}>
  <Text
    style={[styles.boldBlack, isTinyW && styles.tiny12, { flexShrink: 1 }]}
    numberOfLines={1}
    ellipsizeMode="tail"
  >
    {orderBrief.code}
  </Text>

  {!!orderBrief?.date && (
    <>
      <Text style={[styles.gray, { marginHorizontal: 4 }]}>|</Text>
      <Text
        style={[styles.gray]}
        numberOfLines={1}
        ellipsizeMode="tail"
      >
        {orderBrief.date}
      </Text>
    </>
  )}
</View>



    <Text
      style={[styles.sky, isTinyW && styles.tiny12]}
      numberOfLines={1}
      ellipsizeMode="tail"
    >
      {orderBrief.store}
    </Text>

    {canShowLeft && (
      <View style={styles.linkRow}>
        <TouchableOpacity onPress={() => goToOrder!("not_picked")} activeOpacity={0.7}>
          <Text style={[styles.link, isTinyW && styles.tiny12]}>SẢN PHẨM CHƯA PICK</Text>
        </TouchableOpacity>
           {onPressRemark ? (
                <TouchableOpacity  onPress={() => {
      console.log("[OrderInfoSection] Press GHI CHÚ KHO");
      onPressRemark?.();
    }} activeOpacity={0.7} style={{ marginTop: 6 }}>
                  <Text style={[styles.link, isTinyW && styles.tiny12]}>
                    GHI CHÚ KHO
                  </Text>
                </TouchableOpacity>
              ) : null}
      </View>
    )}
  </View>

  {/* Cột phải */}
  <View
    style={{
      alignItems: "flex-end",
      flexShrink: 0,
      maxWidth: isTinyW ? "48%" : "50%",
    }}
  >
    <Text
      style={[styles.gray, isTinyW && styles.tiny12, { fontStyle: "italic" }]}
      numberOfLines={1}
      ellipsizeMode="tail"
    >
      Bắt đầu: {orderBrief.startAt}
    </Text>
    <Text
      style={[styles.sky, isTinyW && styles.tiny12]}
      numberOfLines={1}
      ellipsizeMode="tail"
    >
      {orderBrief.staff}
    </Text>

    {canShowRight && (
      <View style={styles.linkRightCol}>
        <TouchableOpacity onPress={() => goToOrder!("partial")} activeOpacity={0.7}>
          <Text style={[styles.link, isTinyW && styles.tiny12]}>SẢN PHẨM PICK CHƯA ĐỦ</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => goToOrder!("done")} activeOpacity={0.7}>
          <Text style={[styles.link, isTinyW && styles.tiny12]}>SẢN PHẨM HOÀN TẤT</Text>
        </TouchableOpacity>
      </View>
    )}

    {rightExtra}
  </View>
</View>

      </View>
    );
  }
);

export default OrderInfoSection;
