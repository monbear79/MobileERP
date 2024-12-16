import { Dimensions, Keyboard, KeyboardTypeOptions, Modal, NativeSyntheticEvent, Platform, StyleSheet, Text, TextInput, TextInputKeyPressEventData, TextInputProps, TouchableOpacity, View } from "react-native";
import React, { useEffect, useState, useRef } from 'react';
import { palette } from "@/theme/themes";

import CheckBox from "@react-native-community/checkbox";

// import { CScanner } from "../C-CustomScanner/CustomScanner";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faQrcode } from "@fortawesome/free-solid-svg-icons";
import CScreenScanner from "../C-CustomScanner/CustomScanner";
import Validator from "@/shared/utils/dataValidate";


class CCustomInputProps {
    label: string;
    showScanButton?: boolean;
    height?: number;
    editable?: boolean;
    showLockChecked?: boolean;
    titleLockChecked?: string;
    typeInput?: string;
    placeholder?:string;
    value?: string | number; 
    onChangeValue?: (text: string) => void; // Hàm để truyền giá trị về component cha
    onBlurValue?: (text: string) => void;
    secureTextEntry?: boolean;
    isNumber?:boolean;
    isFocus?: boolean;
    selectTextOnFocus?:boolean;
    focusable?: boolean;
    requestFocus?:boolean;
    colorText?:string;
    colorLabel?:string;
    keyboardType?:KeyboardTypeOptions
}

