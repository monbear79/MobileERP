import { Button, FlatList, Text, TextInput, TouchableOpacity, useWindowDimensions, View } from "react-native"
import * as React from 'react';
import styles from "./SrcReceiveTransferDetailStyles";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faQrcode, faSleigh } from "@fortawesome/free-solid-svg-icons";
import { Dropdown } from "react-native-element-dropdown";
import CheckBox from "@react-native-community/checkbox";
import { palette } from "@/theme/themes";
import CCustomInput from "@/shared/components/C-CustomInput/CCustomInput";
import { ScreenList } from "@/shared/constant/screen-navigators.const";
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum";
import { zustandMMKVStorage } from "@/shared/utils/storage";
import { MWarehouseModel } from "../shared/models/M-Warehouse.model";
import { MOrderModel } from "../shared/models/M-Order.model";
import CLoading from "@/shared/components/C-Loading/C-Loading";
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { boolean } from "zod";
import { useToast } from "@/shared/contexts/toast.context";
import { ENumToastType } from "@/shared/enum/toast-type.enum";
import { useNavigation } from "@react-navigation/native";

const SrcRecieveTranferDetail: React.FC<{ route: any }> = ({ route }) => {

  //Biến hiển thị màn hình trong nhận hàng điều chuyển 0 Quét nhận hàng , 1 SP đã nhận
  const [statusActive, setStatusActive] = React.useState(0)
  const [warehouse, setWarehouse] = React.useState<MWarehouseModel>()
  const [statusActionReceive, setStatusActionReceive] = React.useState()

  const Tab = createMaterialTopTabNavigator();

  const changeTab = (status: number) => {
    setStatusActive(status)
  }

  //gán item cho subtitle drawer của navaigator
  ScreenList.find(s => {
    if (s.name === ENUM_SCREEN_NAME.RECEIVERTRANFER_DETAIL_SCREEN) {
      s.subTitle = route.params.item.text
    }
  })


  const handleSendActionReceive = (statusAction) => {
    setStatusActionReceive(statusAction)
  }

  React.useEffect(() => {
    const warehouseReceive = zustandMMKVStorage.getItem('warehouseReceive')
    setWarehouse(warehouse)
  }, [])

  return (
    <Tab.Navigator 
      screenOptions={{
        tabBarActiveTintColor: palette.DarkGreen,
        tabBarInactiveTintColor: palette.Black,
        tabBarIndicatorStyle: {backgroundColor: palette.DarkGreen}
      }}
    >
      <Tab.Screen name="QUÉT NHẬN HÀNG" component={ScanToRecive} />
      <Tab.Screen name="SP ĐÃ NHẬN" component={ListProductReceived} />
    </Tab.Navigator>

  )
}

