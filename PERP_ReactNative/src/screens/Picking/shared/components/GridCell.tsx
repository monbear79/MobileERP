import React from "react";
import { TouchableOpacity, Text, View } from "react-native";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faChevronDown, faChevronLeft, faChevronRight } from "@fortawesome/free-solid-svg-icons";

type Props = {
  id: string;
  label: string;
  disabled: boolean;
  style: any;
  labelStyle: any;
  showIcon: boolean;
  iconType: "down" | "left" | "right";
  iconColor: string;
  onPress: () => void;
};


const GridCell = ({
  label,
  disabled,
  style,
  labelStyle,
  showIcon,
  iconType,
  iconColor,
  onPress,
}: Props) => {
  const icon =
    iconType === "down"
      ? faChevronDown
      : iconType === "left"
      ? faChevronLeft
      : faChevronRight;

  return (
    <TouchableOpacity
      disabled={disabled}
      activeOpacity={disabled ? 1 : 0.8}
      onPress={onPress}
      style={style}
    >
      <Text style={labelStyle} numberOfLines={2}>
        {label}
      </Text>

      {showIcon && (
        <View style={{ marginTop: 6 }}>
          <FontAwesomeIcon icon={icon} size={18} color={iconColor} />
        </View>
      )}
    </TouchableOpacity>
  );
};


export default React.memo(GridCell, (prev, next) => {
  return (
    prev.label === next.label &&
    prev.disabled === next.disabled &&
    prev.iconType === next.iconType &&
    prev.iconColor === next.iconColor &&
    prev.showIcon === next.showIcon &&
    prev.style === next.style &&
    prev.labelStyle === next.labelStyle
  );
});
