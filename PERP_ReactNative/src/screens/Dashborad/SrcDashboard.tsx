import * as React from 'react';
import { Button, SafeAreaView, View, } from "react-native";
import CFunctionDashboardList from './shared/components/C-FunctionDashboardList';
import CLoading from '@/shared/components/C-Loading/C-Loading';
import CDialog from '@/shared/components/C-Dialog/C-Dialog';

const ScrDashboard: React.FC = (() => {

    const [loading, setLoading] = React.useState(true);
    setTimeout(() => setLoading(false), 5000);

    // const [dialogVisible, setDialogVisible] = React.useState(false);
    // const showDialog = () => {
    //     setDialogVisible(true);
    // };

    // const closeDialog = () => {
    //     setDialogVisible(false);
    // };

    
    return(
         <SafeAreaView style={{height:'100%'}}>
            <CLoading loading={loading}/>
            <CFunctionDashboardList isDrawer={false}/>

            {/* <View style={{width:200,marginTop:50}}>
            <Button title="Show Dialog" color="green" onPress={showDialog} />
            </View>
      <CDialog
        visible={dialogVisible}
        onClose={closeDialog}
        title="Thông Báo"
        message="Đây là một thông báo cảnh báo!"
      /> */}
        </SafeAreaView>
    )
})

export default ScrDashboard