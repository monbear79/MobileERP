import Validator from "@/shared/utils/dataValidate";
import { HEIGHT } from "@/shared/utils/responsive";
import React, { useMemo } from "react";
import { View, Text, StyleSheet, FlatList } from "react-native";
import DTOCartReparing from "../dto/DTOCartReparing.dto";

interface CartListProps {
  data: DTOCartReparing[];
  maxHeight?: number; // Thêm prop để control height
  containerStyle?: object; // Thêm style tùy chỉnh
}

const CartList: React.FC<CartListProps> = ({
  data,
  maxHeight = HEIGHT * 0.5, // Default 60% màn hình
  containerStyle,
}) => {
  // Memo hóa để tránh re-render không cần thiết
  const memoizedData = useMemo(() => data, [data]);

  if (!data || data.length === 0) {
    return (
      <View
        style={[
          styles.container,
          containerStyle,

          { paddingBottom: 2, height: maxHeight },
        ]}
      >
        <Text style={styles.noDataText}>Không có dữ liệu</Text>
      </View>
    );
  }

  const renderItem = ({
    item,
    index,
  }: {
    item: DTOCartReparing;
    index: number;
  }) => {
    return (
      <View style={styles.cartItem}>
        <View style={styles.infoContainer}>
          <Text style={styles.cartText}>{item.CartNo}</Text>
          <Text style={styles.staffName}>
            {item.StaffName}
            <Text style={styles.scanInfo}>
              {" | "}
              {Validator.formatDate(item.StaffScanTime)}
            </Text>
          </Text>
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.container, { height: maxHeight }, containerStyle]}>
      <FlatList
        data={memoizedData}
        keyExtractor={(item, index) => `${item.CartNo}_${index}`}
        renderItem={renderItem}
        showsVerticalScrollIndicator={true}
        removeClippedSubviews={false}
        maxToRenderPerBatch={10}
        windowSize={10}
        initialNumToRender={8}
        getItemLayout={(data, index) => ({
          length: 70,
          offset: 70 * index,
          index,
        })}
        contentContainerStyle={styles.flatListContent}
        style={styles.flatList}
        contentInsetAdjustmentBehavior="automatic"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    // backgroundColor: "#f5f5f5",
    paddingBottom: 30,
  },
  flatList: {},
  flatListContent: {
    paddingBottom: 50,
    paddingHorizontal: 0,
    flexGrow: 1,
  },
  noDataText: {
    color: "#999",
    textAlign: "center",
    padding: 20,
  },
  cartItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    backgroundColor: "#fff",
    marginHorizontal: 1,
    marginVertical: 2,
    borderRadius: 3,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
    minHeight: 55,
  },
  infoContainer: {
    flex: 1,
    flexDirection: "column",
    gap: 5,
  },
  staffName: {
    fontWeight: "bold",
    fontSize: 12,
    textTransform: "uppercase",
    color: "red",
  },
  cartText: {
    fontWeight: "bold",
    fontSize: 14,
    textTransform: "uppercase",
    color: "#000",
  },
  scanInfo: {
    fontSize: 12,
    color: "#333",
    fontWeight: "normal",
  },
});

export default React.memo(CartList);
