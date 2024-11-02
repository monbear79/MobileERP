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
import { NavigationProp, useNavigation } from "@react-navigation/native";
import { MBarcodeWarehouseModel } from "../shared/models/M-BarcodeWarehouse.model";
import { MProductTransferModel } from "../shared/models/M-ProductTransfer.model";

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
      s.subTitle = route.params.item.WHName 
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
  const [warehouse, setWarehouse] = React.useState<MWarehouseModel>()
  const [listOfOrder, setListOfOrder] = React.useState<MOrderModel[]>([])
  const [currentOrder, setCurrentOrder] = React.useState<MOrderModel>()
  const [product, setProduct] = React.useState<MProductTransferModel>()

  const [statusInput, setStatusInput] = React.useState(1)
  const [barcodeValue, setBarcodeValue] = React.useState()
  const [StaffID, setStaffID] = React.useState('')

  const [editableBarcode, setEditableBarcode] = React.useState(true)
  const [isStaff, setIsStaff] = React.useState(false)
  const [isDisableBtnSave, setIsDisableBtnSave] = React.useState(true)


  const Toast = useToast()

  const APIGetMobProductTranfer = async (BarcodeWarehouse: MBarcodeWarehouseModel) => {
    setIsLoading(true)
    try {
      const response = await fetch('http://172.16.10.86:75/pos/onl/wms/api/mob/GetMobProductTranfer', {
        method: 'POST', // Phương thức là POST
        headers: {
          'Content-Type': 'application/json', // Định dạng dữ liệu gửi
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(BarcodeWarehouse),
      });
      const jsonData = await response.json();
      console.log(jsonData)
      if(!jsonData){
        Toast.showToast('Không tìm thấy sản phẩm', ENumToastType.WARNING)
      }else{
        setEditableBarcode(false)
        if(jsonData.ListOfOrders.length == 0){
          Toast.showToast("Sản phẩm này đã nhận đủ", ENumToastType.SUCCESS)
        }else{
          setListOfOrder(jsonData.ListOfOrders)
          setCurrentOrder(jsonData.ListOfOrders[0])
          Toast.showToast('Lấy sản phẩm thành công', ENumToastType.SUCCESS)
        }
        setProduct(jsonData)
      }
      setIsLoading(false)
    } catch(error) {
      console.log(error)
      Toast.showToast('Không tìm thấy sản phẩm', ENumToastType.WARNING)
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
        setIsStaff(true)
        enableInputQuantity(currentOrder.QtyRemain)
        handleObjectOrderChange('StaffID', StaffID)
      }else{
        Toast.showToast("Lấy quyền nhân viên thành công!", ENumToastType.SUCCESS)
        handleObjectOrderChange('StaffID', StaffID)
        setIsStaff(jsonData)
      }

      setIsLoading(false)
    } catch {
      setIsLoading(false)
    }
  }

  const APIUpdateMobProductTranfer = async (order: MOrderModel) => {
    console.log(order)
    setIsLoading(true)
    try {
      const response = await fetch('http://172.16.10.86:75/pos/onl/wms/api/mob/UpdateMobProductTranfer', {
        method: 'POST', // Phương thức là POST
        headers: {
          'Content-Type': 'application/json', // Định dạng dữ liệu gửi
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(
          order
        ),
      });
      const jsonData = await response.json();
      Toast.showToast('Cập nhật số lượng nhận thành công',ENumToastType.SUCCESS)
      const barCodeWarehouse: MBarcodeWarehouseModel = new MBarcodeWarehouseModel(barcodeValue, warehouse.Code)
      // APIGetMobProductTranfer(barCodeWarehouse)
      handleClear()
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

  // Hàm để cập nhật giá trị của các trường trong order
  const handleObjectOrderChange = (field, value) => {
    setCurrentOrder(prevOrder => ({
      ...prevOrder,
      [field]: value,
    }));
  };

  const handleClear = () => {
    setBarcodeValue(null)
    setListOfOrder([])
    setCurrentOrder(null)
    setStatusInput(1)
    setStaffID(null)
    setIsStaff(false)
    setProduct(null)
    setIsDisableBtnSave(true)
  }

  const handleRequestStaff = () => {
    handleObjectOrderChange('Barcode', barcodeValue)
    if(statusInput == 0){
      setStatusInput(1)
      setEditableBarcode(false)
    }else if(statusInput == 1){
      setStatusInput(0)
      setEditableBarcode(true)
    }
 

  }

  const handleUpdateOrder = (order: MOrderModel) => {
    APIUpdateMobProductTranfer(order)
  }
  const enableInputQuantity = (value) =>{
    if(value == 0){
      Toast.showToast("Số lượng nhập phải khác 0", ENumToastType.WARNING)
    }else if(value > 2000){
      Toast.showToast("Số lượng nhập không được nhiều hơn 2000", ENumToastType.WARNING)
    }else if(value < -2000){
      Toast.showToast("Số lượng nhập không được ít hơn -2000", ENumToastType.WARNING)
    }else{
      handleObjectOrderChange('Quantity', value)
      setIsDisableBtnSave(false)
      return
    }
    setIsDisableBtnSave(true)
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
    fetchWarehouse()
  }, []);

  React.useEffect(() => {
    if (barcodeValue && warehouse.Code) {
      const barCodeWarehouse: MBarcodeWarehouseModel = new MBarcodeWarehouseModel(barcodeValue, warehouse.Code)
      APIGetMobProductTranfer(barCodeWarehouse)
    } else {
      setEditableBarcode(true)
      handleClear()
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
    <View style={styles.container}>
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
              style={[styles.dropdown, product?.ListOfOrders?.length > 0 ? {} : {pointerEvents: 'none'}]}
              placeholder=""
              data={listOfOrder}
              labelField="OrderNo"
              valueField="Code"
              value={currentOrder}
              onChange={item => {
                setCurrentOrder(item)
              }}
            />
          </View>

          <View style={[styles.area, styles.areaOrder]}>
            <CCustomInput onBlurValue={(value) => enableInputQuantity(value)} typeInput="numeric" value={currentOrder?.QtyRemain.toString()} label="Số lượng nhận" editable={isStaff ? true : false} />
          </View>
        </View>

        <View style={[styles.area, styles.countArea]}>
          <Text style={checkNameProduct(product?.VNName).haveProduct ? styles.nameProduct : styles.noName}>{checkNameProduct(product?.VNName).name}</Text>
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
        <TouchableOpacity onPress={() => handleUpdateOrder(currentOrder)}  style={[styles.btnAction, styles.btnNext, isDisableBtnSave ?  {opacity: 0.8, pointerEvents: 'none'}  : {}]}>
          <Text style={styles.textBtn}>LƯU</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

const ListProductReceived = () => {
  const navigation: NavigationProp<{ [key: string]: any }> = useNavigation();
  const Toast = useToast()

  const [listTransfer, setListTransfer] = React.useState([])
  const [listTransferReceiving, setListTransferReceiving] = React.useState()
  const [isLoaing, setIsLoading] = React.useState(false)
  const token = zustandMMKVStorage.getItem('token');
  const [warehouse, setWarehouse] = React.useState<MWarehouseModel | null>(null); 
  const [listCodeOrder, setListCodeOrder] = React.useState<any>([])
  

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
      console.log(jsonData)
      if(!jsonData.Message){
        setListTransfer(jsonData)
        Toast.showToast('Lấy data thành công!', ENumToastType.SUCCESS)
      }else{
        Toast.showToast(jsonData.Message, ENumToastType.ERROR)
        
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
      const jsonData = await response.json();
      // console.log(jsonData)
      if(!jsonData.Message){
        setListTransferReceiving(jsonData)
        Toast.showToast('Lấy data thành công!', ENumToastType.SUCCESS)
      }else{
        Toast.showToast(jsonData.Message, ENumToastType.ERROR)
      }
      setIsLoading(false)
    } catch {
      setIsLoading(false)
    }
  }

  const APIUpdateMobFinishTranfer = async (intList: number[]) => {
    setIsLoading(true)
    try {
      const response = await fetch('http://172.16.10.86:75/pos/onl/wms/api/mob/UpdateMobFinishTranfer', {
        method: 'POST', // Phương thức là POST
        headers: {
          'Content-Type': 'application/json', // Định dạng dữ liệu gửi
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(
          intList
        ),
      });
      const jsonData = await response.json();
      if(!jsonData.Message){
        Toast.showToast('Cập nhật thành công!', ENumToastType.SUCCESS)
      }else{
        Toast.showToast(jsonData.Message, ENumToastType.ERROR)
      }
      setIsLoading(false)
    } catch(error) {
      Toast.showToast(error, ENumToastType.ERROR)
      setIsLoading(false)
    }
  }

  const handleValueChange = (code, newValue) => {
    const updatedData = listTransfer.map(item => {
      if (item.Code == code) {

        return { ...item, checked: newValue };
      }
      return item;
    });
    setListTransfer(updatedData);

    setListCodeOrder(prevArray => {
      if (newValue) {
        // Thêm Code vào list nếu checked
        return [...prevArray, code];
      } else {
        // Xóa Code khỏi list nếu uncheck
        return prevArray.filter(itemCode => itemCode !== code);
      }
    });
  };

  const handleBack = () => {
    navigation.navigate('QUÉT NHẬN HÀNG')
  }

  const fetchWarehouse = async () => {
      const fetchedWarehouseString = await zustandMMKVStorage.getItem('warehouseReceive');
      if (fetchedWarehouseString) {
        try {
          const fetchedWarehouse: MWarehouseModel = JSON.parse(fetchedWarehouseString);
          setWarehouse(fetchedWarehouse);
        } catch (error) {
          console.error('Error parsing warehouse data:', error);
          setWarehouse(null);
        }
      } else {
        setWarehouse(null);
      }
    };

  const handleComplate = () =>{
    console.log(listCodeOrder)
    APIUpdateMobFinishTranfer(listCodeOrder)
  }

  const log = () => {
    console.log(listCodeOrder)

  }

  React.useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchWarehouse();
    });

    return unsubscribe
  }, [navigation]);

  React.useEffect(() => {
    if (warehouse) {
      GetMobAllTranfer(warehouse.Code);
      GetMobAllTranferReceiving(warehouse.Code)
    }
  }, [warehouse]);

  return (
    <View  style={styles.container}>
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
            <TouchableOpacity onPress={() => handleValueChange(item.Code, !item.checked)} style={styles.itemList}>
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
        <TouchableOpacity
           onPress={() => handleComplate()} 
           style={[
             styles.btnAction, 
             styles.btnCompleteRecieved, 
             listCodeOrder?.length > 0 ? {} : { opacity: 0.8, pointerEvents: 'none' }
           ]}
        >
          <Text style={styles.textBtn}>HOÀN TẤT</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

export default SrcRecieveTranferDetail
