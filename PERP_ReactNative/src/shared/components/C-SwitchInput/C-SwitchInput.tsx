// Toggle.tsx
import React, { useEffect, useRef, useCallback } from "react";
import { Animated, Pressable, ViewStyle, Keyboard, Platform } from "react-native";
import { s, vs } from "@/shared/utils/scale";

const GREEN = "#1A6634";
const OFF = "#B8D7D0";
const THUMB = "#EEF3F2";

export const Toggle: React.FC<{
  value: boolean;
  onValueChange: (v: boolean) => void;
  style?: ViewStyle;
  /** Tắt kích hoạt bằng phím Enter/Return */
  ignoreEnter?: boolean;
}> = ({ value, onValueChange, style, ignoreEnter = true }) => {
  const travel = s(46) - s(2) * 2 - vs(22);
  const x = useRef(new Animated.Value(value ? travel : 0)).current;

  useEffect(() => {
    Animated.timing(x, {
      toValue: value ? travel : 0,
      duration: 160,
      useNativeDriver: true,
    }).start();
  }, [value, travel, x]);

  // Chặn Enter (web + Android RN >=0.72 hỗ trợ onKeyDown ở Pressable)
  const handleKeyDown = useCallback((e: any) => {
    if (!ignoreEnter) return;
    const key = e?.nativeEvent?.key ?? e?.key;
    const code = e?.nativeEvent?.code ?? e?.code;
    const keyCode = e?.nativeEvent?.keyCode ?? e?.keyCode;

    if (key === "Enter" || code === "Enter" || keyCode === 13) {
      e.preventDefault?.();
      e.stopPropagation?.();
      // không đổi trạng thái
    }
  }, [ignoreEnter]);

  const handlePress = useCallback((e?: any) => {
    // Nếu vẫn có sự kiện phím lọt vào onPress (tuỳ nền tảng), chặn thêm lần nữa
    if (ignoreEnter) {
      const key = e?.nativeEvent?.key ?? e?.key;
      const code = e?.nativeEvent?.code ?? e?.code;
      const keyCode = e?.nativeEvent?.keyCode ?? e?.keyCode;
      if (key === "Enter" || code === "Enter" || keyCode === 13) return;
    }
    onValueChange(!value);
  }, [ignoreEnter, onValueChange, value]);

  return (
    <Pressable
      onPress={handlePress}
      // ⬇️ Quan trọng: đừng cho focus bằng bàn phím → Enter sẽ không kích hoạt
      focusable={false}                // Android/TV: chặn focus từ keyboard/D-pad
      accessible={false}               // Loại khỏi accessibility tree (nếu cần giữ thì bỏ dòng này)
      // @ts-ignore (RN Web)
      tabIndex={-1}                    // Web: không thể tab đến → Enter không bắn
      onKeyDown={handleKeyDown}        // Web + Android mới
      // (tuỳ chọn) tránh âm thanh click trên Android TV
      android_disableSound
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
