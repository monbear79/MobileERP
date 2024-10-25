import { Button, Dimensions, Image, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native"
import * as React from 'react';
import CCustomSearch from "@/shared/components/C-CustomSearch/CCustomSearch";
import styles from "./SrcInventoryCheckListStyles";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import CCustomList from "@/shared/components/C-CustomList/CCustomList";
import { zustandMMKVStorage } from "@/shared/utils/storage";
import { useToast } from "@/shared/contexts/toast.context";
import MReponseModel from "@/shared/models/M-Reponse.model";
import { ENumToastType } from "@/shared/enum/toast-type.enum";
import { MInventoryModel } from "../shared/models/M-Inventory.model";


const SrcInventoryCheckList: React.FC = (props: any) => {
    const navigation: NavigationProp<{ [key: string]: any }> = useNavigation();
    const [isLoading, setIsLoading] = React.useState(false)
    const token = zustandMMKVStorage.getItem('token');
    const Toast = useToast()
    const handleBack = () => {
        navigation.goBack()
    }

     //#region API
     const APIGetInventoryGetList = async (IME: string) => {
        setIsLoading(true)
        try {
            const response = await fetch('http://172.16.10.86:75/pos/onl/api/mob/GetInventoryGetList', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({
                    IME: IME
                }),
            });
            const jsonData: MReponseModel = await response.json();
            console.log(jsonData)
            const dataReturn: MReponseModel = jsonData.ObjectReturn
            if(jsonData.StatusCode == 0 && !jsonData.ErrorString){
               
         
            }else{
                Toast.showToast(jsonData.ErrorString, ENumToastType.WARNING)
            }
            setIsLoading(false)
        } catch {
            setIsLoading(false)
        }
    }

    const APIGetInventoryDelete = async (ivn: MInventoryModel) => {
        setIsLoading(true)
        try {
          const response = await fetch('http://172.16.10.86:75/pos/onl/api/mob/GetListDelete', {
            method: 'POST', // Phương thức là POST
            headers: {
              'Content-Type': 'application/json', // Định dạng dữ liệu gửi
              'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify(
                ivn
            ),
          });
          const jsonData: MReponseModel = await response.json();
          if (jsonData.StatusCode == 0 && !jsonData.ErrorString) {
            Toast.showToast("Xóa thành công!", ENumToastType.SUCCESS)
          } else {
            Toast.showToast(jsonData.ErrorString, ENumToastType.WARNING)
          }
          setIsLoading(false)
        } catch {
          setIsLoading(false)
        }
      }

    React.useEffect(() => {
        const unsubscribe = navigation.addListener('focus', () => {
            APIGetInventoryGetList('358240051111110');
        });
        return unsubscribe
      }, [navigation]);
    
      React.useEffect(() => {
        APIGetInventoryGetList('358240051111110')
      }, [])
    
    return(
        <View style={styles.container}>
            <View>
                <CCustomSearch height={45} placeholder="Tìm sản phẩm theo tên, barcode"/>
            </View>

            <View style={styles.headList}>
                <Text style={styles.textHeadList}>Tên sản phẩm</Text>
                <Text style={styles.textHeadList}>Số lượng quét</Text>
            </View>

            <View style={styles.listArea}>
                <CCustomList type={0} data={[]}/>
            </View>

            {/* Các nút Action */}
            <View style={styles.btnArea}>
                <TouchableOpacity onPress={() => handleBack()} style={[styles.btnAction, styles.btnBack]}>
                    <Text numberOfLines={1} style={styles.textBtn}>QUAY VỀ</Text>
                </TouchableOpacity>
            </View>
           
        </View>
    )
}

export default SrcInventoryCheckList