const ScanToRecive = (statusAction) => {
  const [editableQuantity, setEditableQuantity] = React.useState(false)
  const [isLoading, setIsLoading] = React.useState(false)

  const token = zustandMMKVStorage.getItem('token');
  const [editableBarcode, setEditableBarcode] = React.useState(true)
  const [listOfOrder, setListOfOrder] = React.useState<MOrderModel[]>([])
  const [currentOrder, setCurrentOrder] = React.useState<MOrderModel>()

  const [statusInput, setStatusInput] = React.useState(1)
  const [barcodeValue, setBarcodeValue] = React.useState()
  const [isStaff, setIsStaff] = React.useState(false)
  const [StaffID, setStaffID] = React.useState('')

  const Toast = useToast()

  const APIGetMobProductTranfer = async (barcode: string) => {
    setIsLoading(true)
    try {
      const response = await fetch('http://172.16.10.86:75/pos/onl/wms/api/mob/GetMobProductTranfer', {
        method: 'POST', // Phương thức là POST
        headers: {
          'Content-Type': 'application/json', // Định dạng dữ liệu gửi
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          barcode
        }),
      });
      const jsonData = await response.json();
      setListOfOrder(jsonData.ListOfOrders)
      setCurrentOrder(jsonData.ListOfOrders[0])
      setIsLoading(false)
    } catch {
      setIsLoading(false)
    }
  }

  const APICheckStaffID = async (StaffID: string) => {
    setIsLoading(true)
    try {
      const response = await fetch('http://172.16.10.86:75/pos/onl/wms/api/mob/CheckStaffID', {
        method: 'POST', // Phương thức là POST
        headers: {
          'Content-Type': 'application/json', // Định dạng dữ liệu gửi
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          StaffID
        }),
      });
      const jsonData = await response.json();
      if(!jsonData){
        Toast.showToast("Mã nhân viên không hợp lệ!", ENumToastType.WARNING)
      }else{
        Toast.showToast("Lấy quyền nhân viên thành công!", ENumToastType.SUCCESS)
        setIsStaff(jsonData)
      }

      setIsLoading(false)
    } catch {
      setIsLoading(false)
    }
  }

  const checkNameProduct = (name) => {
    if (!name) {
      return { name: 'Tên sản phẩm', haveProduct: false }
    } else {
      return { name: name, haveProduct: true }
    }
  }

  const handleGetBarcode = (data) => {
    setBarcodeValue(data)
  }

  const handleGetStaffID = (data) => {
    setStaffID(data)
  
  }

  const handleClear = () => {
    setBarcodeValue(null)
    setListOfOrder([])
    setCurrentOrder(null)
    setStatusInput(1)
  }

  const handleRequestStaff = () => {
    setStatusInput(0)
    setEditableBarcode(true)
  }

  React.useEffect(() => {
    if (barcodeValue) {
      APIGetMobProductTranfer(barcodeValue)
      setEditableBarcode(false)
    } else {
      setEditableBarcode(true)
    }
  }, [barcodeValue])

  React.useEffect(() => {
    if(StaffID){
      APICheckStaffID(StaffID)
    }
  }, [StaffID])

  React.useEffect(() => {
    if (statusAction.statusAction == 0) {
      handleClear()
    }
  }, [statusAction])

  return (
    <View>
      <CLoading loading={isLoading} />
      <View style={styles.body}>

        {/* Barcode */}
        <View style={styles.area} >
          <CCustomInput secureTextEntry={statusInput == 1 ? false : true} editable={editableBarcode} value={statusInput == 1 ? barcodeValue : StaffID} onBlurValue={statusInput == 1 ? handleGetBarcode : handleGetStaffID} showScanButton={true} label="Barcode" />
        </View >

        {/* Đơn hàng và số lượng hàng */}
        <View style={styles.rowSecond}>
          <View style={[styles.area, styles.areaOrder]}>
            <Text style={styles.title}>Đơn hàng</Text>
            <Dropdown
              style={styles.dropdown}
              placeholder=""
              data={listOfOrder}
              labelField="OrderNo"
              valueField="Code"
              value={currentOrder}
              onChange={item => {
                setCurrentOrder(item)
                // setValue(item.value);
                // setIsFocus(false);
              }}
            />
          </View>

          <View style={[styles.area, styles.areaOrder]}>
            {/* <Text style={styles.title}>Số lượng</Text>
          <TextInput
            editable={editableQuantity}
            style={editableQuantity ? styles.inputQuantity : styles.inputQuantityDisable}
          /> */}
            <CCustomInput typeInput="number" value={currentOrder?.QtyReceived.toString()} label="Số lượng nhận" editable={isStaff ? true : false} />
          </View>
        </View>

        <View style={[styles.area, styles.countArea]}>
          <Text style={checkNameProduct(currentOrder?.ItemName).haveProduct ? styles.nameProduct : styles.noName}>{checkNameProduct(currentOrder?.ItemName).name}</Text>
        </View>

        <View style={[styles.area, styles.countArea]}>
          <Text style={styles.textRed}>Số lượng còn lại cần nhận</Text>
          <Text style={styles.numRed}>{currentOrder?.QtyRemain ?? 0}</Text>
        </View>

        <View style={[styles.area, styles.countArea]}>
          <Text style={styles.textGreen}>Số lượng trên đơn hàng</Text>
          <Text style={styles.numGreen}>{currentOrder?.QtyPacked ?? 0}</Text>
        </View>

        <View style={[styles.area, styles.countArea]}>
          <Text style={styles.textGreen}>Hạn sử dụng</Text>
          <Text style={styles.numGreen}>0</Text>
        </View>

      </View>

      <View style={styles.btnArea}>
        <TouchableOpacity onPress={() => handleClear()} style={[styles.btnAction, styles.btnBack]}>
          <Text numberOfLines={1} style={styles.textBtn}>HỦY</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => handleRequestStaff()} style={[styles.btnAction, styles.btnDelete, listOfOrder.length > 0 ? {} : {opacity: 0.8, pointerEvents: 'none'}]}>
          <Text style={styles.textBtn}>SỬA SL</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.btnAction, styles.btnNext]}>
          <Text style={styles.textBtn}>LƯU</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

