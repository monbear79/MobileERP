import { BackHandler, Button, FlatList, Keyboard, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, useWindowDimensions, View } from "react-native"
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
import useSound from "@/shared/services/hooks/useSound";

const SrcRecieveTranferDetail: React.FC<{ route: any }> = ({ route }) => {
  const [statusActive, setStatusActive] = React.useState(0); // 0 for "ScanToReceive", 1 for "ListProductReceived"
  const [warehouse, setWarehouse] = React.useState<MWarehouseModel | undefined>();
  const navigation: NavigationProp<{ [key: string]: any }> = useNavigation();

  // Set subtitle in ScreenList
  ScreenList.find(s => {
    if (s.name === ENUM_SCREEN_NAME.RECEIVERTRANFER_DETAIL_SCREEN) {
      s.subTitle = route.params.item.WHName;
    }
  });

  // Fetch warehouse data on mount
  React.useEffect(() => {
    const warehouseReceive = zustandMMKVStorage.getItem('warehouseReceive');
    setWarehouse(JSON.parse(warehouseReceive.toString()));
  }, []);

  // Handle hardware back button
  React.useEffect(() => {
    const handleBack = () => {
      navigation.navigate(ENUM_SCREEN_NAME.RECIEVE_TRANFER_LIST_SCREEN);
      return true;
    };

    const backHandler = BackHandler.addEventListener("hardwareBackPress", handleBack);
    return () => backHandler.remove();
  }, [navigation]);

  const getReturn = (item) => {
    setStatusActive(0)
  }

  return (
    <View style={{ flex: 1, backgroundColor: palette.White}}>
      {/* Custom Tab Buttons */}
      <View style={{ flexDirection: "row", justifyContent: "space-around", backgroundColor: palette.White, height: 60 }}>
        <TouchableOpacity
          style={[styles.tabButton, statusActive === 0 && styles.activeTabButton]}
          onPress={() => setStatusActive(0)}
        >
          <Text style={[styles.tabText, statusActive === 0 && styles.activeTabText]}>QUÉT NHẬN HÀNG</Text>
        </TouchableOpacity>
        <View style={styles.line}></View>
        <TouchableOpacity
          style={[styles.tabButton, statusActive === 1 && styles.activeTabButton]}
          onPress={() => setStatusActive(1)}
        >
          <Text style={[styles.tabText, statusActive === 1 && styles.activeTabText]}>SP ĐÃ NHẬN</Text>
        </TouchableOpacity>
      </View>

      {/* Render Screen Components Based on Selected Tab */}
      <View style={{ flex: 1 }}>
        {statusActive === 0 ? <ScanToRecive /> : <ListProductReceived callBackReturn={(value) => getReturn(value)} />}
      </View>
    </View>
  );
};

