import * as React from 'react';
import { useEffect, useState } from 'react';
import { SafeAreaView, ScrollView, Text, View } from "react-native";
import PFunctionDashboardList from '../Home/shared/components/P-FunctionDashboardList';

const ScrDashboard: React.FC = (() => {
    return(
         <SafeAreaView>
            <PFunctionDashboardList/>
        </SafeAreaView>
    )
})

export default ScrDashboard