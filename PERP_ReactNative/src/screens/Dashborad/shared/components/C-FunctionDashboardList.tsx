import * as React from "react";
import { Dimensions, FlatList, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import CFunctionDashboardItem from "./C-FunctionDashboardItem";
import CFunctionDrawerItem from "./C-FunctionDrawerItem";
import {ScreenList} from "@/shared/constant/screen-navigators.const.ts";
import { MScreenModel } from "@/shared/models/M-Screen.model";
import { NavigationProp, ParamListBase, useNavigation } from "@react-navigation/native";
import useApiHook from "@/shared/services/axios-service";
import { API_LIST } from "@/shared/constant/api-list.const";
import { API_METHOD_ENUM } from "@/shared/enum/api-method.enum";
import { useEffect, useState } from "react";
import CLoading from "@/shared/components/C-Loading/C-Loading";
import MReponseModel from "@/shared/models/M-Reponse.model";
import MFunctionModuleModel from "../models/M-FunctionModule.model";

const getWidth = () => {
    return Dimensions.get('window').width;
}

const CFunctionDashboardList = ({isDrawer}) => {

  //#region api
  const { data, loading, error } = useApiHook<MReponseModel>({
    url: API_LIST.GetFunctionsInModule,
    method: API_METHOD_ENUM.POST,
    params: 19,
  });
  //#endregion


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
            { !isDrawer ?
            //dashboard
             <FlatList
                style={styles.rowContainer}
                data={transformedData}
                numColumns={3}
                contentContainerStyle={styles.container}
                columnWrapperStyle={styles.column}
                keyExtractor={(item, index) => index.toString()}
                renderItem={({ item }) => (
                    <View style={[styles.item, { width: (windowWidth / 3) }]}>
                        <CFunctionDashboardItem dataFunction={item} navigation={navigation}/>
                    </View>
                )}
            /> : 
            //drawer
            transformedData.map((item, index) => (
                <CFunctionDrawerItem key={index} dataFunction={item} navigation={navigation}/>
            ))
            }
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