const ScanToRecive = (statusAction) => {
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

  const [focusTextbox, setFocusTextbox] = React.useState(false)

  //Request API
  const [requsetCheckUpdate, setRequestCheckUpdate] = React.useState(false)
  const [requestGetProduct, setRequestGetProduct] = React.useState(false)

  //Dialog
  const [showDialog, setShowDialog] = React.useState(false)
  const [messageDialog, setMessageDialog] = React.useState('')

  const Toast = useToast()

  //api service
  const functionCache = zustandMMKVStorage.getItem(ENUM_FUNCTION_NAME.RECIEVE_TRANFER_FUNCTION);
  const apiFunction = useApiFunction(functionCache);

  // api call
  const APIGetMobProductTranfer = apiFunction.GetMobProductTranfer(barcodeWarehouse);
  const APICheckStaffID = apiFunction.CheckStaffID(StaffID)
  const APIUpdateMobProductTranfer = apiFunction.UpdateMobProductTranfer(currentOrder)


  //request Call API
  const [requestCheckStatus, setRequestCheckStatus] = React.useState(false)

  //sound
  const {handleSound} = useSound();

  const checkNameProduct = (name) => {
    if (!name) {
      return { name: 'Tên sản phẩm', haveProduct: false }
    } else {
      return { name: name, haveProduct: true }
    }
  }

  const handleGetBarcode = (data) => {
    setFocusTextbox(false)
    setBarcodeValue(data)
    handleObjectBarcodeWarehouseChange('Barcode', data)

  }

  const handleGetStaffID = (data) => {
    setFocusTextbox(false)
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

  const handleUpdateOrder = async () => {
    await APIUpdateMobProductTranfer.fetchData()
    setRequestCheckUpdate(true)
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
        const fetchedWarehouse: MWarehouseModel = await JSON.parse(fetchedWarehouseString);
        handleObjectBarcodeWarehouseChange('Warehouse', fetchedWarehouse.Code)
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
        enableInputQuantity(currentOrder.QtyRemain)
        setIsStaff(true);
        handleSound('success')
      } else {
        Toast.showToast("Mã nhân viên không hợp lệ!", ENumToastType.WARNING);
        // enableInputQuantity(currentOrder.QtyRemain);
        setFocusTextbox(true)
        handleObjectOrderChange('StaffID', StaffID);
        handleSound('error')
      }

    }
    setRequestCallCheckID(false)
  }, [APICheckStaffID.data, requestCallCheckID])

  //#region  fetch data
  React.useEffect(() => {
    const fetchProdutct = async () => {
      if (barcodeValue && warehouse.Code) {
        await APIGetMobProductTranfer.fetchData()
        setRequestGetProduct(true)
      } else {
        setEditableBarcode(true)
        handleClear()
      }
    }

    fetchProdutct()

  }, [barcodeWarehouse])

  //#region GETDATA
  React.useEffect(() => {
    if (APIGetMobProductTranfer.error) {

      Toast.showToast("Không tìm thấy sản phẩm", ENumToastType.WARNING)
      handleClear()
      setFocusTextbox(true)
      handleSound('error')
      return
    }
    if (APIUpdateMobProductTranfer.error) {
      setShowDialog(true)
      setMessageDialog(APIUpdateMobProductTranfer.error)
      return
    }

    if (APIGetMobProductTranfer.data && requestGetProduct) {
      if (APIGetMobProductTranfer.data) {
        const jsonData = APIGetMobProductTranfer.data

        if (jsonData.ListOfOrders.length == 0) {
          Toast.showToast("Sản phẩm này đã nhận đủ", ENumToastType.SUCCESS)
          handleSound('success')
        } else {
          setListOfOrder(jsonData.ListOfOrders)
          setCurrentOrder(jsonData.ListOfOrders[0])
          Toast.showToast('Lấy sản phẩm thành công', ENumToastType.SUCCESS)
          handleSound('success')
        }
        setRequestGetProduct(false)
      }

    }

    if (requsetCheckUpdate) {
      Toast.showToast('Cập nhật số lượng nhận thành công', ENumToastType.SUCCESS)
      handleClear()
      setBarcodeValue(null)
      setRequestCheckUpdate(false)
      setFocusTextbox(true)

    }
  }, [requestGetProduct, requestCheckStatus, requsetCheckUpdate, APIGetMobProductTranfer.data, APIGetMobProductTranfer.error]);


  //#region  loading
  React.useEffect(() => {
    const loadingStates = [
      APIGetMobProductTranfer.loading,
      APICheckStaffID.loading,
      APIUpdateMobProductTranfer.loading
    ];

    setIsLoading(loadingStates.some(loading => loading));
  }, [APIGetMobProductTranfer.loading, APICheckStaffID.loading, APIUpdateMobProductTranfer.loading]);

  React.useEffect(() => {
    if (statusAction.statusAction == 0) {
      handleClear()
    }
  }, [statusAction])


  return (
    <View style={styles.container}>
      <CDialog visible={showDialog} onClose={handleCloseDialog} title={'Lỗi Server'} message={messageDialog} />
      <CLoading loading={isLoading} />
      <View style={styles.body}>

        {/* Barcode */}
        <View style={styles.area} >
          <CCustomInput showSoftInputOnFocus={false} selectTextOnFocus={true} isFocus={true} requestFocus={focusTextbox} secureTextEntry={statusInput == 1 ? false : true} editable={editableBarcode} value={statusInput == 1 ? barcodeValue : StaffID} onBlurValue={statusInput == 1 ? handleGetBarcode : handleGetStaffID} showScanButton={true} label="Barcode" />
        </View >

        {/* Đơn hàng và số lượng hàng */}
        <View style={styles.rowSecond}>
          <View style={[styles.area, styles.areaOrder]}>
            <Text style={styles.title}>Đơn hàng</Text>
            <Dropdown
              style={[styles.dropdown]}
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
            <CCustomInput isNumber={true} onBlurValue={(value) => enableInputQuantity(value)} typeInput="numeric" value={currentOrder?.QtyRemain.toString()} label="Số lượng nhận" editable={isStaff ? true : false} />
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
        <TouchableOpacity onPress={() => handleUpdateOrder()} style={[styles.btnAction, styles.btnNext, isDisableBtnSave ? { opacity: 0.8, pointerEvents: 'none' } : {}]}>
          <Text style={styles.textBtn}>LƯU</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}


