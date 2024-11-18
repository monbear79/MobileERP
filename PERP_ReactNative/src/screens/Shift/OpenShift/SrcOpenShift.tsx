import * as React from 'react';
import { useEffect, useState } from 'react';
import { SafeAreaView, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import styles from '../SrcEndShiftStyles';
import CCustomInput from '@/shared/components/C-CustomInput/CCustomInput';
import { useNavigation } from '@react-navigation/native';

const SrcOpenShift: React.FC = ((props: any) => {
    const [textBoxFocus, setTextBoxFocus] = useState(false)
    const navigation = useNavigation()

    const handleBack = () => {
    navigation.goBack()
    }
    return(
        <ScrollView>
            <View style={styles.container}>
                <View style={styles.body}>
                <View style={styles.area}>
                    <Text style={styles.title}>Thông tin ca làm việc</Text>
                    <View style={styles.infoArea}>
                        <View style={styles.infoBlock}>
                            <Text style={styles.titleInfo}>Trạm tính tiền</Text>
                            <Text style={styles.nameInfo}>: Trạm tính tiền</Text>
                        </View>
                        <View style={styles.infoBlock}>
                            <Text style={styles.titleInfo}>Nhân sự mở ca</Text>
                            <Text style={styles.nameInfo}>: Trạm tính tiền</Text>
                        </View>
                        <View style={styles.infoBlock}>
                            <Text style={styles.titleInfo}>Thời điểm mở ca</Text>
                            <Text style={styles.nameInfo}>: Trạm tính tiền</Text>
                        </View>
                        <View style={styles.infoBlock}>
                            <Text style={styles.titleInfo}>Ca làm việc</Text>
                            <Text style={styles.nameInfo}>: Trạm tính tiền</Text>
                        </View>
                    </View>
                </View>

                <View style={styles.area}>
                    <Text style={styles.title}>Vui lòng nhập mật khẩu để đóng ca làm việc</Text>
                    <TextInput 
                        onFocus={() => setTextBoxFocus(true)}                    
                        onBlur={() => setTextBoxFocus(false)}
                        placeholder='Nhập mật khẩu' style={textBoxFocus ? styles.inputPasswordFocus : styles.inputPassword}/>
                </View>
                </View>
            

                {/* Các nút Action */}
                <View style={styles.btnArea}>
                    <TouchableOpacity onPress={() => handleBack()} style={[styles.btnAction, styles.btnBack]}>
                        <Text numberOfLines={1} style={styles.textBtn}>QUAY VỀ</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.btnAction, styles.btnClose]}>
                        <Text style={styles.textBtn}>ĐÓNG CA LÀM VIỆC</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </ScrollView>
    )
})

export default SrcOpenShift