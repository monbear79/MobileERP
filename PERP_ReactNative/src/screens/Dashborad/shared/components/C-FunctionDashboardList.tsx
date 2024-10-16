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

const getWidth = () => {
    return Dimensions.get('window').width;
}

const CFunctionDashboardList = ({isDrawer,listFunction}) => {
  

    // const transformScreenList = (screenList, listFunc) => {
    //     // Kiểm tra nếu listFunc có dữ liệu
    //     if (!listFunc || listFunc.length === 0) {
    //       return []; // Trả về mảng rỗng nếu không có dữ liệu
    //     }
    
    //     // Tiến hành xử lý screenList khi có dữ liệu
    //     const dashboardScreen = listFunc.ObjectReturn.map(screen => {
    //       // Duyệt qua từng màn hình trong screenList
    //       const found = screenList.find(s => screen.name === s.DLLPackage);
    //       return found ? screen : null;
    //     }).filter(screen => screen !== null);
    
    //     if (dashboardScreen.length > 0) {
    //         console.log(dashboardScreen)
    //       // Trả về danh sách dashboardScreen đã xử lý
    //       return dashboardScreen.map(child => ({
    //         icon: child.ImageSetting,
    //         screenName: child.Vietnamese,
    //         nameDescription: child.nameDescription,
    //       }));
    //     }
    //     return [];
    //   };

    const transformScreenList = (screenList, listFunc) => {
        if (!listFunc || !listFunc.ObjectReturn || listFunc.ObjectReturn.length === 0) {
          return []; // Trả về mảng rỗng nếu không có dữ liệu
        }
      
        // Duyệt qua từng màn hình trong listFunc.ObjectReturn và tìm tương ứng trong screenList
        const dashboardScreen = listFunc.ObjectReturn.map(screen => {
          const found = screenList.find(s => s.name === screen.DLLPackage );
        //   console.log(found)
        
          // Nếu tìm thấy sự trùng khớp, trả về đối tượng kết hợp từ cả 2 list
          return found ? {
            icon: screen.ImageSetting,
            screenName: screen.Vietnamese,
            nameDescription: found.nameDescription,
            DDLPackage: screen.DLLPackage
          } : null;
        })
      
        if (dashboardScreen.length > 0) {
          // Trả về danh sách dashboardScreen đã kết hợp
        //   console.log(dashboardScreen);
          return dashboardScreen;
        }
      
        return []; // Trả về mảng rỗng nếu không có dữ liệu trùng khớp
      };

    const windowWidth = Dimensions.get('window').width - 42;
    const transformedData = React.useMemo(() => {
        // Kiểm tra nếu listFunction có dữ liệu trước khi gọi transformScreenList
        return listFunction
          ? transformScreenList(ScreenList, listFunction) 
          : [];
      }, [listFunction]);

    const navigation: NavigationProp<ParamListBase> = useNavigation();



    return (
        <SafeAreaView>
            { !isDrawer ?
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