import * as React from 'react';
import { SafeAreaView, } from "react-native";
import CFunctionDashboardList from './shared/components/C-FunctionDashboardList';
import CLoading from '@/shared/components/C-Loading/C-Loading';

const ScrDashboard: React.FC = (() => {
    const [loading, setLoading] = React.useState(true);
    setTimeout(() => setLoading(false), 2000);
    
    return(
         <SafeAreaView style={{height:'100%'}}>
            <CLoading loading={loading}/>
            <CFunctionDashboardList isDrawer={false}/>
        </SafeAreaView>
    )
})

export default ScrDashboard