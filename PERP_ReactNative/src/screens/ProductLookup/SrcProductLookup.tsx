import {
  BackHandler,
  Button,
  FlatList,
  Image,
  ScrollView,
  Text,
  TextInput,
  ToastAndroid,
  TouchableOpacity,
  View,
} from "react-native";
import * as React  from "react";
import styles from "./SrcProductLookupStyle";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faQrcode } from "@fortawesome/free-solid-svg-icons";
import CheckBox from "@react-native-community/checkbox";
import { palette } from "@/theme/themes";
import CCustomInput from "@/shared/components/C-CustomInput/CCustomInputForCartRepairing";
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
import useSound from "@/shared/services/hooks/useSound";
// import { error } from "console";

const SrcProductLookup: React.FC<{ route?: any }> = ({ route }) => {

  //#region Variable
  const navigation: NavigationProp<{ [key: string]: any }> = useNavigation();
  const { showToast } = useToast();
  const [listWarehouseStock, setListWarehouseStock] = React.useState<
    MWareHouseStockModel[]
  >([]);
  const [currentWarehouseIDChange, setCurrentWarehouseIDChange] =
    React.useState();
  const [currentWarehouseChange, setCurrentWarehouseChange] =
    React.useState<MWareHouseStockModel>();
  const [barcode, setBarcode] = React.useState("");
  const [product, setProduct] = React.useState<MProductInfoModel>();
  const [listIDWareHouse, setListIDWareHouse] = React.useState([]);
  const [listWarehouseStockError, setListWarehouseStockError] = React.useState(
    []
  );

  const [requestGetStock, setRequestGetStock] =
    React.useState<MRequestGetStockModel>();
  const [statusGetStock, setStatusGetStock] = React.useState(-1);

  const [selectCode, setSelectCode] = React.useState(false);
  const [requestFocusCode, setRequestFocusCode] = React.useState(false);

  //Loading
  const token = zustandMMKVStorage.getItem("token");
  const [loading, setLoading] = React.useState(false);

  //Dialog
  const [showDialog, setShowDialog] = React.useState(false);
  const [messageDialog, setMessageDialog] = React.useState("");

  //api service
  const functionCache = zustandMMKVStorage.getItem(
    ENUM_FUNCTION_NAME.PRODUCT_LOOKUP_FUNCTION
  );
  const apiFunction = useApiFunction(functionCache);

  //REQUEST API
  const [requestGetAllWarehouse, setRequestGetAllWarehouse] =
    React.useState(false);
  //API
  const APIGetProductInf = apiFunction.GetProductInf();
  const APIGetAllWareHouse = apiFunction.GetAllWarehouse();
  // const APIGetAllStockWarehouse = apiFunction.GetStockAllWarehouse(requestGetStock)

  //sound
  const { handleSound } = useSound();

  const apiService = useApiService();

  const [listAPIFunction, setListAPI] = React.useState(
    new MFunctionModuleModel()
  );

  const getLinkAPI = async (nameAPI: string) => {
    const API = await listAPIFunction.ListAPI.find(
      (item) => item.Variable == nameAPI
    );
    return API.API;
  };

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
  const APIGetAllStockWarehouse = async (barcode, warehouse, status) => {
    const ime = zustandMMKVStorage.getItem("IMEI");
    const printerCode = zustandMMKVStorage.getItem("PrinterCode");
    const company = zustandMMKVStorage.getItem("Company");
    try {
      if (status == 0) {
        setLoading(true);
      }

      if (!barcode?.trim() || listIDWareHouse.length == 0) {
        resetAllStockToZero();
        return null;
      }

      const requestBody = {
        Barcode: barcode,
        ListOfWH: warehouse,
      };

      const urlAPI = await getLinkAPI("GetStockAllWarehouse");
      const response = await fetch(urlAPI, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          Company: company ? JSON.parse(company.toString()) : 1,
          IME: ime ? JSON.parse(ime.toString()) : "",
          PrinterCode: printerCode ? JSON.parse(printerCode.toString()) : "",
        },
        body: JSON.stringify(requestBody),
      });

      const jsonData = await response.json();

      if (!jsonData.Message) {
        await handleSeStockWareHouse(jsonData[0]);
        if (status == 0) {
          showToast("Lấy số lượng tồn thành công", ENumToastType.SUCCESS);
        }
        return {
          success: true,
          warehouse: warehouse[0],
        };
      } else {
        if (status == 0) {
          await handleUncheckWarehouse(currentWarehouseChange);
          setShowDialog(true);
          setMessageDialog(jsonData.Message);
        }
        return {
          success: false,
          warehouse: warehouse[0],
          message: jsonData.Message,
        };
      }
    } catch (error) {
      if (status == 0) {
        setShowDialog(true);
        setMessageDialog(error.toString());
      }
      return {
        success: false,
        warehouse: warehouse[0],
        message: error.toString(),
      };
    } finally {
      setLoading(false);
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
      return { name: "Tên sản phẩm", haveProduct: false };
    } else {
      return { name: name, haveProduct: true };
    }
  };

  /**
   * Hàm goback navigation
   */
  const handleBack = () => {
    navigation.navigate(ENUM_SCREEN_NAME.DASHBOARD_SCREEN);
  };

  /**
   * Hàm bắt sự kiện khi checkbox thay đổi
   * @param code
   * @param newValue
   */
  const handleValueChange = (warehosue, newValue) => {
    //reset state
    if (newValue == false) {
      listWarehouseStock.find((s) => {
        if (s.Code == warehosue.Code && s.Checked != newValue) {
          return (s.Stock = 0);
        }
      });
    }

    setCurrentWarehouseChange(warehosue);
    const updatedData = listWarehouseStock.map((item) => {
      if (item.Code === warehosue.Code) {
        return { ...item, Checked: newValue };
      }
      return item;
    });

    setListWarehouseStock(updatedData);

    handleSelectedWareHouse(warehosue.Code);
  };

  //   /**
  //  * Hàm bắt sự kiện khi checkbox thay đổi
  //  * @param code
  //  * @param newValue
  //  */
  const handleUncheckWarehouse = (warehosue) => {
    setListWarehouseStock((prevList) => {
      const updatedData = prevList.map((item) => {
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
    setListWarehouseStock((prevList) => {
      const updatedData = prevList.map((item) => {
        if (item.Code === ID) {
          return { ...item, Checked: false };
        }
        return item;
      });

      return updatedData;
    });
    handleSelectedWareHouse(ID);
  };

  const GetProductInfo = async (barcode: string) => {
    try {
      const result = await APIGetProductInf.fetchData(barcode);
      if (result) {
        handleSound("success");
        showToast("Lấy thông tin sản phẩm thành công", ENumToastType.SUCCESS);
        setProduct(result);
      }
    } catch (error) {}
  };

  /**
   * Hàm get barcode ở component
   * @param data
   */
  const handleGetBarcode = (data) => {
    setSelectCode(false);
    setRequestFocusCode(false);
    if (data) {
      // if (barcode == data) {
      GetProductInfo(data);
      // }
      setBarcode(data);
    } else {
      setProduct(new MProductInfoModel());
      resetAllStockToZero();
      showToast("Barcode không được để trống", ENumToastType.WARNING);
    }
  };

  /**
   * Hàm add giá trị vào danh sách warehosue stock
   * @param data
   */
  const handleSetListWarehouseStock = (data) => {
    const dataMap = data.map((item) => ({
      Code: item.Code,
      Stock: 0,
      WHName: item.WHName,
      ShortName: item.ShortName,
      Checked: false,
    }));
    setListWarehouseStock(dataMap);
  };

  /**
   * Hàm thêm các thêm các warehouse vừa select
   * @param ID
   */
  const handleSelectedWareHouse = (ID) => {
    const index = listIDWareHouse.findIndex((item) => item == ID);
    if (index === -1) {
      setListIDWareHouse([...listIDWareHouse, ID]);
      setCurrentWarehouseIDChange(ID);
    } else {
      setListIDWareHouse(listIDWareHouse.filter((item) => item !== ID));
      setCurrentWarehouseIDChange(null);
    }
  };

  const handleSeStockWareHouse = (stockData) => {
    setListWarehouseStock((prevList) => {
      // Tạo một bản sao của listWarehouseStock để không làm thay đổi mảng gốc
      const updatedWareHouse = [...prevList];
      const index = updatedWareHouse.findIndex(
        (item) => item.Code == stockData?.Warehouse
      );
      if (index !== -1) {
        // Cập nhật giá trị Stock mới
        updatedWareHouse[index] = {
          ...updatedWareHouse[index], // Giữ lại các thuộc tính khác
          Stock: stockData.Stock, // Cập nhật giá trị Stock mới từ stockData
        };
      }
      return updatedWareHouse;
    });
  };

  const resetAllStockToZero = () => {
    // Tạo một bản sao của listWarehouseStock và set Stock của tất cả các item về 0
    const updatedWareHouse = listWarehouseStock.map((item) => ({
      ...item, // Giữ lại các thuộc tính khác của item
      Stock: 0, // Set giá trị Stock về 0
    }));

    // Cập nhật listWarehouseStock với giá trị mới
    setListWarehouseStock(updatedWareHouse);
    setProduct(new MProductInfoModel());
  };

  const handleCloseDialog = () => {
    setShowDialog(false); // Đóng modal
  };

// Trả về mảng mã vị trí dạng string, loại null/empty & bỏ trùng
const extractLocationCodes = (src: any): string[] => {
  if (!src) return [];
  if (Array.isArray(src)) {
    const codes = src
      .map((x) => {
        if (typeof x === "string") return x;
        // hỗ trợ vài key tên phổ biến
        return x?.LocationCode ?? x?.Code ?? x?.Location ?? x?.ZoneCode ?? null;
      })
      .filter(Boolean)
      .map((s) => String(s).trim())
      .filter((s) => s.length > 0);

    // unique, giữ nguyên thứ tự
    return Array.from(new Set(codes));
  }

  // Nếu API trả về 1 chuỗi "A01, A02"
  if (typeof src === "string") {
    return src
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
  }

  return [];
};
const locationText = React.useMemo(() => {
  const codes = extractLocationCodes(product?.ListLocation);
  return codes.join(", ");
}, [product?.ListLocation]);

  React.useEffect(() => {
    const fetch = async () => {
      if (functionCache) {
        const data = await JSON.parse(functionCache.toString());
        await setListAPI(data);
      }
    };
    fetch();
  }, []);

  //#region Hook Effect
  React.useEffect(() => {
    if (listAPIFunction.ModuleID) {
      APIGetAllWareHouse.fetchData();
      setRequestGetAllWarehouse(true);
    }
  }, [listAPIFunction]);
  // const [param, setParam] = React.useState(null);
  // var api = apiFunction.GetStockAllWarehouse(param);
  // React.useEffect(() => {
  //   for(var i = 1; i < 5; i++){
  //     setParam(i);

  //     api.fetchData();
  //   }

  // }, [])

  // React.useEffect(() => {
  //   if (barcode) {
  //     APIGetProductInf.fetchData();
  //   }
  // }, [barcode]);

  React.useEffect(() => {
    if (product?.Barcode && currentWarehouseIDChange) {
      let req: MRequestGetStockModel = {
        Barcode: barcode,
        ListOfWH: [currentWarehouseIDChange],
      };
      setStatusGetStock(0);
      setRequestGetStock(req);
      APIGetAllStockWarehouse(barcode, [currentWarehouseIDChange], 0);

      console.log("fetch từng item");
    }
  }, [currentWarehouseIDChange]);

  // Thêm state để theo dõi tiến trình
  const [isLoadingWareHouses, setIsLoadingWareHouses] = React.useState(false);

  React.useEffect(() => {
    const fetchData = async () => {
      if (product?.Barcode) {
        try {
          setIsLoadingWareHouses(true);
          let completedWarehouses = 0;

          // Tạo mảng promises với callback để cập nhật tiến trình
          const fetchPromises = listIDWareHouse.map((warehouseId) => {
            return APIGetAllStockWarehouse(barcode, [warehouseId], 1).then(
              (result) => {
                completedWarehouses++;
                setIsLoadingWareHouses(warehouseId);
                return result;
              }
            );
          });

          // Thực thi tất cả promises song song - đa luồng
          const results = await Promise.all(fetchPromises);

          // Xử lý kết quả
          const errors = results.filter((result) => !result.success);
          const successes = results.filter((result) => result.success);

          // Xử lý thành công
          if (successes.length > 0) {
            showToast("Lấy số lượng tồn thành công", ENumToastType.SUCCESS);
          }

          // Xử lý lỗi
          if (errors.length > 0) {
            errors.forEach((error) => {
              handleUncheckWarehouseByID(error.warehouse);
            });

            const errorMessages = errors
              .map((error) => error.message)
              .join("\n");
            setShowDialog(true);
            setMessageDialog(errorMessages);
          }
        } catch (error) {
          console.log("Có lỗi xảy ra:", error);
          setShowDialog(true);
          setMessageDialog(error.toString());
        } finally {
          setIsLoadingWareHouses(false);
        }
      }
    };

    fetchData();
  }, [product]);

  React.useEffect(() => {
    const backAction = () => {
      handleBack();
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
    if (APIGetProductInf.error) {
      resetAllStockToZero();
      showToast("Không tìm thấy sản phẩm", ENumToastType.WARNING);
      setSelectCode(true);
      setRequestFocusCode(true);
      handleSound("error");
      return;
    }

    if (APIGetAllWareHouse.error) {
      showToast("Lỗi khi tìm kho", ENumToastType.WARNING);
      // handleSound('error')
      return;
    }

    // if (APIGetProductInf.data) {
    //   showToast("Lấy thông tin sản phẩm thành công", ENumToastType.SUCCESS);
    //   handleSound("success");
    //   setProduct(APIGetProductInf.data);
    // }

    if (APIGetAllWareHouse.data && requestGetAllWarehouse) {
      handleSetListWarehouseStock(APIGetAllWareHouse.data);
      setRequestGetAllWarehouse(false);
      // handleSound('success')
    }
  }, [
    // APIGetProductInf.data,
    APIGetAllWareHouse.data,
    APIGetProductInf.error,
    APIGetAllWareHouse.error,
  ]);

  //#region  loading
  React.useEffect(() => {
    const loadingStates = [
      APIGetProductInf.loading,
      APIGetAllWareHouse.loading,
    ];

    setLoading(loadingStates.some((loading) => loading));
  }, [APIGetProductInf.loading, APIGetAllWareHouse.loading]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
  };

  //#region Render UI
  return (
    <View>
      <CLoading loading={loading} />
      {!loading && <CLoading loading={isLoadingWareHouses} />}
      <CDialog
        visible={showDialog}
        onClose={handleCloseDialog}
        title={"Lỗi Server"}
        message={messageDialog}
      />
      <ScrollView keyboardShouldPersistTaps="handled">
        <View style={styles.container}>
          {/* Barcode */}
          <View style={[styles.area, styles.area1]}>
            <View style={styles.barcodeArea}>
              <CCustomInput
                showSoftInputOnFocus={false}
                isFocus={true}
                selectTextOnFocus={true}
                focusable={selectCode}
                requestFocus={requestFocusCode}
                onBlurValue={handleGetBarcode}
                value={barcode}
                label="Barcode"
                showCameraIcon={true}
              />
              <View style={styles.area}>
                <Text
                  style={
                    checkNameProduct(product?.VNName).haveProduct
                      ? styles.nameProduct
                      : styles.noName
                  }
                >
                  {checkNameProduct(product?.VNName).name}
                </Text>
              </View>
            </View>

            <View>
              <Image
                resizeMode="contain"
                source={
                  product?.ImageSetting
                    ? { uri: product.ImageSetting }
                    : require("../../assets/images/no-product.png")
                }
                style={styles.imageProduct}
              />
            </View>
          </View>

         {/* Hàng 2 cột: Xuất xứ (trái) + Barcode (phải) */}
<View style={[styles.area, styles.areaRow]}>
  <View style={styles.infoColLeft}>
    <Text style={styles.title}>Xuất xứ</Text>
    <Text style={styles.textInfo} numberOfLines={1}>
      {product?.Origin }
    </Text>
  </View>

  <View style={styles.infoColRight}>
  <Text style={[styles.title, styles.titleRight]}>Vị trí</Text>
  <Text style={[styles.textInfo, styles.textRight]} numberOfLines={1}>
    {locationText}
  </Text>
</View>
</View>



          <View style={styles.area}>
            <Text style={styles.title}>Giá bán</Text>

            <Text style={[styles.price]}>
              {product?.UnitPrice
                ? formatCurrency(product?.UnitPrice)
                : formatCurrency(0)}
            </Text>

            {product?.BasePrice != product?.UnitPrice && (
              <Text style={[styles.price, styles.priceRed]}>
                {formatCurrency(product?.BasePrice)}
              </Text>
            )}

            {product?.MembershipPrice != product?.UnitPrice && (
              <Text style={[styles.price, styles.priceGreen]}>
                {formatCurrency(product?.MembershipPrice)}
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
                renderItem={({ item }) => (
                  <TouchableOpacity
                    onPress={() => handleValueChange(item, !item.Checked)}
                  >
                    <View style={styles.itemWareHouse}>
                      <View style={styles.infoWareHouse}>
                        <View style={styles.checkboxWareHouse}>
                          <CheckBox
                            tintColors={{
                              true: palette.DarkGreen,
                              false: palette.DarkGreen,
                            }}
                            disabled={false}
                            value={item.Checked}
                            onValueChange={(newValue) =>
                              handleValueChange(item, newValue)
                            }
                          />
                        </View>
                        <Text style={styles.nameWareHouse}>{item.WHName}</Text>
                      </View>

                      <View style={styles.quantityProduct}>
                        <Text style={styles.textQuantity}>{item.Stock}</Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                )}
              />
            </View>
          </View>

          <View style={styles.btnArea}>
            <TouchableOpacity
              onPress={() => handleBack()}
              style={[styles.btnBack, styles.btnAction]}
            >
              <Text numberOfLines={1} style={styles.textBtn}>
                QUAY VỀ
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default SrcProductLookup;
