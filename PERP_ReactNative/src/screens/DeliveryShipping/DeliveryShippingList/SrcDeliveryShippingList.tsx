import {Button, StyleSheet, Text, View} from "react-native"
import * as React from 'react';
import CCustomList from "@/shared/components/C-CustomList/CCustomList";
import { useApiService } from "@/shared/services/api-service";
import { useEffect } from "react";
import { zustandMMKVStorage } from "@/shared/utils/storage";

const SrcDeliveryShippingList: React.FC<{ navigation: any; route: any }> = ({ navigation, route }) => {
  const apiService = useApiService();
  
  const functionAPI = zustandMMKVStorage.getItem("FunctionInModule");

  const apiFunction = apiService.function(route.params.dataFunction.ListAPI)
  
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
