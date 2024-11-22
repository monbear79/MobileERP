import {BackHandler, Button, StyleSheet, Text, View} from "react-native"
import * as React from 'react';
import CCustomList from "@/shared/components/C-CustomList/CCustomList";
import { useApiService } from "@/shared/services/api-service";
import { useEffect } from "react";
import { zustandMMKVStorage } from "@/shared/utils/storage";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum";
import { ENUM_FUNCTION_NAME } from "@/shared/enum/function-name.enum";
import useApiFunction from "@/shared/services/hooks/useApiFunction";
import CLoading from "@/shared/components/C-Loading/C-Loading";
import MShipper from "../shared/models/M-Shipper.model";
import useSound from "@/shared/services/hooks/useSound";

const SrcDeliveryShippingList: React.FC<{ navigation: any; route: any }> = ({ route,navigation }) => {
  const [listShiper, setListShiper] = React.useState<MShipper[]>([]);
  const [loading, setLoading] = React.useState(false)
  //api service
  const functionCache = zustandMMKVStorage.getItem(ENUM_FUNCTION_NAME.DELIVERY_SHIPPING_FUNCTION);
  const apiFunction = useApiFunction(functionCache);

  //sound
  const { handleSound } = useSound();

  // api call
  const APIGetAllShippers = apiFunction.GetAllShippers();
  

   useEffect(() => {
    APIGetAllShippers.fetchData();
  }, []);

  useEffect(() => {
    if(APIGetAllShippers.loading){
      setLoading(true)
    }else{
      setLoading(false)
    }
    
  }, [APIGetAllShippers.loading]);

  useEffect(() => {
    if(APIGetAllShippers.data){
      setListShiper(APIGetAllShippers.data)
      // handleSound('success')
    }
  }, [APIGetAllShippers.data]);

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
      <CLoading loading={loading}/>
      <CCustomList data={listShiper} textField={'VNName'} type={1}/>
    </View>

  )
}

const styles = StyleSheet.create({
  container:{
    backgroundColor:'white',
    padding:7,
    height: '100%'
  }
})
export default SrcDeliveryShippingList
