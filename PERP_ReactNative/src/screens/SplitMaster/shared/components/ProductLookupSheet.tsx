import React from "react";
import { View, TouchableOpacity, StyleSheet, Text } from "react-native";
import { s, vs } from "@/shared/utils/scale";
import ProductLookup from "./ProductLookup";

const ProductLookupSheet = ({ visible, onClose,barcode  }) => {


  if (!visible) return null;

  return (
    <View style={styles.overlay}>
      <View style={styles.sheet}>
        <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
          <Text style={styles.closeText}>✕</Text>
        </TouchableOpacity>

<ProductLookup route={{ params: { barcode } }} />

      </View>
    </View>
  );
};

export default ProductLookupSheet;

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },
  sheet: {
    height: "65%",
    backgroundColor: "#fff",
    borderTopLeftRadius: s(16),
    borderTopRightRadius: s(16),
    overflow: "hidden",
  },
  closeBtn: {
    padding: s(12),
    alignSelf: "flex-end",
  },
  closeText: {
    fontSize: s(18),
    fontWeight: "800",
  },
});
