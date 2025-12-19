// CCustomInputForCartRepairing.tsx  (đã chỉnh)
import {
  Dimensions,
  Keyboard,
  KeyboardTypeOptions,
  Modal,
  NativeSyntheticEvent,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TextInputKeyPressEventData,
  TextInputProps,
  TouchableOpacity,
  View,
} from "react-native";
import React, { useEffect, useState, useRef, useCallback } from "react";
import { palette } from "@/theme/themes";
import CheckBox from "@react-native-community/checkbox";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faQrcode, faTimes, faCamera } from "@fortawesome/free-solid-svg-icons";
import CScreenScanner from "../C-CustomScanner/CustomScanner";
import { debounce } from "lodash";

class CCustomInputProps {
  label: string;
  showScanButton?: boolean;
  showClearButton?: boolean;
  height?: number;
  editable?: boolean;
  showLockChecked?: boolean;
  titleLockChecked?: string;
  typeInput?: string;
  placeholder?: string;
  value?: string | number;
  onChangeValue?: (text: string) => void;
  onBlurValue?: (text: string) => void;
  secureTextEntry?: boolean;
  showSoftInputOnFocus?: boolean;
  isNumber?: boolean;
  isFocus?: boolean;
  selectTextOnFocus?: boolean;
  focusable?: boolean;
  requestFocus?: boolean;
  colorText?: string;
  colorLabel?: string;
  keyboardType?: KeyboardTypeOptions;
  preventBlur?: boolean;
  showCameraIcon?: boolean;
  onScanButtonPress?: () => {
    canProceed: boolean;
    showScanner?: boolean;
    editable?: boolean;
  };
  onQRButtonPress?: (isEditable: boolean) => void; // New callback prop
}

