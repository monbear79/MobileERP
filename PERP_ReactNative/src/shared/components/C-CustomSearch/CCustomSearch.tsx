import { palette } from '@/theme/themes';
import React, { useEffect, useState } from 'react'
import { Dimensions, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
class CCustomSearchProps{
    height?: number
    placeholder?: string 
    onBlurValue?: (text: string) => void;
    value?: string;
    onChangeValue?: (text: string) => void; // Hàm để truyền giá trị về component cha
}

const CCustomSearch: React.FC<CCustomSearchProps> = ({height = 35, placeholder = '', onBlurValue, onChangeValue , value = ''}) => {
    const [isFocusInput, setIsFocusInput] = useState(false)
    const [valueInput, setValueInput] = useState('')
    
      // Hàm xử lý khi giá trị thay đổi
      const handleChangeText = (data: string) => {
        setValueInput(data)
        if (onChangeValue) {
            onChangeValue(data);
        }
    };

    useEffect(() => {
        setValueInput(value)
    }, [value])
    
    return(
        <View style={styles.container}>
            <TextInput
                style={[
                    {height: height},
                    styles.input,
                    isFocusInput && styles.focusedInput
                ]}
                
                placeholder={placeholder}
                onFocus={() => setIsFocusInput(true)}
                onBlur={() => {
                    setIsFocusInput(false);
                    if (onBlurValue) {
                        onBlurValue(valueInput);
                    }
                }}
                onChangeText={handleChangeText}
                // autoFocus={true}
            />
        </View>
    )
}

const styles = StyleSheet.create({
    container:{
        width: '100%',
        alignItems:'center',
        justifyContent: 'center',
        flexDirection: 'row'
    },
    focusedInput: {
        borderColor: palette.DarkGreen,
        borderWidth: 1
    },
    input:{
        width: '100%',
        borderWidth: 0.5,
        borderRadius: 3,
        borderColor: palette.Gray_500,
        paddingLeft: 10,
        paddingRight: 10,
        paddingTop: 0,
        paddingBottom: 0
    }
})


export default CCustomSearch