const ListProductReceived = () => {
  const naviagtion = useNavigation()
  const Toast = useToast()

  const [listTransfer, setListTransfer] = React.useState([])
  const [listTransferReceiving, setListTransferReceiving] = React.useState()
  const [isLoaing, setIsLoading] = React.useState(false)
  const token = zustandMMKVStorage.getItem('token');
  const [warehouse, setWarehouse] = React.useState<MWarehouseModel | null>(null); 

  const GetMobAllTranfer = async (CodeWarehouse: number) => {
    setIsLoading(true)
    try {
      const response = await fetch('http://172.16.10.86:75/pos/onl/wms/api/mob/GetMobAllTranfer', {
        method: 'POST', // Phương thức là POST
        headers: {
          'Content-Type': 'application/json', // Định dạng dữ liệu gửi
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(
          CodeWarehouse
        ),
      });
      const jsonData = await response.json();
      if(!jsonData.Message){
        setListTransfer(jsonData)
        // Toast.showToast('Lấy data thành công!', ENumToastType.SUCCESS)
      }else{
        // Toast.showToast('Lấy data thất bại!', ENumToastType.ERROR)
      }
      setIsLoading(false)
    } catch {
      setIsLoading(false)
    }
  }

   const GetMobAllTranferReceiving = async (CodeWarehouse: number) => {
    setIsLoading(true)
    try {
      const response = await fetch('http://172.16.10.86:75/pos/onl/wms/api/mob/GetMobAllTranferReceiving', {
        method: 'POST', // Phương thức là POST
        headers: {
          'Content-Type': 'application/json', // Định dạng dữ liệu gửi
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(
          CodeWarehouse
        ),
      });
      console.log(CodeWarehouse)
      const jsonData = await response.json();
      if(!jsonData.Message){
        setListTransferReceiving(jsonData)
        // Toast.showToast('Lấy data thành công!', ENumToastType.SUCCESS)
      }else{
        // Toast.showToast('Lấy data thất bại!', ENumToastType.ERROR)
      }
      setIsLoading(false)
    } catch {
      setIsLoading(false)
    }
  }

  const handleValueChange = (code, newValue) => {
    console.log('first')
    const updatedData = listTransfer.map(item => {
      if (item.Code == code) {

        return { ...item, checked: newValue };
      }
      return item;
    });
    setListTransfer(updatedData);
  };

  const handleBack = () => {
    // setStatusActive(0)
  }

  const fetchWarehouse = async () => {
      const fetchedWarehouseString = await zustandMMKVStorage.getItem('warehouseReceive');
      
      // Kiểm tra nếu fetchedWarehouseString là một chuỗi không rỗng
      if (fetchedWarehouseString) {
        try {
          const fetchedWarehouse: MWarehouseModel = JSON.parse(fetchedWarehouseString);
          setWarehouse(fetchedWarehouse);
        } catch (error) {
          console.error('Error parsing warehouse data:', error);
          setWarehouse(null); // Hoặc xử lý lỗi theo cách bạn muốn
        }
      } else {
        setWarehouse(null); // Nếu không có dữ liệu, set warehouse thành null
      }
    };

  React.useEffect(() => {
    fetchWarehouse();

    const unsubscribe = naviagtion.addListener('focus', () => {
      fetchWarehouse(); // Gọi lại khi màn hình được hiện
    });

    return unsubscribe
  }, [naviagtion]);

  React.useEffect(() => {
    // console.log(warehouse)
    if (warehouse) {
      GetMobAllTranfer(warehouse.Code);
      GetMobAllTranferReceiving(warehouse.Code)
    }
  }, [warehouse]);

  return (
    <View>
      <CLoading loading={isLoaing}/>
      <View style={styles.body}>
      <View style={[styles.area, styles.orderProgress]}>
        <Text style={styles.title}>Đơn hàng ĐANG NHẬN</Text>
        <FlatList
          style={styles.listOrder}
          data={listTransfer}
          numColumns={1}
          keyExtractor={(item, index) => index.toString()}
          showsVerticalScrollIndicator={false}
          scrollEnabled={true}
          renderItem={({ item }) =>
            <TouchableOpacity style={styles.itemList}>
              <CheckBox
                tintColors={{ true: palette.DarkGreen, false: palette.DarkGreen }}
                disabled={false}
                value={item.checked}
                onValueChange={(newValue) => handleValueChange(item.Code, newValue)}
              />
              <Text style={styles.textItemOrder}>{item.OrderNo}</Text>
            </TouchableOpacity>
          }
        />
      </View>

      <View style={[styles.area, styles.orderRecieved]}>
        <Text style={styles.title}>Đơn hàng ĐÃ NHẬN</Text>
        <FlatList
          style={styles.listOrder}
          data={listTransferReceiving}
          numColumns={1}
          keyExtractor={(item, index) => index.toString()}
          showsVerticalScrollIndicator={false}
          scrollEnabled={true}
          renderItem={({ item }) =>
            <TouchableOpacity style={styles.itemList}>
              <CheckBox
                tintColors={{ true: palette.DarkGreen, false: palette.DarkGreen }}
                disabled={false}
                value={item.checked}
                onValueChange={(newValue) => handleValueChange(item.id, newValue)}
              />
              <Text style={styles.textItemOrder}>{item.OrderNo}</Text>
            </TouchableOpacity>
          }
        />
      </View>
      </View>
      

      <View style={styles.btnArea}>
        <TouchableOpacity onPress={() => handleBack()} style={[styles.btnAction, styles.btnBackRecieved]}>
          <Text numberOfLines={1} style={styles.textBtn}>QUAY VỀ</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.btnAction, styles.btnCompleteRecieved]}>
          <Text style={styles.textBtn}>HOÀN TẤT</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

export default SrcRecieveTranferDetail
