import React from "react";
import { View, Text } from "react-native";

type BinBannerProps = {
  sessionBin: string | null;
  boxQty: number | null;
  style: any;              // st.binBanner
  textStyle: any;          // st.binBannerText
  codeStyle: any;          // st.binBannerCode
};

const BinBanner: React.FC<BinBannerProps> = ({
  sessionBin,
  boxQty,
  style,
  textStyle,
  codeStyle,
}) => {
  // điều kiện luôn hiện
  if (!sessionBin || !boxQty || boxQty <= 0) return null;

  return (
    <View style={style}>
      <Text style={textStyle}>
        ĐANG ĐÓNG THÙNG :{" "}
        <Text style={codeStyle}>{sessionBin}</Text>

        <Text>{`  |  `}</Text>
        <Text style={{ fontWeight: "700", color: "#000" }}>
          SLT: {boxQty} thùng
        </Text>
      </Text>
    </View>
  );
};

export default React.memo(BinBanner);
