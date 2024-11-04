import { BackHandler, Button, StyleSheet, Text, View } from "react-native"
import * as React from 'react';
import { zustandMMKVStorage } from "@/shared/utils/storage";
import { MWarehouseModel } from "../shared/models/M-Warehouse.model";
import CCustomList from "@/shared/components/C-CustomList/CCustomList";
import CLoading from "@/shared/components/C-Loading/C-Loading";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum";
import { ENUM_FUNCTION_NAME } from "@/shared/enum/function-name.enum";
import useApiFunction from "@/shared/services/hooks/useApiFunction";
import CDialog from "@/shared/components/C-Dialog/C-Dialog";

const SrcRecieveTranferList: React.FC = (props: any) => {
  //#region  Varible
  const navigation: NavigationProp<{ [key: string]: any }> = useNavigation();
  const [listWarehouse, setListWarehouse] = React.useState<MWarehouseModel>()
  const [loading, setLoading] = React.useState(false)

  //Dialog
  const [showDialog, setShowDialog] = React.useState(false)
  const [messageDialog, setMessageDialog] = React.useState('')

  //api service
  const functionCache = zustandMMKVStorage.getItem(ENUM_FUNCTION_NAME.RECIEVE_TRANFER_FUNCTION);
  const apiFunction = useApiFunction(functionCache);

  // api call
  const APIGetAllWareHouse = apiFunction.GetWarehouse();

  const token = zustandMMKVStorage.getItem('token');
  //#region API
  // const APIGetAllWareHouse = async () => {
  //   try {
  //     setLoading(true)
  //     const response = await fetch('http://172.16.10.86:75/conf/api/coadmin/GetWarehouse', {
  //       method: 'POST', // Phương thức là POST
  //       headers: {
  //         'Content-Type': 'application/json', // Định dạng dữ liệu gửi
  //         'Authorization': `Bearer ${token}`,
  //       },
  //       body: JSON.stringify({
  //       }),
  //     });
  //     const jsonData: MWarehouseModel = await response.json();
  //     setListWarehouse(jsonData)
  //     setLoading(false)
  //   } catch (error) {
  //     console.log(error.message);
  //     setLoading(false)
  //   }
  // };

  //#region Logic
  /**
* back navigation
*/
  const handleBack = () => {
    navigation.navigate(ENUM_SCREEN_NAME.DASHBOARD_SCREEN)
  }

  const handleCloseDialog = () => {
    setShowDialog(false); // Đóng modal
  };

  //#region UseEffect
  React.useEffect(() => {
    APIGetAllWareHouse.fetchData()
  }, [])

  React.useEffect(() => {
    if(APIGetAllWareHouse.data){
      setListWarehouse(APIGetAllWareHouse.data)
    }
  }, [APIGetAllWareHouse.data])

  React.useEffect(() => {
    if(APIGetAllWareHouse.error){
      setMessageDialog(APIGetAllWareHouse.error)
      setShowDialog(true)
    }

  }, [APIGetAllWareHouse.error])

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

  //#region UI
  return (
    <View style={styles.container}>
      <CLoading loading={loading} />
      <CDialog visible={showDialog} onClose={handleCloseDialog} title={'Lỗi Server'} message={messageDialog} />
      <CCustomList data={listWarehouse} textField={'WHName'} type={0} />
    </View>

  )
}

//#region Style
const styles = StyleSheet.create({
  container: {
    height: '100%',
    backgroundColor: 'white',
    padding: 7
  }
})

export default SrcRecieveTranferList
