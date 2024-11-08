import { BackHandler, Button, FlatList, Text, TextInput, TouchableOpacity, useWindowDimensions, View } from "react-native"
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
import { NavigationProp, useIsFocused, useNavigation } from "@react-navigation/native";
import { MBarcodeWarehouseModel } from "../shared/models/M-BarcodeWarehouse.model";
import { MProductTransferModel } from "../shared/models/M-ProductTransfer.model";
import CDialog from "@/shared/components/C-Dialog/C-Dialog";
import { ENUM_FUNCTION_NAME } from "@/shared/enum/function-name.enum";
import useApiFunction from "@/shared/services/hooks/useApiFunction";
import { error } from "console";
import { Rect } from "react-native-svg";
import MFunctionModuleModel from "@/screens/Dashborad/shared/models/M-FunctionModule.model";

const SrcRecieveTranferDetail: React.FC<{ route: any }> = ({ route }) => {

  //Biến hiển thị màn hình trong nhận hàng điều chuyển 0 Quét nhận hàng , 1 SP đã nhận
  const [statusActive, setStatusActive] = React.useState(0)
  const [warehouse, setWarehouse] = React.useState<MWarehouseModel>()
  const [statusActionReceive, setStatusActionReceive] = React.useState()
  const navigation: NavigationProp<{ [key: string]: any }> = useNavigation();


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

  React.useEffect(() => {
    const warehouseReceive = zustandMMKVStorage.getItem('warehouseReceive')
    setWarehouse(warehouse)
  }, [])

  const handleBack = () => {
    navigation.navigate(ENUM_SCREEN_NAME.RECIEVE_TRANFER_LIST_SCREEN)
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
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: palette.DarkGreen,
        tabBarInactiveTintColor: palette.Black,
        tabBarIndicatorStyle: { backgroundColor: palette.DarkGreen }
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
  const [requestCallCheckID, setRequestCallCheckID] = React.useState(false)

  const [statusInput, setStatusInput] = React.useState(1)
  const [barcodeValue, setBarcodeValue] = React.useState()
  const [StaffID, setStaffID] = React.useState('')

  const [editableBarcode, setEditableBarcode] = React.useState(true)
  const [isStaff, setIsStaff] = React.useState(false)
  const [isDisableBtnSave, setIsDisableBtnSave] = React.useState(true)

  const [barcodeWarehouse, setBarcodeWarehouse] = React.useState<MBarcodeWarehouseModel>(new MBarcodeWarehouseModel);

  const barcodeWarehouseDefault = new MBarcodeWarehouseModel();
  //Dialog
  const [showDialog, setShowDialog] = React.useState(false)
  const [messageDialog, setMessageDialog] = React.useState('')

  const Toast = useToast()

  //api service
  const functionCache = zustandMMKVStorage.getItem(ENUM_FUNCTION_NAME.RECIEVE_TRANFER_FUNCTION);
  const apiFunction = useApiFunction(functionCache);

  // api call
  const APIGetMobProductTranfer = apiFunction.GetMobProductTranfer(barcodeWarehouse);

  const APICheckStaffID = apiFunction.CheckStaffID(StaffID);
  // const APICheckStaffID = apiFunction.CheckStaffID(StaffID)

  //request Call API
  const [requestCheckStatus, setRequestCheckStatus] = React.useState(false)

  // const APIGetMobProductTranfer = async (BarcodeWarehouse: MBarcodeWarehouseModel) => {
  //   setIsLoading(true)
  //   try {
  //     const response = await fetch('http://172.16.10.86:75/pos/onl/wms/api/mob/GetMobProductTranfer', {
  //       method: 'POST',
  //       headers: {
  //         'Content-Type': 'application/json',
  //         'Authorization': `Bearer ${token}`,
  //       },
  //       body: JSON.stringify(BarcodeWarehouse),
  //     });
  //     const jsonData = await response.json();
  //     if (!jsonData) {
  //       Toast.showToast('Không tìm thấy sản phẩm', ENumToastType.WARNING)
  //     } else {
  //       setEditableBarcode(false)
  //       if (jsonData.ListOfOrders.length == 0) {
  //         Toast.showToast("Sản phẩm này đã nhận đủ", ENumToastType.SUCCESS)
  //       } else {
  //         setListOfOrder(jsonData.ListOfOrders)
  //         setCurrentOrder(jsonData.ListOfOrders[0])
  //         Toast.showToast('Lấy sản phẩm thành công', ENumToastType.SUCCESS)
  //       }
  //       setProduct(jsonData)
  //     }
  //     setIsLoading(false)
  //   } catch (error) {
  //     Toast.showToast('Không tìm thấy sản phẩm', ENumToastType.WARNING)
  //     setIsLoading(false)
  //   }
  // }

  

//   const APICheckStaffID = async (StaffID: string) => {
//     setIsLoading(true);
//     try {
//         console.log(StaffID);
        
//         const response = await fetch('http://172.16.10.86:75/pos/onl/wms/api/mob/CheckStaffID', {
//             method: 'POST', // POST method
//             headers: {
//                 'Content-Type': 'application/json', // Data format
//                 'Authorization': `Bearer ${token}`,
//             },
//             body:  StaffID  // Sending StaffID as JSON
//         });

//         if (!response.ok) {
//             // If response is not OK (e.g., status 400 or 500), show an error
//             throw new Error('Error: ' + response.statusText);
//         }

//         const jsonData = await response.json();
//         console.log('Response Data:', jsonData);

//         // Handle the case where the response is true
//         if (jsonData === true) {

//             Toast.showToast("Lấy quyền nhân viên thành công!", ENumToastType.SUCCESS);
//             handleObjectOrderChange('StaffID', StaffID);
//             setIsStaff(true);
//         } else {
//             Toast.showToast("Mã nhân viên không hợp lệ!", ENumToastType.WARNING);
//             enableInputQuantity(currentOrder.QtyRemain);
//             handleObjectOrderChange('StaffID', StaffID);
//         }

//         setIsLoading(false);
//     } catch (error) {
//         console.error('Error:', error);
//         setShowDialog(true);
//         setMessageDialog(error.message || 'An unexpected error occurred');
//         setIsLoading(false);
//     }
// };

  const [listAPIFunction, setListAPI] = React.useState(new MFunctionModuleModel())
  const getLinkAPI = async(nameAPI: string) => {
      const API = await listAPIFunction.ListAPI.find(item => item.Variable == nameAPI)
      return API.API
  }



  const APIUpdateMobProductTranfer = async (order: MOrderModel) => {
    setIsLoading(true)
    const urlAPI: string = await getLinkAPI("UpdateMobProductTranfer")
    try {
      const response = await fetch(urlAPI, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(
          order
        ),
      });
      const jsonData = await response.json();
      Toast.showToast('Cập nhật số lượng nhận thành công', ENumToastType.SUCCESS)
      handleClear()
      setIsLoading(false)
    } catch (error) {
      setShowDialog(true)
      setMessageDialog(error)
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
    handleObjectBarcodeWarehouseChange('Barcode', data)
    
  }

  const handleGetStaffID = (data) => {
    console.log(data)
    setStaffID(data)

  }

  // Hàm để cập nhật giá trị của các trường trong order
  const handleObjectOrderChange = (field, value) => {
    setCurrentOrder(prevOrder => ({
      ...prevOrder,
      [field]: value,
    }));
  };

    // Hàm để cập nhật giá trị của các trường trong order
    const handleObjectBarcodeWarehouseChange = (field: keyof MBarcodeWarehouseModel, value: string | number | any[]) => {
      setBarcodeWarehouse(prev => ({
          ...prev,  // Sử dụng toán tử spread để sao chép các trường hiện tại
          [field]: value,  // Cập nhật trường tương ứng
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
    setEditableBarcode(true)
  }

  const handleRequestStaff = () => {
    handleObjectOrderChange('Barcode', barcodeValue)
    if (statusInput == 0) {
      setStatusInput(1)
      setEditableBarcode(false)
    } else if (statusInput == 1) {
      setStatusInput(0)
      setEditableBarcode(true)
    }


  }

  const handleUpdateOrder = (order: MOrderModel) => {
    APIUpdateMobProductTranfer(order)
  }
  const enableInputQuantity = (value) => {
    if (value == 0) {
      Toast.showToast("Số lượng nhập phải khác 0", ENumToastType.WARNING)
    } else if (value > 2000) {
      Toast.showToast("Số lượng nhập không được nhiều hơn 2000", ENumToastType.WARNING)
    } else if (value < -2000) {
      Toast.showToast("Số lượng nhập không được ít hơn -2000", ENumToastType.WARNING)
    } else {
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

    
  const handleCloseDialog = () => {
    setShowDialog(false); // Đóng modal
  };

  React.useEffect(() => {
    fetchWarehouse()
  }, []);

  React.useEffect(() => {
    const fetchData = async () => {
      if (StaffID) {
        await APICheckStaffID.fetchData();
        setRequestCheckStatus(true);
        setRequestCallCheckID(true);
      }
    };
  
    fetchData();
  }, [StaffID]);
  

  React.useEffect(() => {
    if (APICheckStaffID.data || requestCallCheckID) {
      if (APICheckStaffID.data == true) {
        Toast.showToast("Lấy quyền nhân viên thành công!", ENumToastType.SUCCESS);
        handleObjectOrderChange('StaffID', StaffID);
        setIsStaff(true);
      } else {
        Toast.showToast("Mã nhân viên không hợp lệ!", ENumToastType.WARNING);
        enableInputQuantity(currentOrder.QtyRemain);
        handleObjectOrderChange('StaffID', StaffID);
      }

    }
    setRequestCallCheckID(false)
  }, [APICheckStaffID.data, requestCallCheckID])

 //#region  fetch data
  React.useEffect(() => {
    if (barcodeValue && warehouse.Code) {
      console.log(barcodeWarehouse)
      APIGetMobProductTranfer.fetchData()
    } else {
      setEditableBarcode(true)
      handleClear()
    }
  }, [barcodeWarehouse])

  //#region ERROR
  React.useEffect(() => {
    if (APIGetMobProductTranfer.error) {
      Toast.showToast("Không tìm thấy sản phẩm", ENumToastType.WARNING)
      handleClear()
    }
    // if(APICheckStaffID.error){
    //   console.log(APICheckStaffID.error)
    // }
  }, [APIGetMobProductTranfer.error]);


  //#region GETDATA
  React.useEffect(() => {
    if (APIGetMobProductTranfer.data) {
        if(APIGetMobProductTranfer.data){
          const jsonData = APIGetMobProductTranfer.data
          if (jsonData.ListOfOrders.length == 0) {
            Toast.showToast("Sản phẩm này đã nhận đủ", ENumToastType.SUCCESS)
          } else {
            setListOfOrder(jsonData.ListOfOrders)
            setCurrentOrder(jsonData.ListOfOrders[0])
            Toast.showToast('Lấy sản phẩm thành công', ENumToastType.SUCCESS)
          }
        }
        
    }
    
    // if(requestCheckStatus){

    //   const jsonData = APICheckStaffID.data
    //   console.log(jsonData)
    //   if(jsonData){
    //     Toast.showToast("Lấy quyền nhân viên thành công!", ENumToastType.SUCCESS)
    //     handleObjectOrderChange('StaffID', StaffID)
    //     setIsStaff(jsonData)
    //   }else{
    //     Toast.showToast('Mã nhân viên không hợp lệ!', ENumToastType.WARNING)
    //     enableInputQuantity(currentOrder.QtyRemain)
    //     handleObjectOrderChange('StaffID', StaffID)
    //   }
    //   setRequestCheckStatus(false)
    // }
  }, [APIGetMobProductTranfer.data, requestCheckStatus]);

  //#region  loading
  React.useEffect(() => {
    const loadingStates = [
        APIGetMobProductTranfer.loading,
        // APICheckStaffID.loading,
    ];
    
    setIsLoading(loadingStates.some(loading => loading));
}, [APIGetMobProductTranfer.loading]);

  React.useEffect(() => {
    if (statusAction.statusAction == 0) {
      handleClear()
    }
  }, [statusAction])


  React.useEffect(() => {
    if(functionCache){
        const data = JSON.parse(functionCache.toString()) 
        setListAPI(data)
    }
}, [])



  return (
    <View style={styles.container}>
       <CDialog visible={showDialog} onClose={handleCloseDialog} title={'Lỗi Server'} message={messageDialog} />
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
              style={[styles.dropdown, product?.ListOfOrders?.length > 0 ? {} : { pointerEvents: 'none' }]}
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
        <TouchableOpacity onPress={() => handleRequestStaff()} style={[styles.btnAction, styles.btnDelete, listOfOrder.length > 0 ? {} : { opacity: 0.8, pointerEvents: 'none' }]}>
          <Text style={styles.textBtn}>SỬA SL</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => handleUpdateOrder(currentOrder)} style={[styles.btnAction, styles.btnNext, isDisableBtnSave ? { opacity: 0.8, pointerEvents: 'none' } : {}]}>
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
  const [listTransferReceiving, setListTransferReceiving] = React.useState([])
  const [isLoaing, setIsLoading] = React.useState(false)
  const token = zustandMMKVStorage.getItem('token');
  const [warehouse, setWarehouse] = React.useState<MWarehouseModel | null>(null);
  const [listCodeOrder, setListCodeOrder] = React.useState<any>([])

  //Dialog
  const [showDialog, setShowDialog] = React.useState(false)
  const [messageDialog, setMessageDialog] = React.useState('')

  const functionCache = zustandMMKVStorage.getItem(ENUM_FUNCTION_NAME.RECIEVE_TRANFER_FUNCTION);

  const [listAPIFunction, setListAPI] = React.useState(new MFunctionModuleModel())
  const getLinkAPI = async(nameAPI: string) => {
      const API = await listAPIFunction.ListAPI.find(item => item.Variable == nameAPI)
      return API.API
  }

  const GetMobAllTranfer = async (CodeWarehouse: number) => {
    setIsLoading(true)
    const urlAPI: string = await getLinkAPI("GetMobAllTranfer")
    try {
      const response = await fetch(urlAPI, {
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
      if (!jsonData.Message) {
        setListTransfer(jsonData)

      } else {
        setShowDialog(true)
        setMessageDialog(jsonData.Message)

      }
      setIsLoading(false)
    } catch {
      setIsLoading(false)
    }
  }

  const GetMobAllTranferReceiving = async (CodeWarehouse: number) => {
    setIsLoading(true)
    const urlAPI: string = await getLinkAPI("GetMobAllTranferReceiving")
    try {
      const response = await fetch(urlAPI, {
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
      if (!jsonData.Message) {
        setListTransferReceiving(jsonData)
      } else {
        setShowDialog(true)
        setMessageDialog(jsonData.Message)
      }
      setIsLoading(false)
    } catch {
      setIsLoading(false)
    }
  }

  const APIUpdateMobFinishTranfer = async (intList: number[]) => {
    setIsLoading(true)
    const urlAPI: string = await getLinkAPI("UpdateMobFinishTranfer")
    try {
      const response = await fetch(urlAPI, {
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
      if (!jsonData.Message) {
        Toast.showToast('Hoàn tất đơn hàng thành công!', ENumToastType.SUCCESS)
        GetMobAllTranfer(warehouse.Code);
        GetMobAllTranferReceiving(warehouse.Code)
      } else {
        setShowDialog(true)
        setMessageDialog(jsonData.Message)
      }
      setIsLoading(false)
    } catch (error) {
      Toast.showToast(error, ENumToastType.ERROR)
      setIsLoading(false)
    }
  }

  const handleValueChangeReceiving = (code, newValue) => {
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

  const handleValueChangeReceived = (code, newValue) => {
    const updatedData = listTransferReceiving.map(item => {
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

  const handleComplate = () => {
    APIUpdateMobFinishTranfer(listCodeOrder)
  }

  
  const handleCloseDialog = () => {
    setShowDialog(false); // Đóng modal
  };


  React.useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchWarehouse();
      if(functionCache){
        const data = JSON.parse(functionCache.toString()) 
        setListAPI(data)
    }
    });

    return unsubscribe
  }, [navigation]);

  React.useEffect(() => {
    if (warehouse) {
      GetMobAllTranfer(warehouse.Code);
      GetMobAllTranferReceiving(warehouse.Code)
    }
  }, [warehouse]);

  
  React.useEffect(() => {
   
}, [])

  return (
    <View style={styles.container}>
      <CDialog visible={showDialog} onClose={handleCloseDialog} title={'Lỗi Server'} message={messageDialog} />
      <CLoading loading={isLoaing} />
      <View style={styles.body}>
        <View style={[styles.area, styles.orderProgress]}>
          <Text style={styles.title}>Đơn hàng ĐANG NHẬN</Text>
          <FlatList
            style={styles.listOrder}
            data={listTransfer.filter(item => item.OrderNo)} 
            numColumns={1}
            keyExtractor={(item, index) => index.toString()}
            showsVerticalScrollIndicator={false}
            scrollEnabled={true}
            renderItem={({ item }) =>
              <TouchableOpacity onPress={() => handleValueChangeReceiving(item.Code, !item.checked)} style={styles.itemList}>
                <CheckBox
                  tintColors={{ true: palette.DarkGreen, false: palette.DarkGreen }}
                  disabled={false}
                  value={item.checked}
                  onValueChange={(newValue) => handleValueChangeReceiving(item.Code, newValue)}
                />
                <Text style={styles.textItemOrder}>{item.OrderNo}</Text>
              </TouchableOpacity>
            }
          />
        </View>

        <View style={[ styles.orderRecieved]}>
          <Text style={styles.title}>Đơn hàng ĐÃ NHẬN</Text>
          <FlatList
            // style={styles.listOrder}
            data={listTransferReceiving} 
            numColumns={1}
            keyExtractor={(item, index) => index.toString()}
            showsVerticalScrollIndicator={false}
            scrollEnabled={true}
            renderItem={({ item }) =>
              <View style={styles.layoutrecieved}>
                  <View style={styles.orderRecievedBlock1}>
                    <Text style={styles.textRecived}>{item.ItemName}</Text>
                    <Text style={styles.textRecived}>{item.Barcode}</Text>
                  </View>
                  <View style={styles.orderRecievedBlock2}>
                    <Text style={styles.textQRecived}>{item.Quantity}</Text>
                  </View>
              </View>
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
