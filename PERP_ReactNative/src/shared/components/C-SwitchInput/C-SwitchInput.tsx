// 1) Component
import React, { useEffect, useRef } from "react";
import { Animated, Pressable, ViewStyle } from "react-native";
import { s, vs } from "@/shared/utils/scale";

const GREEN = "#1A6634";
const OFF = "#B8D7D0";
const THUMB = "#EEF3F2";

export const Toggle: React.FC<{
  value: boolean;
  onValueChange: (v: boolean) => void;
  style?: ViewStyle;
}> = ({ value, onValueChange, style }) => {
  const travel = s(46) - s(2) * 2 - vs(22); // width - padding*2 - thumb
  const x = useRef(new Animated.Value(value ? travel : 0)).current;

  useEffect(() => {
    Animated.timing(x, {
      toValue: value ? travel : 0,
      duration: 160,
      useNativeDriver: true,
    }).start();
  }, [value, travel, x]);

  return (
    <Pressable
      onPress={() => onValueChange(!value)}
      style={[
        {
          width: s(46),
          height: vs(26),
          padding: s(2),
          borderRadius: vs(26) / 2,
          backgroundColor: value ? GREEN : OFF,
          justifyContent: "center",
        },
        style,
      ]}
    >
      <Animated.View
        style={{
          width: vs(22),
          height: vs(22),
          borderRadius: vs(22) / 2,
          backgroundColor: THUMB,
          transform: [{ translateX: x }],
        }}
      />
    </Pressable>
  );
};
