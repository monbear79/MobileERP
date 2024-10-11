import * as React from "react";
import { useState } from "react";
import { Dimensions, FlatList, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import PFunctionDashboardItem from "./C-FunctionDashboardItem";
import {ScreenList} from "@/shared/constant/screen-navigators.const.ts";
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum.ts";
import { MScreenModel } from "@/shared/models/M-Screen.model";
import { NavigationProp, ParamListBase, useNavigation } from "@react-navigation/native";

interface FunctionDashboardList {
    dataFunction: any[]
}

const getWidth = () => {
    return Dimensions.get('window').width;
}
const listName = [
    {name:'RecieveTranferListScreen'},
    {name:'ProductLookupScreen'},
    {name:'DeliveryShippingListScreen'},
    {name:'PackageCompletionScreen'},
    {name:'InventoryCheckDetailScreen'},
    {name:'ProductTagPrinterDetailScreen'},
    {name:'ProductListCreatorDetail'},
]

//Lấy ra screen theo api trả về 
const transformScreenList = (screenList) => {
    const dashboardScreen = screenList.map(screen => {
        const found = listName.find(s => screen.name === s.name);
        return found ? screen : null;
    }).filter(screen => screen !== null);
    
    if (dashboardScreen.length > 0) {
        return dashboardScreen.map((child : MScreenModel) => ({
            icon: child.icon,
            screenName: child.name,
            nameDescription: child.nameDescription,
        }));
    }
    return [];
}

const PFunctionDashboardList = () => {
    const windowWidth = Dimensions.get('window').width - 42;
    const transformedData = React.useMemo(() => transformScreenList(ScreenList), []);
    const navigation: NavigationProp<ParamListBase> = useNavigation();
    return (
        <SafeAreaView style={styles.safeContainer}>
            <FlatList
                style={styles.rowContainer}
                data={transformedData}
                numColumns={3}
                contentContainerStyle={styles.container}
                columnWrapperStyle={styles.column}
                keyExtractor={(item, index) => index.toString()}
                renderItem={({ item }) => (
                    <View style={[styles.item, { width: (windowWidth / 3) }]}>
                        <PFunctionDashboardItem dataFunction={item} navigation={navigation}/>
                    </View>
                )}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeContainer: {
        backgroundColor: 'white',   
        height: '100%',
    },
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

export default PFunctionDashboardList;