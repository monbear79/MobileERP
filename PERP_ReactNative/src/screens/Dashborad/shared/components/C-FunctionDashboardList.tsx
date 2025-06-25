import * as React from "react";
import {
  Dimensions,
  FlatList,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import CFunctionDashboardItem from "./C-FunctionDashboardItem";
import CFunctionDrawerItem from "./C-FunctionDrawerItem";
import { ScreenList } from "@/shared/constant/screen-navigators.const.ts";

import { useEffect, useState } from "react";
import CLoading from "@/shared/components/C-Loading/C-Loading";
import MReponseModel from "@/shared/models/M-Reponse.model";
import MFunctionModuleModel from "../models/M-FunctionModule.model";
import { useApiService } from "@/shared/services/api-service";
import {
  NavigationProp,
  ParamListBase,
  useNavigation,
} from "@react-navigation/native";
import { zustandMMKVStorage } from "@/shared/utils/storage";
import CDialog from "@/shared/components/C-Dialog/C-Dialog";
import Validator from "@/shared/utils/dataValidate";

const getWidth = () => {
  return Dimensions.get("window").width;
};

const CFunctionDashboardList = ({ isDrawer, isReload }) => {
  const [data, setData] = useState(null);

  const apiService = useApiService();
  const {
    fetchData,
    data: apiData,
    loading,
    error,
  } = apiService.admin.GetFunctionsInModule(19);
  const state = zustandMMKVStorage.getItem("stateLogin");

  const [showDialog, setShowDialog] = React.useState(false);
  const [messageDialog, setMessageDialog] = React.useState("");

  const windowWidth = Dimensions.get("window").width - 42;
  const ReceivingData = {
    Code: 252,
    ModuleID: 19,
    Vietnamese: "Quet Soan Hang",
    English: "Quet Soan Hang",
    Japanese: "Quet Soan Hang",
    Chinese: "Quet Soan Hang",
    OrderBy: 10,
    ImageSetting:
      "https://turacksaigon.com/uploads/tin-tuc/tu-rack-sai-gon-tuyen-dung-nhan-vien-giao-hangpng.png",
    ActivityID: 10,
    DLLPackage: "QuetSoanHang",
    ListAPI: [
      {
        Code: 50,
        Name: "Lấy thông tin nhân sự theo mã nhân viên",
        Variable: "GetStaff",
        API: "http://10.10.30.121:24/api/mob/GetStaff",
      },
      {
        Code: 51,
        Name: "Lấy danh sách đơn đã soạn theo mã nhân viên",
        Variable: "GetListCartPickingByStaff",
        API: "http://10.10.30.121:24/api/mob/GetListCartPickingByStaff",
      },
      {
        Code: 51,
        Name: "Lấy đơn in soạn hàng theo mã đơn",
        Variable: "GetCartPicking",
        API: "http://10.10.30.121:24/api/mob/GetCartPicking",
      },
      
    ],
  };

  //#region api

  // Gọi API và cập nhật state khi có dữ liệu
  useEffect(() => {
    const fetchApiData = async () => {
      await fetchData();
    };
    if (state && state == "true") {
      fetchApiData();
    }
  }, [state]);

  // Cập nhật state data khi apiData thay đổi
  useEffect(() => {
    if (apiData) {
      setData(apiData);
    }
  }, [apiData]);

  // load lại api nếu đổi company
  useEffect(() => {
    if (isReload) {
      fetchData();
    }
  }, [isReload]);

  useEffect(() => {
    if (error) {
    }
  }, [error]);

  const transformScreenList = (screenList, data: MReponseModel) => {
    if (
      !Validator.hasValue(data) &&
      !Validator.hasListValue(data.ObjectReturn)
    ) {
      return [];
    }

    data.ObjectReturn = [...data.ObjectReturn, ReceivingData];
    // Duyệt qua từng màn hình trong data.ObjectReturn và tìm tương ứng trong screenList
    const dashboardScreen = data.ObjectReturn.map(
      (screen: MFunctionModuleModel) => {
        const found = screenList.find((s) => s.name === screen.DLLPackage);

        return found
          ? {
              ...screen,
            }
          : null;
      }
    );
    if (Validator.hasListValue(dashboardScreen)) {
      return dashboardScreen;
    }

    return [];
  };

  const transformedData = React.useMemo(() => {
    return data ? transformScreenList(ScreenList, data) : [];
  }, [data]);

  const handleCloseDialog = () => {
    setShowDialog(false); // Đóng modal
  };

  const navigation: NavigationProp<ParamListBase> = useNavigation();

  return (
    <SafeAreaView>
      <CDialog
        visible={showDialog}
        onClose={handleCloseDialog}
        title="Lỗi Server"
        message={messageDialog}
      />
      {isDrawer &&
        transformedData &&
        transformedData.map((item, index) => (
          <CFunctionDrawerItem
            key={index}
            dataFunction={item}
            navigation={navigation}
          />
        ))}
      {!isDrawer && transformedData && (
        <FlatList
          style={styles.rowContainer}
          data={transformedData}
          numColumns={3}
          contentContainerStyle={styles.container}
          columnWrapperStyle={styles.column}
          keyExtractor={(item, index) => index.toString()}
          renderItem={({ item }) => (
            <View style={[styles.item, { width: windowWidth / 3 }]}>
              <CFunctionDashboardItem
                dataFunction={item}
                navigation={navigation}
              />
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    width: "100%",
    alignItems: "center",
    alignContent: "flex-start",
  },
  rowContainer: {
    width: getWidth(),
    gap: 10,
  },
  column: {
    width: getWidth() + 20,
  },
  item: {
    height: 110,
    marginBottom: 20,
    marginHorizontal: 10,
    justifyContent: "center",
    alignItems: "center",
  },
});

export default CFunctionDashboardList;