//#region Sản phẩm đã nhận
class ListProductReceivedProps {
  callBackReturn: (any) => void
}
const ListProductReceived: React.FC<ListProductReceivedProps> = ({ callBackReturn }) => {
  const navigation: NavigationProp<{ [key: string]: any }> = useNavigation();
  const Toast = useToast()

  const [listTransfer, setListTransfer] = React.useState([])
  const [listTransferReceiving, setListTransferReceiving] = React.useState([])
  const [isLoaing, setIsLoading] = React.useState(false)
  const token = zustandMMKVStorage.getItem('token');
  const [warehouse, setWarehouse] = React.useState<MWarehouseModel | null>(new MWarehouseModel());
  const [listCodeOrder, setListCodeOrder] = React.useState<any>([])

  //Dialog
  const [showDialog, setShowDialog] = React.useState(false)
  const [messageDialog, setMessageDialog] = React.useState('')

  const functionCache = zustandMMKVStorage.getItem(ENUM_FUNCTION_NAME.RECIEVE_TRANFER_FUNCTION);
  const apiFunction = useApiFunction(functionCache);

  //request API
  const [reqGetData, setReqGetData] = React.useState(false)
  const [reqMobAllTranfer, setReqMobAllTranfer] = React.useState(false)
  const [reqGetMobAllTranferReceiving, setReqGetMobAllTranferReceiving] = React.useState(false)
  const [reqUpdateMobFinishTranfer, setReqUpdateMobFinishTranfer] = React.useState(false)

  //API
  const APIGetMobAllTranfer = apiFunction.GetMobAllTranfer(warehouse.Code);
  const APIGetMobAllTranferReceiving = apiFunction.GetMobAllTranferReceiving(warehouse.Code);
  const APIUpdateMobFinishTranfer = apiFunction.UpdateMobFinishTranfer(listCodeOrder)

    //sound
    const {handleSound} = useSound();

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

  const handleBack = () => {
    callBackReturn(true)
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

  const handleComplate = async () => {
    if (listCodeOrder) {
      await APIUpdateMobFinishTranfer.fetchData()
      setReqUpdateMobFinishTranfer(true)
    }

  }


  const handleCloseDialog = () => {
    setShowDialog(false); // Đóng modal
  };


  React.useEffect(() => {
    const fetchAPIGetMobProductTranfer = async () => {
      await APIGetMobAllTranfer.fetchData();
      setReqMobAllTranfer(true)
    }
    const fetchAPIGetMobAllTranferReceiving = async () => {
      await APIGetMobAllTranferReceiving.fetchData()
      setReqGetMobAllTranferReceiving(true)
    }

    const fetchData = async () => {
      if (warehouse.Code) {
        await fetchAPIGetMobProductTranfer()
        await fetchAPIGetMobAllTranferReceiving()
      }
    }

    fetchData()


  }, [warehouse, reqGetData]);


  React.useEffect(() => {
    fetchWarehouse();
  }, [])

  //API Return and ERROR
  React.useEffect(() => {
    if (APIGetMobAllTranfer.error || APIGetMobAllTranferReceiving.error || APIUpdateMobFinishTranfer.error) {
      setShowDialog(true);
      setMessageDialog(
        APIGetMobAllTranfer.error ||
        APIGetMobAllTranferReceiving.error ||
        APIUpdateMobFinishTranfer.error
      );
      return
    }


    if (reqMobAllTranfer) {
      setListTransfer(APIGetMobAllTranfer.data)
      setReqMobAllTranfer(false)
    }

    if (reqGetMobAllTranferReceiving) {
      setListTransferReceiving(APIGetMobAllTranferReceiving.data)
      setReqGetMobAllTranferReceiving(false)
    }

    if (reqUpdateMobFinishTranfer) {
      Toast.showToast('Hoàn tất đơn hàng thành công!', ENumToastType.SUCCESS)
      setReqGetData(!reqGetData)
      setReqUpdateMobFinishTranfer(false)
    }

  }, [reqMobAllTranfer, reqGetMobAllTranferReceiving, reqUpdateMobFinishTranfer, APIGetMobAllTranfer.error, APIGetMobAllTranferReceiving.error, APIUpdateMobFinishTranfer.error])

  React.useEffect(() => {
    const loadingStates = [
      APIGetMobAllTranfer.loading,
      APIGetMobAllTranferReceiving.loading,
      APIUpdateMobFinishTranfer.loading
    ];

    setIsLoading(loadingStates.some(loading => loading));
  }, [APIGetMobAllTranfer.loading, APIGetMobAllTranferReceiving.loading, APIUpdateMobFinishTranfer.loading]);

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

        <View style={[styles.orderRecieved]}>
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
