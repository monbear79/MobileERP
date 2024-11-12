import { BackHandler, Button, FlatList, Image, ScrollView, Text, TextInput, ToastAndroid, TouchableOpacity, View } from "react-native"
import * as React from 'react';
import styles from "./SrcProductLookupStyle";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faQrcode } from "@fortawesome/free-solid-svg-icons";
import CheckBox from '@react-native-community/checkbox';
import { palette } from "@/theme/themes";
import CCustomInput from "@/shared/components/C-CustomInput/CCustomInput";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import { MWareHouseModel } from "./shared/models/M-WareHouse.model";
import { MProductInfoModel } from "./shared/models/M-ProductInfo.model";
import { zustandMMKVStorage } from "@/shared/utils/storage";
import { MWareHouseStockModel } from "./shared/models/M-WareHouseStock.model";
import MReponseModel from "@/shared/models/M-Reponse.model";
import useApiHook from "@/shared/services/axios-service";
import { API_METHOD_ENUM } from "@/shared/enum/api-method.enum";
import CLoading from "@/shared/components/C-Loading/C-Loading";
import CDialog from "@/shared/components/C-Dialog/C-Dialog";
import CToast from "@/shared/components/C-Toast/C-CustomToast/C-CustomToast";
import { useToast } from "@/shared/contexts/toast.context";
import { ENumToastType } from "@/shared/enum/toast-type.enum";
import { useApiService } from "@/shared/services/api-service";
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum";
import MFunctionModuleModel from "../Dashborad/shared/models/M-FunctionModule.model";
import { ENUM_FUNCTION_NAME } from "@/shared/enum/function-name.enum";
import useApiFunction from "@/shared/services/hooks/useApiFunction";
import { MRequestGetStockModel } from "./shared/models/M-RequestGetStock.model";
// import { error } from "console";


