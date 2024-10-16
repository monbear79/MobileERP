import * as React from 'react';
import { Button, SafeAreaView, View, } from "react-native";
import CFunctionDashboardList from './shared/components/C-FunctionDashboardList';
import CLoading from '@/shared/components/C-Loading/C-Loading';
import CDialog from '@/shared/components/C-Dialog/C-Dialog';
import useApiHook from '@/shared/services/axios-service';
import { API_LIST } from '@/shared/constant/api-list.const';
import { API_METHOD_ENUM } from '@/shared/enum/api-method.enum';

const ScrDashboard: React.FC = (() => {

    // const [dialogVisible, setDialogVisible] = React.useState(false);
    // const showDialog = () => {
    //     setDialogVisible(true);
    // };

    // const closeDialog = () => {
    //     setDialogVisible(false);
    // };


    const { data, loading, error } = useApiHook<{data: []}>({
      url: API_LIST.GetFunctionsInModule,
      method: API_METHOD_ENUM.POST,
      params: 19,
  });

 
    return(
         <SafeAreaView style={{height:'100%'}}>
          <CLoading loading={loading}/>

          <CFunctionDashboardList isDrawer={false} listFunction={data}/>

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