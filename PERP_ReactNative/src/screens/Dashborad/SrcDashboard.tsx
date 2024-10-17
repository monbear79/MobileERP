import * as React from 'react';
import {SafeAreaView, } from "react-native";
import CFunctionDashboardList from './shared/components/C-FunctionDashboardList';


const ScrDashboard: React.FC = (() => {

    


  
  
 
    return(
         <SafeAreaView style={{height:'100%'}}>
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