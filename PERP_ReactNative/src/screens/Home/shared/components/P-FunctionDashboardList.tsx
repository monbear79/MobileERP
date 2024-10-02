import * as React from "react";
import { useState } from "react";
import { Dimensions, FlatList, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import PFunctionDashboardItem from "./P-FunctionDashboardItem";

interface FunctionDashboardList {
    dataFunction: any[]
}

const getWidth = () => {
    return Dimensions.get('window').width;
}

const PFunctionDashboardList = (props) => {
    const {dataFunction} = props
    const windowWidth = Dimensions.get('window').width - 42;
    const data = [
            {icon: 'https://upload.wikimedia.org/wikipedia/vi/thumb/a/a1/Man_Utd_FC_.svg/2021px-Man_Utd_FC_.svg.png', text: 'Home'},
            {icon: 'https://static-00.iconduck.com/assets.00/manchester-city-icon-2048x2048-awqaxps7.png', text: 'Man city'},
            {icon: 'https://upload.wikimedia.org/wikipedia/vi/thumb/a/a1/Man_Utd_FC_.svg/2021px-Man_Utd_FC_.svg.png', text: 'Home'},
            {icon: 'https://static-00.iconduck.com/assets.00/manchester-city-icon-2048x2048-awqaxps7.png', text: 'Man city'},
            {icon: 'https://upload.wikimedia.org/wikipedia/vi/thumb/a/a1/Man_Utd_FC_.svg/2021px-Man_Utd_FC_.svg.png', text: 'Home'},
            {icon: 'https://static-00.iconduck.com/assets.00/manchester-city-icon-2048x2048-awqaxps7.png', text: 'Man city'},
            {icon: 'https://upload.wikimedia.org/wikipedia/vi/thumb/a/a1/Man_Utd_FC_.svg/2021px-Man_Utd_FC_.svg.png', text: 'Home'},
            {icon: 'https://static-00.iconduck.com/assets.00/manchester-city-icon-2048x2048-awqaxps7.png', text: 'Man city'},
            {icon: 'https://upload.wikimedia.org/wikipedia/vi/thumb/a/a1/Man_Utd_FC_.svg/2021px-Man_Utd_FC_.svg.png', text: 'Home'},
            {icon: 'https://static-00.iconduck.com/assets.00/manchester-city-icon-2048x2048-awqaxps7.png', text: 'Man city'},
            {icon: 'https://upload.wikimedia.org/wikipedia/vi/thumb/a/a1/Man_Utd_FC_.svg/2021px-Man_Utd_FC_.svg.png', text: 'Home'},
            {icon: 'https://static-00.iconduck.com/assets.00/manchester-city-icon-2048x2048-awqaxps7.png', text: 'Man city'},
            {icon: 'https://upload.wikimedia.org/wikipedia/vi/thumb/a/a1/Man_Utd_FC_.svg/2021px-Man_Utd_FC_.svg.png', text: 'Home'},
            {icon: 'https://static-00.iconduck.com/assets.00/manchester-city-icon-2048x2048-awqaxps7.png', text: 'Man city'},
            {icon: 'https://static-00.iconduck.com/assets.00/manchester-city-icon-2048x2048-awqaxps7.png', text: 'Man city'},
            {icon: 'https://upload.wikimedia.org/wikipedia/vi/thumb/a/a1/Man_Utd_FC_.svg/2021px-Man_Utd_FC_.svg.png', text: 'Home'},
            {icon: 'https://static-00.iconduck.com/assets.00/manchester-city-icon-2048x2048-awqaxps7.png', text: 'Man city'},
            {icon: 'https://static-00.iconduck.com/assets.00/manchester-city-icon-2048x2048-awqaxps7.png', text: 'Man city'},
            {icon: 'https://upload.wikimedia.org/wikipedia/vi/thumb/a/a1/Man_Utd_FC_.svg/2021px-Man_Utd_FC_.svg.png', text: 'Home'},
            {icon: 'https://static-00.iconduck.com/assets.00/manchester-city-icon-2048x2048-awqaxps7.png', text: 'Man city'},

    ]


    return (
            <SafeAreaView style={styles.safeContainer}>
            <FlatList
                style={styles.rowContainer}
                data={data}
                numColumns={3}
                contentContainerStyle={styles.container}
                columnWrapperStyle = {styles.column}
                keyExtractor={(item, index) => index.toString()}
                renderItem={({ item }) => (
                    <View style={[styles.item, { width: (windowWidth / 3)}]}>
                        <PFunctionDashboardItem dataFunction={item} />
                    </View>
                )}
            />
        </SafeAreaView>
    
    );
}

const styles = StyleSheet.create({
    safeContainer: {
        // flex: 1,
        backgroundColor: 'white',   
        height: '100%' ,
        paddingTop: 20 
    },
    container: {
        width: '100%',
        alignItems: 'center',
        alignContent: 'flex-start'
    },
    rowContainer: {
        width: (getWidth()),
        gap: 10,
    },

    column:{
        width: getWidth() + 20
    },
    item: {
        height: 100,
        marginBottom: 20, // Replace `gap` with margin for spacing
        marginHorizontal: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
});

export default PFunctionDashboardList