const CCustomInput: React.FC<CCustomInputProps> = ({
  titleLockChecked = "",
  label,
  showScanButton = false,
  showClearButton = false,
  height = 35,
  editable = true,
  showLockChecked = false,
  placeholder = "",
  value = "",
  onChangeValue,
  onBlurValue,
  typeInput = "",
  keyboardType = "default",
  secureTextEntry = false,
  isNumber = false,
  isFocus = false,
  selectTextOnFocus = false,
  focusable = false,
  requestFocus = false,
  showSoftInputOnFocus = true,
  colorText = "",
  colorLabel = palette.DarkGreen,
  preventBlur = false,
  showCameraIcon = false,
  onScanButtonPress,
  onQRButtonPress, // New prop
}) => {
  const [isFocusInput, setIsFocusInput] = useState(false);
  const [lockChecked, setLockChecked] = useState(true);
  const [valueInput, setValueInput] = useState(null);
  const inputRef = useRef<TextInput>(null);
  const [showScanner, setShowScanner] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [editableRequest, setEditableRequest] = useState(editable);

  const debouncedChangeValue = useCallback(
    debounce((text: string) => {
      onChangeValue?.(text);
    }, 100),
    [onChangeValue]
  );

  const formatNumber = useCallback((num: string) => {
    const cleanNum = num.replace(/,/g, "");
    return cleanNum.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }, []);

  const handleChangeText = useCallback(
    (text: string) => {
      let processedText = text;
      if (isNumber) {
        processedText = text.replace(/[^0-9]/g, "");
        if (processedText.length > 10) {
          processedText = processedText.slice(0, 10);
        }
        const formattedText = formatNumber(processedText);
        setValueInput(formattedText);
        debouncedChangeValue(processedText);
      } else {
        setValueInput(text);
        debouncedChangeValue(text);
      }
    },
    [isNumber, formatNumber, debouncedChangeValue]
  );

  const handleClearText = useCallback(() => {
    setValueInput("");
    onChangeValue?.("");
    inputRef.current?.focus();
  }, [onChangeValue]);

  const handleScanComplete = useCallback(
    (value: string) => {
      if (value) {
        setValueInput(value);
        setShowScanner(false);
        // gọi onBlurValue để parent xử lý (giống trước)
        // nếu bạn muốn auto-focus lại input sau scan, uncomment dòng focus bên dưới
        // setTimeout(() => inputRef.current?.focus(), 50);
        requestAnimationFrame(() => {
          setIsFocusInput(false);
          onBlurValue?.(value);
        });
      }
    },
    [onBlurValue]
  );

  const callBackFocus = () => {
    setTimeout(() => {
      inputRef.current?.blur();
      inputRef.current?.focus();
    }, 100);
  };

  const handleInputBlur = useCallback(() => {
    if (preventBlur) {
      inputRef.current?.focus();
    } else {
      setIsFocusInput(false);
      if (onBlurValue && valueInput !== null) {
        onBlurValue(valueInput);
      }
    }
  }, [preventBlur, onBlurValue, valueInput]);

  // === thay đổi chính: không dismiss keyboard toàn cục trong handleButtonPress ===
  const handleButtonPress = useCallback((action: () => void) => {
    // Trước đây có Keyboard.dismiss() -> gây blur ngay khi bấm button.
    // Bỏ đi để không làm mất focus input khi chỉ muốn mở scanner hoặc toggle QR.
    action();
  }, []);

  const handleScanButton = useCallback(() => {
    if (onScanButtonPress) {
      const result = onScanButtonPress();
      if (result.canProceed) {
        if (result.showScanner) {
          // nếu muốn đóng keyboard trước khi mở scanner modal, có thể làm sau:
          // Keyboard.dismiss();
          setShowScanner(true);
        }
        if (result.editable !== undefined) {
          setEditableRequest(result.editable);
          if (result.editable) {
            inputRef.current?.focus();
          }
        }
      }
    } else {
      // mặc định: mở scanner mà không dismiss keyboard — tránh blur
      setShowScanner(true);
    }
  }, [onScanButtonPress]);

  const handleQRToggle = useCallback(() => {
    setEditableRequest(!editableRequest);
    onQRButtonPress?.(!editableRequest); // Call the callback with the new editable state
    setValueInput("");
    callBackFocus();
  }, [editableRequest, onQRButtonPress]);

  useEffect(() => {
    return () => {
      debouncedChangeValue.cancel();
    };
  }, [debouncedChangeValue]);

  useEffect(() => {
    if (showLockChecked) {
      setLockChecked(true);
    } else {
      setLockChecked(false);
    }
  }, [showLockChecked]);

  useEffect(() => {
    setValueInput(value);
  }, [value]);

  useEffect(() => {
    setEditableRequest(editable);
  }, [editable]);

  useEffect(() => {
    if (showLockChecked) {
      if (lockChecked) {
        setEditableRequest(false);
      } else if (!lockChecked) {
        setEditableRequest(true);
      }
    }
  }, [lockChecked]);

  useEffect(() => {
    if (requestFocus) {
      callBackFocus();
    }
  }, [requestFocus]);

  useEffect(() => {
    if (isFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isFocus]);

  const shouldShowClearButton =
    showClearButton &&
    valueInput &&
    String(valueInput).length > 0 &&
    editableRequest;

  const isQRButtonDisabled = editable;

  return (
    <View style={styles.container}>
      <View style={styles.area}>
        <View style={styles.titleArea}>
          {label && (
            <Text style={[styles.title, { color: colorLabel }]}>{label}</Text>
          )}
          {showLockChecked && (
            <TouchableOpacity onPress={() => setLockChecked(!lockChecked)}>
              <View style={styles.checkboxArea}>
                <CheckBox
                  tintColors={{
                    true: palette.DarkGreen,
                    false: palette.DarkGreen,
                  }}
                  disabled={false}
                  value={lockChecked}
                  onValueChange={(newValue) => setLockChecked(newValue)}
                />
                <Text style={styles.textCheckbox}>{titleLockChecked}</Text>
              </View>
            </TouchableOpacity>
          )}
        </View>

        <View style={[styles.orderArea, { height: height }]}>
          <View style={styles.inputContainer}>
            <TextInput
              ref={inputRef}
              secureTextEntry={
                (typeInput === "password" && !showPassword) || secureTextEntry
              }
              selectTextOnFocus={selectTextOnFocus}
              focusable={focusable}
              keyboardType={keyboardType}
              showSoftInputOnFocus={showSoftInputOnFocus}
              style={[
                colorText && { color: colorText },
                showCameraIcon || shouldShowClearButton
                  ? styles.inputBarcode
                  : styles.inputOrder,
                editableRequest === false || lockChecked
                  ? styles.disableInput
                  : null,
                isFocusInput && styles.focusedInput,
                isNumber ? { textAlign: "right" } : {},
                (showCameraIcon || shouldShowClearButton) && {
                  paddingRight: height + 5,
                },
              ]}
              value={
                typeof valueInput === "number"
                  ? valueInput.toString()
                  : valueInput
              }
              autoFocus={isFocus}
              underlineColorAndroid="transparent"
              autoCorrect={false}
              {...(Platform.OS === "android" && {
                textAlignVertical: "center",
              })}
              editable={editableRequest}
              placeholder={placeholder}
              onFocus={() => setIsFocusInput(true)}
              onBlur={handleInputBlur}
              onChangeText={handleChangeText}
            />

            {showCameraIcon && editableRequest && (
              <TouchableOpacity
                style={[
                  styles.iconButtonArea,
                  { height: height - 4, width: height - 4 },
                ]}
                // đổi onPressIn -> onPress
                onPress={() => handleButtonPress(handleScanButton)}
              >
                <FontAwesomeIcon
                  icon={faCamera}
                  size={(height - 4) / 2}
                  color={palette.DarkGreen}
                />
              </TouchableOpacity>
            )}

            {shouldShowClearButton && !showCameraIcon && (
              <TouchableOpacity
                style={[
                  styles.clearButtonArea,
                  { height: height - 4, width: height - 4 },
                ]}
                onPress={handleClearText}
              >
                <FontAwesomeIcon
                  icon={faTimes}
                  size={(height - 4) / 2}
                  color={palette.Gray_500}
                />
              </TouchableOpacity>
            )}
          </View>

          {showScanButton && (
            <TouchableOpacity
              style={[
                styles.iconOrderArea,
                { height: height, width: height },
                isQRButtonDisabled && styles.disabledButton,
              ]}
              // đổi onPressIn -> onPress
              onPress={() =>
                !isQRButtonDisabled && handleButtonPress(handleQRToggle)
              }
              disabled={isQRButtonDisabled}
            >
              <FontAwesomeIcon
                icon={faQrcode}
                size={height - 10}
                color={isQRButtonDisabled ? palette.Gray_500 : "white"}
              />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {showScanner && (
        <View style={StyleSheet.absoluteFill}>
          <CScreenScanner
            visible={showScanner}
            onClose={() => setShowScanner(false)}
            onScanComplete={handleScanComplete}
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {},
  area: {},
  title: {
    color: palette.DarkGreen,
    fontSize: 14,
    marginBottom: 2,
    fontWeight: "bold",
  },
  orderArea: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 3,
  },
  inputContainer: {
    flex: 1,
    position: "relative",
  },
  iconOrderArea: {
    height: 35,
    width: 35,
    backgroundColor: palette.DarkGreen,
    borderRadius: 3,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  disabledButton: {
    backgroundColor: palette.Gray_300,
  },
  iconButtonArea: {
    position: "absolute",
    right: 5,
    top: 2,
    backgroundColor: "transparent",
    borderRadius: 50,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },
  clearButtonArea: {
    position: "absolute",
    right: 5,
    top: 2,
    backgroundColor: "transparent",
    borderRadius: 50,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },
  inputOrder: {
    flex: 1,
    borderWidth: 0.5,
    borderRadius: 3,
    borderColor: palette.Gray_500,
    paddingLeft: 10,
    paddingRight: 10,
    paddingTop: 0,
    paddingBottom: 0,
  },
  inputBarcode: {
    flex: 1,
    borderWidth: 0.5,
    borderRadius: 3,
    borderColor: palette.Gray_500,
    paddingLeft: 10,
    paddingRight: 40,
    paddingTop: 0,
    paddingBottom: 0,
  },
  focusedInput: {
    borderColor: palette.DarkGreen,
    borderWidth: 1,
  },
  disableInput: {
    borderColor: palette.Gray_500,
    backgroundColor: palette.Gray_300,
    borderWidth: 1,
  },
  checkboxArea: {
    flexDirection: "row",
    alignItems: "center",
  },
  textCheckbox: {
    fontSize: 14,
  },
  titleArea: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
});

export default React.memo(CCustomInput);
