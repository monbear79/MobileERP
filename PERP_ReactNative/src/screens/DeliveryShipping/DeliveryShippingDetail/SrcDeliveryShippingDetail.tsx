import { BackHandler, Button, Dimensions, Image, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native"
import * as React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome'
import { faQrcode } from '@fortawesome/free-solid-svg-icons';
import styles from "./SrcDeliveryShippingDetailStyles";
import CCustomList from "@/shared/components/C-CustomList/CCustomList";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import CCustomInput from "@/shared/components/C-CustomInput/CCustomInput";
import { useEffect, useState } from "react";
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum";


const SrcDeliveryShippingDetail: React.FC<{ route: any }> = ({  route }) => {
    
    const navigation: NavigationProp<{ [key: string]: any }> = useNavigation();
    const data = [
        { text: "Khám phá những bí ẩn của vũ trụ và những hành tinh xa xôi", value: 1 },
        { text: "Hành trình tìm hiểu lịch sử nhân loại qua các thời kỳ", value: 2 },
        { text: "Cách mạng công nghệ và tương lai của trí tuệ nhân tạo", value: 3 },
        { text: "Tìm kiếm sự sống ngoài hành tinh: Sự thật và giả thuyết", value: 4 },
        { text: "Tác động của biến đổi khí hậu lên các hệ sinh thái", value: 5 },
        { text: "Sự phát triển của khoa học y tế trong thế kỷ 21", value: 6 },
        { text: "Những phát minh thay đổi thế giới: Từ lửa đến internet", value: 7 },
        { text: "Nghệ thuật và văn hóa: Sự tiến hóa qua các thế hệ", value: 8 },
        { text: "Cuộc cách mạng xanh: Giải pháp cho tương lai bền vững", value: 9 },
        { text: "Tầm quan trọng của giáo dục trong sự phát triển xã hội", value: 10 },
        { text: "Các cuộc hành trình thám hiểm dưới đáy đại dương", value: 11 },
        { text: "Tương lai của năng lượng tái tạo và sự phụ thuộc vào năng lượng sạch", value: 12 },
        { text: "Công nghệ blockchain và tiềm năng thay đổi nền kinh tế toàn cầu", value: 13 },
        { text: "Sự thay đổi của các thành phố thông minh và cuộc sống đô thị", value: 14 },
        { text: "Bí mật của các nền văn minh cổ đại và các di tích lịch sử", value: 15 }
    ];
    const [shipper, setShipper ] = useState(null);
    const itemRouter = route.params.item

    useEffect(() => {
        if(itemRouter){
            setShipper(itemRouter)
        }
    },[itemRouter])

    const handleBack = () => {
        navigation.goBack()
    }

    React.useEffect(() => {
        const backAction = () => {
            handleBack()
            return true; // Ngăn chặn hành vi mặc định
        };
    
        const backHandler = BackHandler.addEventListener(
            "hardwareBackPress",
            backAction
        );
    
        return () => backHandler.remove();
    }, []);

    return (
        <View style={styles.container}>
            {/* Đơn vị vận chuyển */}
            <View style={styles.area}>
                <Text style={styles.title}>Đơn vị vận chuyển</Text>
                <View>
                    <Text style={styles.textShipping}>{shipper ? shipper.VNName : ""}</Text>
                </View>
            </View>

            {/* Đơn hàng cần giao */}
            <View style={styles.area}>
                {/* <Text style={styles.title}>Đơn hàng cần giao</Text>
                <View style={styles.orderArea}>
                    <TextInput style={styles.inputOrder} />
                    <TouchableOpacity style={styles.iconOrderArea}>
                        <FontAwesomeIcon
                            icon={faQrcode}
                            size={30}
                            color="white"
                        />
                    </TouchableOpacity>
                </View> */}
                <CCustomInput label="Đơn hàng cần giao" showScanButton={true}/>
            </View>

            {/* Danh sách đơn hàng cần giao */}
            <View style={styles.area}>
                <Text style={styles.title}>Danh sách đơn hàng cần giao</Text>
                <View style={styles.orderListArea}>
                    <CCustomList data={data} textField='text'  type={100}/>
                </View>
            </View>

            {/* Các nút Action */}
            <View style={styles.btnArea}>
                <TouchableOpacity onPress={() => handleBack()} style={[styles.btnAction, styles.btnBack]}>
                    <Text numberOfLines={1} style={styles.textBtn}>QUAY VỀ</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.btnAction, styles.btnDelete]}>
                    <Text style={styles.textBtn}>XÓA ĐỢT GIAO HÀNG</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.btnAction, styles.btnNext]}>
                    <Text style={styles.textBtn}>TIẾP THEO</Text>
                </TouchableOpacity>
            </View>
        </View>

    )
}

export default SrcDeliveryShippingDetail
