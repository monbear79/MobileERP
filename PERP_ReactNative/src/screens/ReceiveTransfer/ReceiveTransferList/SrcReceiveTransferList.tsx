import {Button, StyleSheet, Text, View} from "react-native"
import * as React from 'react';
import { zustandMMKVStorage } from "@/shared/utils/storage";
import { MWarehouseModel } from "../shared/models/M-Warehouse.model";
import CCustomList from "@/shared/components/C-CustomList/CCustomList";
import CLoading from "@/shared/components/C-Loading/C-Loading";

const SrcRecieveTranferList: React.FC = (props: any) => {
    //#region  Varible
    const [listWarehouse, setListWarehouse] = React.useState<MWarehouseModel>()
    const [loading, setLoading] = React.useState(false)
    const token = zustandMMKVStorage.getItem('token');
    //#region API
    const APIGetAllWareHouse = async () => {
      try {
        setLoading(true)
        const response = await fetch('http://172.16.10.86:75/conf/api/coadmin/GetWarehouse', {
          method: 'POST', // Phương thức là POST
          headers: {
            'Content-Type': 'application/json', // Định dạng dữ liệu gửi
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({
          }),
        });
        const jsonData: MWarehouseModel = await response.json();
        setListWarehouse(jsonData)
        setLoading(false)
      } catch (error) {
        console.log(error.message);
        setLoading(false)
      }
    };

    //#region Logic

    //#region UseEffect
    React.useEffect(() => {
      APIGetAllWareHouse()
    },[])

    //#region UI
  return (
    <View style={styles.container}>
      <CLoading loading={loading}/>
      <CCustomList data={listWarehouse} textField={'WHName'} type={0}/>
    </View>

  )
}

//#region Style
const styles = StyleSheet.create({
  container: {
    height: '100%',
    backgroundColor:'white',
    padding: 7
  }
})

export default SrcRecieveTranferList
