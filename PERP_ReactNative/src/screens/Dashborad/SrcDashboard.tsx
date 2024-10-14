import * as React from 'react';
import { useEffect, useState } from 'react';
import { SafeAreaView, ScrollView, Text, View } from "react-native";
import CFunctionDashboardList from './shared/components/C-FunctionDashboardList';
const ScrDashboard: React.FC = (() => {
    return(
         <SafeAreaView>
            <CFunctionDashboardList isDrawer={false}/>
        </SafeAreaView>
    )
})

export default ScrDashboard