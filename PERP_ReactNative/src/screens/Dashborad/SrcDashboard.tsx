import * as React from 'react';
import { BackHandler, SafeAreaView, } from "react-native";
import CFunctionDashboardList from './shared/components/C-FunctionDashboardList';


const ScrDashboard: React.FC = (() => {
  
  React.useEffect(() => {
    const backAction = () => {

      // BackHandler.exitApp(); // Thoát khỏi ứng dụng
      return true; // Ngăn chặn hành vi mặc định
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );

    return () => backHandler.remove();
  }, []);
  return (
    <SafeAreaView style={{ height: '100%' }}>
      <CFunctionDashboardList isDrawer={false} />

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