const SrcProductLookup: React.FC<{ navigation: any; route: any }> = ({ route }) => {
  //#region Variable
  const navigation: NavigationProp<{ [key: string]: any }> = useNavigation()
  const { showToast } = useToast();
  const [listWarehouseStock, setListWarehouseStock] = React.useState<MWareHouseStockModel[]>([])
  const [currentWarehouseIDChange, setCurrentWarehouseIDChange] = React.useState()
  const [currentWarehouseChange, setCurrentWarehouseChange] = React.useState<MWareHouseStockModel>()
  const [barcode, setBarcode] = React.useState('')
  const [product, setProduct] = React.useState<MProductInfoModel>()
  const [listIDWareHouse, setListIDWareHouse] = React.useState([])
  const [listWarehouseStockError, setListWarehouseStockError] = React.useState([])

  const [requestGetStock, setRequestGetStock] = React.useState<MRequestGetStockModel>()
  const [statusGetStock, setStatusGetStock] = React.useState(-1)

  //Loading
  const token = zustandMMKVStorage.getItem('token');
  const [loading, setLoading] = React.useState(false)

  //Dialog
  const [showDialog, setShowDialog] = React.useState(false)
  const [messageDialog, setMessageDialog] = React.useState('')

  //api service
  const functionCache = zustandMMKVStorage.getItem(ENUM_FUNCTION_NAME.PRODUCT_LOOKUP_FUNCTION);
  const apiFunction = useApiFunction(functionCache);

  //REQUEST API
  const [requestGetAllWarehouse, setRequestGetAllWarehouse] = React.useState(false)
  //API
  const APIGetProductInf = apiFunction.GetProductInf(barcode);
  const APIGetAllWareHouse = apiFunction.GetAllWarehouse()
  // const APIGetAllStockWarehouse = apiFunction.GetStockAllWarehouse(requestGetStock)



  const apiService = useApiService();

  const [listAPIFunction, setListAPI] = React.useState(new MFunctionModuleModel())

  const getLinkAPI = async(nameAPI: string) => {
      const API = await listAPIFunction.ListAPI.find(item => item.Variable == nameAPI)
      return API.API
  }


  //#region API
  // const APIGetProductInf = async (barcode: string) => {
  //   try {
  //     setLoading(true)
  //     if (!barcode?.trim()) {
  //       setProduct(null)
  //       setLoading(false)
  //       return
  //     }
  //     const urlAPI: string = await getLinkAPI("GetProductInf")
  //     const response = await fetch(urlAPI, {
  //       method: 'POST', // Phương thức là POST
  //       headers: {
  //         'Content-Type': 'application/json', // Định dạng dữ liệu gửi
  //         'Authorization': `Bearer ${token}`,
  //       },
  //       body: barcode
  //     });
  //     const jsonData = await response.json();
  //     console.log(jsonData)
  //     if (!jsonData.Barcode) {
  //       resetAllStockToZero()
  //       showToast('Không tìm thấy sản phẩm', ENumToastType.WARNING);
  //     } else {
  //       showToast('Lấy thông tin sản phẩm thành công', ENumToastType.SUCCESS);
  //       setProduct(jsonData)
  //     }

  //     setLoading(false)
  //   } catch (error) {
  //     showToast('Không tìm thấy sản phẩm', ENumToastType.WARNING);
  //     setLoading(false)
  //   }
  // };

  // const APIGetAllWareHouse = async () => {
  //   try {
  //     // setLoading(true)
  //     const urlAPI: string = await getLinkAPI("GetAllWarehouse")
  //     console.log(urlAPI)
  //     const response = await fetch(urlAPI, {
  //       method: 'POST', // Phương thức là POST
  //       headers: {
  //         'Content-Type': 'application/json', // Định dạng dữ liệu gửi
  //         'Authorization': `Bearer ${token}`,
  //       },
  //       body: JSON.stringify({
  //       }),
  //     });
  //     const jsonData: MWareHouseModel[] = await response.json();

  //     if (jsonData) {
  //       handleSetListWarehouseStock(jsonData)
  //       // setLoading(false)
  //     } else {
  //       setShowDialog(true)
  //       setMessageDialog("Không tìm thấy Kho")
  //     }
  //   } catch (error) {
  //     setShowDialog(true)
  //     setMessageDialog(error)
  //     // setLoading(false)
  //   }
  // };

//todo - config lại sau
  const APIGetAllStockWarehouse = async (barcode, warehosue, status) => {
    const ime = zustandMMKVStorage.getItem("IMEI");
    const printerCode = zustandMMKVStorage.getItem("PrinterCode");
    const company = zustandMMKVStorage.getItem("Company");
    try {
      setLoading(true)
      if (!barcode?.trim() || listIDWareHouse.length == 0) {
        //optional
        resetAllStockToZero()
        return
      }
      const requestBody = {
        Barcode: barcode,
        ListOfWH: warehosue,
      };
      const urlAPI: string = await getLinkAPI("GetStockAllWarehouse")
      const response = await fetch(urlAPI, {
        method: 'POST', // Phương thức là POST
        headers: {
          'Content-Type': 'application/json', // Định dạng dữ liệu gửi
          'Authorization': `Bearer ${token}`,
          'Company': company ? JSON.parse(company.toString()) : 1,
          'IME': ime ? JSON.parse(ime.toString()) : '',
          'PrinterCode': printerCode ? JSON.parse(printerCode.toString()) : '', 
        },
        
        body: JSON.stringify(requestBody)
      });
      
      const jsonData = await response.json();
      if (!jsonData.Message) {
        await handleSeStockWareHouse(jsonData[0])
        if (status == 0) {
          showToast('Lấy số lượng tồn thành công', ENumToastType.SUCCESS);
        }
      } else {
        setShowDialog(true)
        setMessageDialog(jsonData.Message)
        if (status == 0) {
          await handleUncheckWarehouse(currentWarehouseChange)
        } else {
          listWarehouseStockError.push(warehosue)
        }
      }
      setLoading(false)
    } catch (error) {
      setLoading(false)
      setShowDialog(true)
      setMessageDialog(error)
    }
  };

  //#region Function Logic
  /**
   * Hàm kiểm tra tên và thay đổi UI
   * @param name 
   * @returns 
   */
  const checkNameProduct = (name) => {
    if (!name) {
      return { name: 'Tên sản phẩm', haveProduct: false }
    } else {
      return { name: name, haveProduct: true }
    }
  }

  /**
   * Hàm goback navigation
   */
  const handleBack = () => {
    navigation.navigate(ENUM_SCREEN_NAME.DASHBOARD_SCREEN)
  }

  /**
   * Hàm bắt sự kiện khi checkbox thay đổi
   * @param code 
   * @param newValue 
   */
  const handleValueChange = (warehosue, newValue) => {
    setCurrentWarehouseChange(warehosue)
    const updatedData = listWarehouseStock.map(item => {
      if (item.Code === warehosue.Code) {
        return { ...item, Checked: newValue };
      }
      return item;
    });

    setListWarehouseStock(updatedData);
    handleSelectedWareHouse(warehosue.Code)
  };

  //   /**
  //  * Hàm bắt sự kiện khi checkbox thay đổi
  //  * @param code 
  //  * @param newValue 
  //  */
  const handleUncheckWarehouse = (warehosue) => {
    setListWarehouseStock(prevList => {
      const updatedData = prevList.map(item => {
        if (item.Code === warehosue.Code) {
          return { ...item, Checked: false };
        }
        return item;
      });
      return updatedData;
    });
    handleSelectedWareHouse(warehosue.Code);
  };


  const handleUncheckWarehouseByID = (ID) => {
    setListWarehouseStock(prevList => {
      const updatedData = prevList.map(item => {
        if (item.Code === ID) {
          return { ...item, Checked: false };
        }
        return item;
      });
      return updatedData;
    });
    handleSelectedWareHouse(ID);
  };

  /**
   * Hàm get barcode ở component
   * @param data 
   */
  const handleGetBarcode = (data) => {
    setBarcode(data)
  }

  /**
   * Hàm add giá trị vào danh sách warehosue stock
   * @param data 
   */
  const handleSetListWarehouseStock = (data) => {
    const dataMap = data.map(item => ({
      Code: item.Code,
      Stock: 0,
      WHName: item.WHName,
      ShortName: item.ShortName,
      Checked: false
    }))
    setListWarehouseStock(dataMap)
  }

  /**
   * Hàm thêm các thêm các warehouse vừa select
   * @param ID 
   */
  const handleSelectedWareHouse = (ID) => {
    const index = listIDWareHouse.findIndex((item) => item == ID);
    if (index === -1) {
      setListIDWareHouse([...listIDWareHouse, ID]);
      setCurrentWarehouseIDChange(ID)
    } else {
      setListIDWareHouse(listIDWareHouse.filter((item) => item !== ID));
      setCurrentWarehouseIDChange(null)
    }
  };

  const handleSeStockWareHouse = (stockData) => {
    setListWarehouseStock(prevList => {
      // Tạo một bản sao của listWarehouseStock để không làm thay đổi mảng gốc
      const updatedWareHouse = [...prevList];
      const index = updatedWareHouse.findIndex(item => item.Code == stockData?.Warehouse);
      if (index !== -1) {
        // Cập nhật giá trị Stock mới
        updatedWareHouse[index] = {
          ...updatedWareHouse[index], // Giữ lại các thuộc tính khác
          Stock: stockData.Stock // Cập nhật giá trị Stock mới từ stockData
        };
      }
      return updatedWareHouse;
    });
  };


  const resetAllStockToZero = () => {
    // Tạo một bản sao của listWarehouseStock và set Stock của tất cả các item về 0
    const updatedWareHouse = listWarehouseStock.map(item => ({
      ...item, // Giữ lại các thuộc tính khác của item
      Stock: 0 // Set giá trị Stock về 0
    }));

    // Cập nhật listWarehouseStock với giá trị mới
    setListWarehouseStock(updatedWareHouse);
  };

  const handleCloseDialog = () => {
    setShowDialog(false); // Đóng modal
  };

  React.useEffect(() => {
    const fetch = async() => {
      if(functionCache){
        const data = await JSON.parse(functionCache.toString()) 
        await setListAPI(data)

      }
    }
     fetch()

}, [])


  //#region Hook Effect
  React.useEffect(() => {
    if (listAPIFunction.ModuleID) {
      APIGetAllWareHouse.fetchData()
      setRequestGetAllWarehouse(true)
    }


  }, [listAPIFunction])
  // const [param, setParam] = React.useState(null);
  // var api = apiFunction.GetStockAllWarehouse(param);
  // React.useEffect(() => {
  //   for(var i = 1; i < 5; i++){
  //     setParam(i);

  //     api.fetchData();
  //   }

  // }, [])
 

  React.useEffect(() => {
    if(barcode){
      APIGetProductInf.fetchData()
    }
  }, [barcode])

  React.useEffect(() => {
    if (product?.Barcode && currentWarehouseIDChange) {
      let req: MRequestGetStockModel = {
        Barcode: barcode,
        ListOfWH: [currentWarehouseIDChange]
      }
      setStatusGetStock(0)
      setRequestGetStock(req)

      APIGetAllStockWarehouse(barcode, [currentWarehouseIDChange], 0)
    }
  }, [currentWarehouseIDChange])


  React.useEffect(() => {
    const fetchData = async () => {
      if (product?.Barcode) {
        try {
          for (const element of listIDWareHouse) {
            await APIGetAllStockWarehouse(barcode, [element], 1);
          }
          if (listIDWareHouse.length > 0) {
            showToast('Lấy số lượng tồn thành công', ENumToastType.SUCCESS);
          }

          if (listWarehouseStockError.length > 0) {
            listWarehouseStockError.forEach(element => {
              handleUncheckWarehouseByID(element[0])
            });
          }
        } catch (error) {
          console.log("Có lỗi xảy ra:", error);
        } finally {
        }
      }
    };

    fetchData();
  }, [product]);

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

  //API RETURN
  React.useEffect(() => {
    if(APIGetProductInf.error){
        resetAllStockToZero()
        showToast('Không tìm thấy sản phẩm', ENumToastType.WARNING);
        return
    }

    if(APIGetAllWareHouse.error){
      showToast('Lỗi khi tìm kho', ENumToastType.WARNING);
      return
  }

    if(APIGetProductInf.data){
      showToast('Lấy thông tin sản phẩm thành công', ENumToastType.SUCCESS);
      setProduct(APIGetProductInf.data)
    }

    if(APIGetAllWareHouse.data && requestGetAllWarehouse){
      handleSetListWarehouseStock(APIGetAllWareHouse.data)
      setRequestGetAllWarehouse(false)
    }

  }, [APIGetProductInf.data, APIGetAllWareHouse.data,APIGetProductInf.error, APIGetAllWareHouse.error])


  //#region  loading
  React.useEffect(() => {
    const loadingStates = [
      APIGetProductInf.loading,
      APIGetAllWareHouse.loading,
    ];

    setLoading(loadingStates.some(loading => loading));
  }, [APIGetProductInf.loading, APIGetAllWareHouse.loading]);

  //#region Render UI
  return (
    <View>
      <CLoading loading={loading} />
      <CDialog visible={showDialog} onClose={handleCloseDialog} title={'Lỗi Server'} message={messageDialog} />
      <ScrollView>

        <View style={styles.container}>
          {/* Barcode */}
          <View style={[styles.area, styles.area1]} >
            <View style={styles.barcodeArea}>
              <CCustomInput isFocus={true} onBlurValue={handleGetBarcode} label="Barcode" showScanButton={true} />
              <View style={styles.area}>
                <Text style={checkNameProduct(product?.VNName).haveProduct ? styles.nameProduct : styles.noName}>{checkNameProduct(product?.VNName).name}</Text>
              </View>
            </View>

            <View>
              <Image
                resizeMode="contain"
                source={product?.ImageSetting ? { uri: product.ImageSetting } : require('../../assets/images/no-product.png')}
                style={styles.imageProduct}
              />

            </View>
          </View >



          <View style={styles.area}>
            <Text style={styles.title}>Xuất xứ</Text>
            <Text style={styles.textInfo}>{product?.Origin}</Text>
          </View>

          <View style={styles.area}>
            <Text style={styles.title}>Giá bán</Text>

            {product?.BasePrice > 0 && (
              <Text style={[styles.price]}>{`${product.BasePrice}đ`}</Text>
            )}

            {product?.MembershipPrice > 0 && (
              <Text style={[styles.price, styles.priceRed]}>
                {`${product.MembershipPrice}đ`}
              </Text>
            )}

            {product?.UnitPrice > 0 && (
              <Text style={[styles.price, styles.priceGreen]}>
                {`${product.UnitPrice}đ`}
              </Text>
            )}
          </View>



          <View style={styles.area}>
            <View style={styles.headList}>
              <Text style={styles.title}>Kho</Text>
              <Text style={styles.title}>Số lượng tồn</Text>
            </View>

            <View style={styles.bodyList}>
              <FlatList
                style={styles.listWareHouse}
                data={listWarehouseStock}
                numColumns={1}
                keyExtractor={(item, index) => index.toString()}
                showsVerticalScrollIndicator={false}
                scrollEnabled={false}
                renderItem={({ item }) =>
                  <TouchableOpacity onPress={() => handleValueChange(item, !item.Checked)} >
                    <View style={styles.itemWareHouse}>
                      <View style={styles.infoWareHouse}>
                        <View style={styles.checkboxWareHouse}>
                          <CheckBox
                            tintColors={{ true: palette.DarkGreen, false: palette.DarkGreen }}
                            disabled={false}
                            value={item.Checked}
                            onValueChange={(newValue) => handleValueChange(item, newValue)}
                          />
                        </View>
                        <Text style={styles.nameWareHouse}>{item.WHName}</Text>
                      </View>

                      <View style={styles.quantityProduct}>
                        <Text style={styles.textQuantity}>{item.Stock}</Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                }
              />
            </View>
          </View>

          <View style={styles.btnArea}>
            <TouchableOpacity onPress={() => handleBack()} style={[styles.btnBack, styles.btnAction]}>
              <Text numberOfLines={1} style={styles.textBtn}>QUAY VỀ</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>

  )
}

export default SrcProductLookup
