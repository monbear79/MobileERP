import { Button, Dimensions, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import React, { useEffect, useState } from 'react'
import DatePicker from 'react-native-date-picker'
import { palette } from "@/theme/themes";
import CheckBox from "@react-native-community/checkbox";

class CCustomDatePickerProps {
    label?: string;
    titleLockChecked?: string;
    showLockChecked?: boolean;
    initialDate?: Date; // Thêm prop để nhận giá trị ngày từ bên ngoài
    onChangeValue?: (value: string) => void;
    resetDate?: boolean;
}

const CCustomDatePicker: React.FC<CCustomDatePickerProps> = ({ 
    label = '', 
    showLockChecked = false, 
    titleLockChecked = '', 
    initialDate, // Nhận initialDate từ prop
    onChangeValue ,
    resetDate 
}) => {
    const [lockChecked, setLockChecked] = useState(true);
    const [currentDate, setCurrentDate] = useState(initialDate || new Date()); // Sử dụng initialDate hoặc ngày hiện tại
    const [open, setOpen] = useState(false);
    const [dateSelected, setDateSelected] = useState(
        initialDate instanceof Date ? initialDate.toISOString() : ''
    );
    

    // Hàm để điều chỉnh múi giờ Việt Nam
    const adjustToVietnamTime = (date) => {
        const utcOffset = 7 * 60; // UTC+7 (tính bằng phút)
        const localDate = new Date(date);
        return new Date(localDate.getTime() + utcOffset * 60 * 1000);
    };

    const convertIsoToDate = (isoDateString): string => {
        if (!isoDateString) {
            return `dd/mm/yyyy`;
        }
        // Tạo đối tượng Date từ chuỗi ISO
        const date = new Date(isoDateString);

        // Lấy ngày, tháng và năm
        const day = String(date.getDate()).padStart(2, '0'); // Ngày
        const month = String(date.getMonth() + 1).padStart(2, '0'); // Tháng (cộng 1 vì tháng bắt đầu từ 0)
        const year = date.getFullYear(); // Năm

        // Chuyển đổi sang định dạng dd/mm/yyyy
        return `${day}/${month}/${year}`;
    };

    useEffect(() => {
        // Kiểm tra và cập nhật currentDate và dateSelected khi initialDate thay đổi
        if (initialDate instanceof Date) {
            setCurrentDate(initialDate);
            setDateSelected(initialDate.toISOString()); // Cập nhật dateSelected nếu có initialDate
        } else {
            setCurrentDate(new Date()); // Nếu không có initialDate, sử dụng ngày hiện tại
            setDateSelected(''); // Đặt về chuỗi rỗng
        }
    }, [initialDate]); // Chỉ chạy khi initialDate thay đổi
    

    useEffect(() => {
        setCurrentDate(new Date());
        setDateSelected('');
        onChangeValue && onChangeValue('');

    }, [resetDate]);
    

    return (
        <View>
            <TouchableOpacity onPress={() => setLockChecked(!lockChecked)} style={styles.titleArea}>
                <Text style={styles.title}>{label}</Text>
                {showLockChecked && 
                    <View style={styles.checkboxArea}>
                        <CheckBox
                            tintColors={{ true: palette.DarkGreen, false: palette.DarkGreen }}
                            disabled={false}
                            value={lockChecked}
                            onValueChange={(newValue) => setLockChecked(newValue)}
                        />
                        <Text style={styles.textCheckbox}>{titleLockChecked}</Text>
                    </View>
                }
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setOpen(true)} 
                style={[
                    styles.textDate, 
                    { pointerEvents: lockChecked ? 'none' : 'auto' }
                ]}
            >
                <Text>{convertIsoToDate(dateSelected)}</Text>
            </TouchableOpacity>
            
            <DatePicker
                modal
                mode='date'
                open={open}
                date={currentDate}
                onConfirm={(selectedDate) => {
                    setOpen(false);
                    setCurrentDate(selectedDate); // Cập nhật date
                    setDateSelected(selectedDate.toISOString());
                    onChangeValue && onChangeValue(selectedDate.toISOString());
                }}
                onCancel={() => {
                    setOpen(false);
                }}
                locale="vi"
                title="Chọn ngày"
                confirmText="Xác nhận"
                cancelText="Hủy"
                
            />
        </View>
    );
};


const styles = StyleSheet.create({
    head: {

    },

    area:{
        // marginBottom: 15
    },
    
    title:{
        color: palette.DarkGreen,
        fontSize: 14,
        marginBottom: 2,
        fontWeight: 'bold'
    },

    textShipping:{
        color: palette.Gray_600,
        // fontSize: 18
    },
    checkboxArea:{
        flexDirection:'row',
        alignItems:'center'
    },

    textCheckbox:{
        fontSize: 14
    },

    titleArea:{
        flexDirection: 'row',
        justifyContent:'space-between',
        alignItems:'center'
    },

    textDate:{
        padding: 5,
        // borderWidth: 1,
        borderColor: palette.Gray_300,
        borderRadius: 5,
        width: '100%'

    }
})

export default CCustomDatePicker