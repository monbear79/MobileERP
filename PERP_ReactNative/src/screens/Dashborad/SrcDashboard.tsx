import * as React from 'react';
import { BackHandler, Modal, SafeAreaView, Text, TouchableOpacity, View, } from "react-native";
import CFunctionDashboardList from './shared/components/C-FunctionDashboardList';
import styles from './SrcDashboardStyle';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { faCancel, faDoorOpen, faTrash } from '@fortawesome/free-solid-svg-icons';
import { palette } from '@/theme/themes';
import { CommonActions, useNavigation } from '@react-navigation/native';
import { ENUM_SCREEN_NAME } from '@/shared/enum/screen-name.enum';


const ScrDashboard: React.FC = ((props) => {
  const [isShowPop, setIsShowPop] = React.useState(false)
  const valueChangeCompany = props['route'].params
  const navigation = useNavigation();
  React.useEffect(() => {
    const backAction = () => {
      setIsShowPop(true)
      // BackHandler.exitApp(); // Thoát khỏi ứng dụng
      return true; // Ngăn chặn hành vi mặc định
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );

    return () => backHandler.remove();
  }, []);

  React.useEffect(() => {
    if(valueChangeCompany){
      resetState();
    }
  },[valueChangeCompany])

  const handleCancel = () => {
    setIsShowPop(false)
  }

  const handleExit = () => {
     BackHandler.exitApp(); // Thoát khỏi ứng dụng
  }

  const resetState = () => {
    navigation.dispatch(
			CommonActions.reset({
			  index: 0,
			  routes: [{ name: ENUM_SCREEN_NAME.DASHBOARD_SCREEN }],
			})
		  );
  }
 
  return (
    <SafeAreaView style={{ height: '100%' }}>
      
      <Modal
                animationType="fade"
                transparent={true}
                visible={isShowPop}
            >
                <View style={styles.centeredView}>
                    <View style={styles.modalView}>
                        <Text style={styles.modalTitle}>Bạn chắc chắn muốn thoát</Text>
                        {/* <Text numberOfLines={10} style={styles.modalText}>
                            Dữ liệu phục hồi lại
                        </Text> */}
                        <View style={styles.btnPopArea}>
                            <TouchableOpacity
                                style={[styles.button, styles.btnCancel]}
                                onPress={() => handleCancel()}
                            >
                                <FontAwesomeIcon icon={faCancel} color={palette.DarkGreen} />
                                <Text style={[styles.buttonText, styles.btnTextCancel]}>HỦY</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.button, styles.btnDelete]}
                                onPress={() => handleExit()}
                            >
                                <FontAwesomeIcon icon={faDoorOpen} color="white" />
                                <Text style={styles.buttonText}>ĐỒNG Ý</Text>

                            </TouchableOpacity>
                        </View>

                    </View>
                </View>
            </Modal>
      <CFunctionDashboardList isDrawer={false} isReload={valueChangeCompany}/>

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