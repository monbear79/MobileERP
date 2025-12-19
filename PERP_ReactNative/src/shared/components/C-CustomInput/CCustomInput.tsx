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
  ReturnKeyTypeOptions,
  TextInputSubmitEditingEventData,
} from "react-native";
import React, { useEffect, useState, useRef, useCallback } from "react";
import { palette } from "@/theme/themes";

import CheckBox from "@react-native-community/checkbox";

// import { CScanner } from "../C-CustomScanner/CustomScanner";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faQrcode, faTimes } from "@fortawesome/free-solid-svg-icons";
import CScreenScanner from "../C-CustomScanner/CustomScanner";
import { debounce } from "lodash";

class CCustomInputProps {
  label: string;
  showScanButton?: boolean;
  showClearButton?: boolean; // Thêm prop để hiển thị nút clear
  height?: number;
  editable?: boolean;
  showLockChecked?: boolean;
  titleLockChecked?: string;
  typeInput?: string;
  placeholder?: string;
  value?: string | number;
  onChangeValue?: (text: string) => void; // Hàm để truyền giá trị về component cha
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
  preventBlur?: boolean; // Thêm prop để ngăn blur từ bên ngoai
  onScanButtonPress?: () => {
    canProceed: boolean;
    showScanner?: boolean;
    editable?: boolean;

  }; // Updated prop
  textAlign?: 'left' | 'center' | 'right'; // Add this line
   returnKeyType?: ReturnKeyTypeOptions;
  blurOnSubmit?: boolean;
  onSubmitEditing?: (e: NativeSyntheticEvent<TextInputSubmitEditingEventData>) => void;
  onKeyPress?: (e: NativeSyntheticEvent<TextInputKeyPressEventData>) => void;
}

