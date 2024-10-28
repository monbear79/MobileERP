import * as React from "react";
import { Dimensions, FlatList, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import CFunctionDashboardItem from "./C-FunctionDashboardItem";
import CFunctionDrawerItem from "./C-FunctionDrawerItem";
import {ScreenList} from "@/shared/constant/screen-navigators.const.ts";

import { useEffect, useState } from "react";
import CLoading from "@/shared/components/C-Loading/C-Loading";
import MReponseModel from "@/shared/models/M-Reponse.model";
import MFunctionModuleModel from "../models/M-FunctionModule.model";
import { useApiService } from "@/shared/services/api-service";
import { NavigationProp, ParamListBase, useNavigation } from "@react-navigation/native";
import { zustandMMKVStorage } from "@/shared/utils/storage";


const getWidth = () => {
    return Dimensions.get('window').width;
}

const CFunctionDashboardList = ({isDrawer}) => {

  const [data, setData] = useState(null);
  
  const apiService = useApiService();
  const { fetchData,data: apiData, loading, error } = apiService.admin.GetFunctionsInModule(19);
  const state = zustandMMKVStorage.getItem('stateLogin')
//#region api


    // Gọi API và cập nhật state khi có dữ liệu
    useEffect(() => {
      const fetchApiData = async () => {
              await fetchData();
      };
      if(state && state == "true"){
          fetchApiData();
      }
    }, [state]);

    // Cập nhật state data khi apiData thay đổi
    useEffect(() => {
      if (apiData) {
          setData(apiData);
      }
    }, [apiData]);







    const transformScreenList = (screenList, data:MReponseModel) => {
        if (!data || !data.ObjectReturn || data.ObjectReturn.length === 0) {
          return [];
        }
      
        // Duyệt qua từng màn hình trong data.ObjectReturn và tìm tương ứng trong screenList
        const dashboardScreen = data.ObjectReturn.map((screen: MFunctionModuleModel) => {
        const found = screenList.find(s => s.name === screen.DLLPackage );
          
        return found ? {
            ...screen,
          } : null;
        })
        if (dashboardScreen.length > 0) {
          return dashboardScreen;
        }
      
        return [];
      };


    const windowWidth = Dimensions.get('window').width - 42;
    const transformedData = React.useMemo(() => {
        return data ? transformScreenList(ScreenList, data) : [];
      }, [data]);


    const navigation: NavigationProp<ParamListBase> = useNavigation();

    return (
        <SafeAreaView>
            { isDrawer && transformedData.map((item, index) => (
              <CFunctionDrawerItem key={index} dataFunction={item} navigation={navigation} />
            )) 
            }
            { !isDrawer && (
                <FlatList
                    style={styles.rowContainer}
                    data={transformedData}
                    numColumns={3}
                    contentContainerStyle={styles.container}
                    columnWrapperStyle={styles.column}
                    keyExtractor={(item, index) => index.toString()}
                    renderItem={({ item }) => (
                        <View style={[styles.item, { width: (windowWidth / 3) }]}>
                            <CFunctionDashboardItem dataFunction={item} navigation={navigation} />
                        </View>
                    )}
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        width: '100%',
        alignItems: 'center',
        alignContent: 'flex-start'
    },
    rowContainer: {
        width: getWidth(),
        gap: 10,
    },
    column: {
        width: getWidth() + 20
    },
    item: {
        height: 110,
        marginBottom: 20,
        marginHorizontal: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
});

export default CFunctionDashboardList;