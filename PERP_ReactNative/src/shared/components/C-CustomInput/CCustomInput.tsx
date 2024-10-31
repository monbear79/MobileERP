import { Dimensions, KeyboardTypeOptions, NativeSyntheticEvent, StyleSheet, Text, TextInput, TextInputKeyPressEventData, TouchableOpacity, View } from "react-native";
import React, { useEffect, useState, useRef } from 'react';
import { palette } from "@/theme/themes";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faQrcode } from "@fortawesome/free-solid-svg-icons";
import CheckBox from "@react-native-community/checkbox";

class CCustomInputProps {
    label: string;
    showScanButton?: boolean;
    height?: number;
    editable?: boolean;
    showLockChecked?: boolean;
    titleLockChecked?: string;
    typeInput?: KeyboardTypeOptions;
    value?: string; // Thay đổi kiểu value thành string
    onChangeValue?: (text: string) => void; // Hàm để truyền giá trị về component cha
    onBlurValue?: (text: string) => void;
    secureTextEntry?: boolean;
    isFocus?: boolean;
    isNumber?:boolean;
}

const CCustomInput: React.FC<CCustomInputProps> = ({
    titleLockChecked = '',
    label,
    showScanButton = false,
    height = 35,
    editable = true,
    showLockChecked = false,
    value = '', // Nhận giá trị từ props
    onChangeValue, // Hàm truyền từ cha
    onBlurValue,
    typeInput = 'default',
    secureTextEntry = false,
    isFocus = false,
    isNumber = false
    
}) => {
    const [isFocusInput, setIsFocusInput] = useState(false);
    const [lockChecked, setLockChecked] = useState(true);
    const [valueInput, setValueInput] = useState('')
    const inputRef = useRef<TextInput>(null)

    // Hàm xử lý khi giá trị thay đổi
    const handleChangeText = (data: string) => {
        if (isNumber) {
            if (/^\d*$/.test(data)) {  // Chỉ cho phép số nguyên
                setValueInput(data);
                if (onChangeValue) {
                    onChangeValue(data);
                }
            }
        } else {
            setValueInput(data);
            if (onChangeValue) {
                onChangeValue(data);
            }
        }
    };

    useEffect(() => {
        if (showLockChecked) {
            setLockChecked(true);
        } else {
            setLockChecked(false);
        }
    }, [showLockChecked]);

    useEffect(() => {
        setValueInput(value)
    }, [value])

    useEffect(() => {
        if (isFocus) {
            inputRef.current?.focus(); // Sử dụng optional chaining để tránh lỗi khi ref không được gán
        }
    }, [isFocus])

    return (
        <View style={styles.container}>
            <View style={styles.area}>
                <View style={styles.titleArea}>
                    <Text style={styles.title}>{label}</Text>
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
                        secureTextEntry={secureTextEntry}
                        keyboardType={typeInput}
                        
                        editable={editable && !lockChecked}
                        style={[
                            showScanButton ? styles.inputBarcode : styles.inputOrder,
                            editable === false || lockChecked ? styles.disableInput : null,
                            isFocusInput && styles.focusedInput,
                            typeInput == 'numeric' ? {textAlign: 'right'} : {}
                        ]}
                        autoFocus={isFocus}
                        // value={valueInput} // Gán giá trị từ props
                        value={typeof valueInput === 'number' ? valueInput : valueInput || ''} // Gán giá trị từ props
                        onFocus={() => setIsFocusInput(true)}
                        onBlur={() => {
                            setIsFocusInput(false);
                            if (onBlurValue) {
                                onBlurValue(valueInput); // Gọi hàm khi blur
                            }
                        }}
                        onChangeText={handleChangeText} // Xử lý thay đổi giá trị
                    />
                    {showScanButton && (
                        <TouchableOpacity style={[styles.iconOrderArea, { height: height }]}>
                            <FontAwesomeIcon
                                icon={faQrcode}
                                size={30}
                                color="white"
                            />
                        </TouchableOpacity>
                    )}
                </View>
            </View>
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
        fontWeight: 'bold'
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
        alignItems: 'center'
    }
});

export default CCustomInput;