const CCustomInput: React.FC<CCustomInputProps> = ({
  titleLockChecked = "",
  label,
  showScanButton = false,
  showClearButton = false, // Mặc định không hiển thị nút clear
  height = 35,
  editable = true,
  showLockChecked = false,
  placeholder = "",
  value = "", // Nhận giá trị từ props
  onChangeValue, // Hàm truyền từ cha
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
  preventBlur = false, // Mặc định không ngăn blur
  onScanButtonPress, // New prop
  textAlign,
  returnKeyType,
  blurOnSubmit,
  onSubmitEditing,
  onKeyPress,

}) => {
  const [isFocusInput, setIsFocusInput] = useState(false);
  const [lockChecked, setLockChecked] = useState(true);
  const [valueInput, setValueInput] = useState(null);
  const inputRef = useRef<TextInput>(null);
  const [showScanner, setShowScanner] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [editableRequest, setEditableRequest] = useState(editable);

  //#region Function
  // Sử dụng useCallback và debounce để tối ưu performance
  const debouncedChangeValue = useCallback(
    debounce((text: string) => {
      onChangeValue?.(text);
    }, 100), // Delay 100ms
    [onChangeValue]
  );

  const formatNumber = useCallback((num: string) => {
    const cleanNum = num.replace(/,/g, "");
    return cleanNum.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }, []);
  // Gọi thẳng onChangeValue (không debounce) rồi bắn onSubmitEditing, có strip CR/LF
const submitNow = useCallback((raw: string) => {
  const cleaned = String(raw ?? "").replace(/[\r\n]+/g, "");
  setValueInput(cleaned);

  // đẩy lên cha NGAY để cha đọc state đúng giá trị
  if (onChangeValue) onChangeValue(cleaned);
  // hủy mọi debounce đang chờ
  (debouncedChangeValue as any)?.cancel?.();

  // mô phỏng Enter
  onSubmitEditing?.({ nativeEvent: { text: cleaned } } as any);
}, [onChangeValue, onSubmitEditing, debouncedChangeValue]);

  // Xử lý thay đổi text hiệu quả
const handleChangeText = useCallback((text: string) => {
  // Nếu scanner bơm CR/LF → auto-enter ngay
  if (/\r|\n/.test(text)) {
    submitNow(text);
    return; // kết thúc sớm, tránh ghi thêm state debounce
  }

  let processedText = text;

  if (isNumber) {
    processedText = text.replace(/[^0-9]/g, "");
    if (processedText.length > 10) processedText = processedText.slice(0, 10);
    const formattedText = formatNumber(processedText);
    setValueInput(formattedText);
    debouncedChangeValue(processedText);
  } else {
    setValueInput(text);
    debouncedChangeValue(text);
  }
}, [isNumber, formatNumber, debouncedChangeValue, submitNow]);


  // Hàm xử lý clear text
  const handleClearText = useCallback(() => {
    setValueInput("");
    onChangeValue?.("");
    inputRef.current?.focus(); // Giữ focus sau khi clear
  }, [onChangeValue]);

  const handleScanComplete = useCallback((value: string) => {
  if (!value) return;
  setShowScanner(false);

  // ĐẨY GIÁ TRỊ + ENTER NGAY (strip CR/LF bên trong)
  submitNow(value);

  // Nếu luồng nào vẫn cần blur (ví dụ replace step 1) thì vẫn giữ onBlurValue
  requestAnimationFrame(() => {
    setIsFocusInput(false);
    onBlurValue?.(String(value).replace(/[\r\n]+/g, ""));
  });
}, [submitNow, onBlurValue]);


  const callBackFocus = () => {
    setTimeout(() => {
      inputRef.current?.blur();
      inputRef.current?.focus();
    }, 100);
  };

  const handleInputBlur = useCallback(() => {
    if (preventBlur) {
      // Ngăn blur khi button bên ngoài được nhấn
      inputRef.current?.focus(); // Giữ focus
    } else {
      setIsFocusInput(false);
      if (onBlurValue && valueInput !== null) {
        onBlurValue(valueInput);
      }
    }
  }, [preventBlur, onBlurValue, valueInput]);

  const handleButtonPress = useCallback((action: () => void) => {
    Keyboard.dismiss(); // Ẩn bàn phím nếu cần
    action();
  }, []);

  const handleScanButton = useCallback(() => {
    if (onScanButtonPress) {
      const result = onScanButtonPress();
      if (result.canProceed) {
        if (result.showScanner) {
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
      // Default behavior if no onScanButtonPress is provided
      setShowScanner(true);
    }
  }, [onScanButtonPress]);

  //#endregion

  //#region effect

  // Cleanup debounce khi component unmount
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

  // useEffect(() => {
  //     const fetchShowKeyboard = async() => {
  //         if(isFocus){
  //             await setShowSoftInputOnFocus(false)
  //         }
  //         setShowSoftInputOnFocus(true)
  //     }

  //     fetchShowKeyboard()
  // }, [1])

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

  //#endregion

  // Kiểm tra có nên hiển thị nút clear hay không
  const shouldShowClearButton =
    showClearButton &&
    valueInput &&
    String(valueInput).length > 0 &&
    editableRequest;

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
          <TextInput
            ref={inputRef}
            secureTextEntry={
              (typeInput === "password" && !showPassword) || secureTextEntry
            }
            multiline={false}               
            selectTextOnFocus={selectTextOnFocus}
            focusable={focusable}
            keyboardType={keyboardType}
            showSoftInputOnFocus={showSoftInputOnFocus}
            // editable={editable}

            style={[
              colorText && { color: colorText },
              showScanButton || shouldShowClearButton
                ? styles.inputBarcode
                : styles.inputOrder,
              editableRequest === false || lockChecked
                ? styles.disableInput
                : null,
              isFocusInput && styles.focusedInput,
              { textAlign: (textAlign ?? (isNumber ? "right" : "left")) as any },
              // Thêm padding right khi có nút clear để text không bị che
              shouldShowClearButton && !showScanButton
                ? { paddingRight: height + 5 }
                : {},
            ]}
            value={
              typeof valueInput === "number"
                ? valueInput.toString()
                : valueInput
            } // Gán giá trị từ props
            autoFocus={isFocus}
            // Sử dụng native driver để tăng performance
            underlineColorAndroid="transparent"
            // Tắt auto correct để giảm overhead
            // Sử dụng native performance
            autoCorrect={false}
            {...(Platform.OS === "android" && {
              textAlignVertical: "center",
            })}
            editable={editableRequest}
            placeholder={placeholder}
            onFocus={() => setIsFocusInput(true)}
            onBlur={handleInputBlur}
            onChangeText={handleChangeText} // Xử lý thay đổi giá trị
            returnKeyType={returnKeyType}
            blurOnSubmit={blurOnSubmit}
            onSubmitEditing={onSubmitEditing}
            onKeyPress={onKeyPress}
          />

          {/* Nút Clear */}
          {shouldShowClearButton && !showScanButton && (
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

          {showScanButton && !showScanner && (
            <TouchableOpacity
              style={[styles.iconOrderArea, { height: height, width: height }]}
              onPressIn={() => handleButtonPress(handleScanButton)} // Updated to use new handler // Cập nhật state để hiển thị scanner khi bấm vào nút
            >
              <FontAwesomeIcon
                icon={faQrcode}
                size={height - 10}
                color="white"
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
  iconOrderArea: {
    height: 35,
    width: 35,
    backgroundColor: palette.DarkGreen,
    borderRadius: 3,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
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
    paddingRight: 10,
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
