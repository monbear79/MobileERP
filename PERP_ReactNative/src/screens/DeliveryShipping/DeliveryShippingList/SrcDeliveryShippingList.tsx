import {BackHandler, Button, StyleSheet, Text, View} from "react-native"
import * as React from 'react';
import CCustomList from "@/shared/components/C-CustomList/CCustomList";
import { useApiService } from "@/shared/services/api-service";
import { useEffect } from "react";
import { zustandMMKVStorage } from "@/shared/utils/storage";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum";

const SrcDeliveryShippingList: React.FC<{ navigation: any; route: any }> = ({ route }) => {
  const apiService = useApiService();
  
  const functionAPI = zustandMMKVStorage.getItem("FunctionInModule");

  const apiFunction = apiService.function(route.params.dataFunction.ListAPI)
  const navigation: NavigationProp<{ [key: string]: any }> = useNavigation();
  
   const { fetchData, data:listShipers, loading, error } = apiFunction.GetAllShippers();
  
   useEffect(() => {

      const getData = async () => {
      try {
        await fetchData();
      } catch (error) {
        // Xử lý error
      }
    };
    getData()
  }, []);

  useEffect(() => {
    if(listShipers){
      // console.log(listShipers)
    }
  }, [listShipers]);

  React.useEffect(() => {
    const backAction = () => {
        navigation.navigate(ENUM_SCREEN_NAME.DASHBOARD_SCREEN)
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
        <CCustomList data={listShipers} textField={'VNName'} type={1}/>
    </View>

  )
}

const styles = StyleSheet.create({
  container:{
    backgroundColor:'white',
    padding:7
  }
})
export default SrcDeliveryShippingList
