import { Dimensions, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import React, { useEffect, useState } from 'react'
import { palette } from "@/theme/themes";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faIcons, faQrcode } from "@fortawesome/free-solid-svg-icons";
import CheckBox from "@react-native-community/checkbox";

class CCustomInputProps {
    label: string;
    // typeInput: number; //1: input barcode,2 input type
    showScanButton?: boolean;
    height?: number;
    editable?: boolean;
    showLockChecked?: boolean;
    titleLockChecked?: string;
    value?: (text: string) => void;
    onBlurValue?: (Text: string) => void
}

const CCustomInput: React.FC<CCustomInputProps> = (
    { titleLockChecked = '',
        label,
        showScanButton = false,
        height = 35,
        editable = true,
        showLockChecked = false,
        value,
        onBlurValue

    }) => {
    const [isFocusInput, setIsFocusInput] = useState(false)
    const [lockChecked, setLockChecked] = useState(true)
    const [valueInput, setValueInput] = useState('')
    const [openScan, setOpenScan] = useState(true)

    useEffect(() => {
        if (showLockChecked) {
            setLockChecked(true)
        } else {
            setLockChecked(false)
        }
    }, [showLockChecked])

    const handleSetValue = (data) => {
        if (value) {
            value(data);
        }
    };

    const handleSetBlurValue = (data) => {
        if (onBlurValue) {
            onBlurValue(data);
        }
    };
    
    

    return (
        <View style={styles.container}>
            <View style={styles.area} >
                <View style={styles.titleArea}>
                    <Text style={styles.title}>{label}</Text>
                    {showLockChecked &&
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

                    }
                </View>

                <View style={[styles.orderArea, { height: height }]}>
                    <TextInput
                        keyboardType="numeric"
                        editable={editable && !lockChecked}
                        style={[
                            showScanButton == true ? styles.inputBarcode : styles.inputOrder,
                            editable == false || lockChecked == true ? styles.disableInput : null,
                            isFocusInput && styles.focusedInput
                        ]}

                        onFocus={() => setIsFocusInput(true)}
                        onBlur={(data) => {
                            setIsFocusInput(false);  // First action
                            handleSetBlurValue(valueInput);  // Second action
                        }}
                        onChangeText={(data) => 
                            {
                                handleSetValue(data);
                                setValueInput(data)
                            }}
                        />
                    {showScanButton &&
                        <TouchableOpacity style={[styles.iconOrderArea, { height: height }]}>
                            <FontAwesomeIcon
                                icon={faQrcode}
                                size={30}
                                color="white"
                            />
                        </TouchableOpacity>
                    }

                </View>
            </View >
        </View>
    )
}

const styles = StyleSheet.create({
    container: {

    },
    area: {
        // marginBottom: 15
    },

    title: {
        color: palette.DarkGreen,
        fontSize: 14,
        marginBottom: 2,
        fontWeight: 'bold'
    },

    textShipping: {
        color: palette.Gray_600,
        // fontSize: 18
    },

    orderArea: {
        // width: '100%',
        flexDirection: "row",
        // height: 45,
        // gap: 10,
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
        // fontSize: 16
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
})

export default CCustomInput