const CCustomInput: React.FC<CCustomInputProps> = ({
    titleLockChecked = '',
    label,
    showScanButton = false,
    height = 35,
    editable = true,
    showLockChecked = false,
    placeholder = '',
    value = '', // Nhận giá trị từ props
    onChangeValue, // Hàm truyền từ cha
    onBlurValue,
    typeInput = '',
    keyboardType = 'default',
    secureTextEntry = false,
    isNumber = false,
    isFocus = false,
    selectTextOnFocus = false,
    focusable = false,
    requestFocus = false,
    colorText = '',
    colorLabel = palette.DarkGreen,
}) => {
    const [isFocusInput, setIsFocusInput] = useState(false);
    const [lockChecked, setLockChecked] = useState(true);
    const [valueInput, setValueInput] = useState(null);
    const inputRef = useRef<TextInput>(null);
    const [showScanner, setShowScanner] = useState(false);
    const [showSoftInputOnFocus, setShowSoftInputOnFocus] = useState(false)
    const [showPassword, setShowPassword] = useState(false);
    const [editableRequest, setEditableRequest] = useState(editable)
    // Thêm state mới để kiểm soát việc blur
    const [isScanningMode, setIsScanningMode] = useState(false);
   

    const formatNumber = (num: string) => {
        // Loại bỏ dấu phẩy nếu có và chuyển thành số
        const cleanNum = num.replace(/,/g, '');
        // Format số với dấu phẩy
        return cleanNum.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    };

    // Hàm xử lý khi giá trị thay đổi
    const handleChangeText = (data: string) => {
        if (isNumber) {
            // Loại bỏ tất cả ký tự không phải số và dấu phẩy
            const sanitizedData = data.replace(/[^0-9,]/g, "");
            // Loại bỏ dấu phẩy để lưu giá trị thực
            const rawValue = sanitizedData.replace(/,/g, '');
            
            if (rawValue.length > 10) {
                return; // Không cho phép nhập thêm nếu đã đủ 10 số
            }
    
            // Format số với dấu phẩy để hiển thị
            const formattedValue = formatNumber(rawValue);
            
            setValueInput(formattedValue);
            if (onChangeValue) {
                // Truyền giá trị không có dấu phẩy cho parent component
                onChangeValue(rawValue);
            }
        } else {
            setValueInput(data);
            if (onChangeValue) {
                onChangeValue(data);
            }
        }
    };
    
    

    // Hàm xử lý khi mã được quét
    const handleScanComplete = (value, type) => {
        // Xử lý dữ liệu sau khi scan ở đây
        if(value){
            setShowScanner(false)
            setValueInput(value)
             // Bật trạng thái scanning để ngăn việc blur
            setIsScanningMode(true)
            onBlurValue(value)
        }
        
    };

    const callBackFocus = () => {
        
        setTimeout(() => {
            inputRef.current?.blur();
            inputRef.current?.focus();
          }, 100);
    }
    

    useEffect(() => {
        if (showLockChecked) {
            setLockChecked(true);
            
        } else {
  
            setLockChecked(false);
        }
        console.log(editableRequest)
    }, [showLockChecked]);

    useEffect(() => {
        setValueInput(value)
    }, [value])

    
    useEffect(() => {
        setEditableRequest(editable)
    },[editable])

    useEffect(() => {
        if(showLockChecked){
            if(lockChecked){
                setEditableRequest(false)
            }else if(!lockChecked){
                setEditableRequest(true)
     
            }   
        }
    
    }, [lockChecked])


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
        if(requestFocus){
            callBackFocus()
        }
    }, [requestFocus])
    

    return (
        
        <View style={styles.container}>
            <View style={styles.area}>
                <View style={styles.titleArea}>
                    {label && <Text style={[styles.title, {color:colorLabel}]}>{label}</Text>}
                    {showLockChecked && (
                        <TouchableOpacity onPress={() => setLockChecked(!lockChecked)}>
                            <View style={styles.checkboxArea}>
                                <CheckBox
                                    tintColors={{ true: palette.DarkGreen, false: palette.DarkGreen }}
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
                        secureTextEntry={typeInput === 'password' && !showPassword || secureTextEntry}
                        selectTextOnFocus={selectTextOnFocus}
                        focusable={focusable}
                        keyboardType={keyboardType}
                        showSoftInputOnFocus={false}
                        // editable={editable}
                       
                        style={[
                            colorText && {color: colorText },
                            showScanButton ? styles.inputBarcode : styles.inputOrder,
                            editableRequest === false || lockChecked ? styles.disableInput : null,
                            isFocusInput && styles.focusedInput,
                            isNumber ? {textAlign: 'right'} : {}
                        ]}
                        value={typeof valueInput === 'number' ? valueInput.toString() : valueInput} // Gán giá trị từ props
                        autoFocus={isFocus}
                        
                        editable={editableRequest}
                        placeholder={placeholder}
                        // focusable={isFocus}
                        // value={valueInput} // Gán giá trị từ props
                        onFocus={() => setIsFocusInput(true)}
                        onBlur={() => {
                            // Chỉ thực sự blur khi không ở chế độ scanning
                            if (!isScanningMode) {
                                setIsFocusInput(false);
                                if (onBlurValue) {
                                    onBlurValue(valueInput);
                                }
                            }
                            // Tắt chế độ scanning sau một khoảng thời gian ngắn
                            setTimeout(() => {
                                setIsScanningMode(false);
                            }, 300);
                        }}
                        onChangeText={handleChangeText} // Xử lý thay đổi giá trịas
                    />
                   
                   
     
                    {(showScanButton && !showScanner)  && (<TouchableOpacity
                    style={[styles.iconOrderArea, {height: height, width: height}]}
                    onPress={() => setShowScanner(true)} // Cập nhật state để hiển thị scanner khi bấm vào nút
                    >
                    <FontAwesomeIcon icon={faQrcode} size={height - 10} color="white" />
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
}

const styles = StyleSheet.create({
    container: {},
    area: {},
    title: {
        color: palette.DarkGreen,
        fontSize: 14,
        marginBottom: 2,
        fontWeight: 'bold',
    },
    orderArea: {
        flexDirection: "row",
        justifyContent: 'space-between',
        gap: 3
    },
    iconOrderArea: {
        height: 35,
        width: 35,
        backgroundColor: palette.DarkGreen,
        borderRadius: 3,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center'
    },
    inputOrder: {
        flex: 1,
        borderWidth: 0.5,
        borderRadius: 3,
        borderColor: palette.Gray_500,
        paddingLeft: 10,
        paddingRight: 10,
        paddingTop: 0,
        paddingBottom: 0
    },
    inputBarcode: {
        flex: 1,
        borderWidth: 0.5,
        borderRadius: 3,
        borderColor: palette.Gray_500,
        paddingLeft: 10,
        paddingRight: 10,
        paddingTop: 0,
        paddingBottom: 0
    },
    focusedInput: {
        borderColor: palette.DarkGreen,
        borderWidth: 1
    },
    disableInput: {
        borderColor: palette.Gray_500,
        backgroundColor: palette.Gray_300,
        borderWidth: 1
    },
    checkboxArea: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    textCheckbox: {
        fontSize: 14
    },
    titleArea: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    }
});

export default CCustomInput;