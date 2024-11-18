import { palette } from '@/theme/themes';
import React,{ useEffect, useState } from 'react'
import { View, Text, StyleSheet, Image, TouchableOpacity, ScrollView } from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import { ENUM_SCREEN_NAME } from '@/shared/enum/screen-name.enum';
import CFunctionDashboardList from '@/screens/Dashborad/shared/components/C-FunctionDashboardList';
import useApiHook from '@/shared/services/axios-service';
// import { API_LIST } from '@/shared/constant/api-list.const';
import { API_METHOD_ENUM } from '@/shared/enum/api-method.enum';
import MCompanyModel from '@/shared/models/MCompanyModel';
import { zustandMMKVStorage } from '@/shared/utils/storage';
import { CommonActions } from '@react-navigation/native';
import { useApiList } from '@/shared/constant/api-list.const';
import { useApiService } from '@/shared/services/api-service';


function CCustomDrawerContent(props) {

	const apiService = useApiService();
	//#region  API
	const { fetchData,data: data, loading, error } = apiService.admin.GetCompany();
	// Gọi API và cập nhật state khi có dữ liệu
	const state = zustandMMKVStorage.getItem('stateLogin')
	const [reloadFunction,setReloadFunction] = useState(false);
	
    useEffect(() => {
		const fetchApiData = async () => {
			try {
				await fetchData();
			} catch (error) {
				console.error('Error fetching data:', error);
			}
		};
		
		if(state && state == "true"){
			fetchApiData();
		}
	  }, [state]);
  

	  
	//#endregion

	  const [selectedDropdownValue, setSelectedDropdownValue] = useState(null);
	  useEffect(() => {
		if (data && data.length > 0) {
			const company = zustandMMKVStorage.getItem("Company")
			if (company) {
				setSelectedDropdownValue(JSON.parse(company.toString()));
			}else{
				setSelectedDropdownValue(data[0].Code);
			}
		}
	  }, [data]);

	//   useEffect(() => {
	// 	const company = zustandMMKVStorage.getItem("Company")
	// 	if (company) {

	// 	  setSelectedDropdownValue(JSON.parse(company.toString()));
	// 	}
	//   }, [data]);


	  //#region Button click
	  const [pressedButtons, setPressedButtons] = useState({
		home: false,
		endShift: false,
		// openShift: false,
		logOut:false
	  });

	  const handlePressIn = (buttonName) => {
		setPressedButtons((prevPressedButtons) => ({ ...prevPressedButtons, [buttonName]: true }));
	  };
	
	  const handlePressOut = (buttonName) => {
		setPressedButtons((prevPressedButtons) => ({ ...prevPressedButtons, [buttonName]: false }));
	  };
	  //#endregion


	  const onLogOut = () => {
		//todo
		zustandMMKVStorage.removeItem('stateLogin')
		zustandMMKVStorage.removeItem('token');
        zustandMMKVStorage.removeItem('refreshToken');
		props.navigation.dispatch(
			CommonActions.reset({
			  index: 0,
			  routes: [{ name: ENUM_SCREEN_NAME.LOGIN_SCREEN }],
			})
		  );
      }

	  

	return (
	  <View style={styles.container}>
		<View style={styles.headDrawer}>
			<Image style={styles.avatar} source={require('@/assets/images/avatar_default.jpg')}/>
			{data && data.length > 0 ? (
				<Dropdown 
				style={styles.dropdown}
				data={data}
				labelField="Bieft"
				valueField="Code"
				value={selectedDropdownValue}
				activeColor="green"
				itemContainerStyle={{height: 40}}
				renderItem={( item ) => (
				<Text style={{ 
					padding: 10,
					color: item.Code === selectedDropdownValue ? 'white' : 'black'
				}}>	
					{item.Bieft}
				</Text>
				)}
				onChange={item => {
					setSelectedDropdownValue(item.Code);
					zustandMMKVStorage.setItem("Company",JSON.stringify(item.Code))
					props.setSelectedDropdownValue(item.Bieft);
					setReloadFunction(true)
					props.navigation.navigate(ENUM_SCREEN_NAME.DASHBOARD_SCREEN,item)
				}}

				/>
			) : (
				<Text>{loading ? 'Đang tải...' : 'Không có dữ liệu'}</Text>
			  )}
		</View>
	<View style={styles.bodyDrawer}>
      <View>
        <TouchableOpacity 
          style={[styles.btnNavigate, pressedButtons.home ? styles.btnPressed : {}]}
		  onPressIn={() => handlePressIn('home')}
          onPressOut={() => handlePressOut('home')}
		  activeOpacity={0.5}
          onPress={() => props.navigation.navigate(ENUM_SCREEN_NAME.DASHBOARD_SCREEN)}
        >
          <Image style={styles.icon} source={require('../../../assets/images/icon_home.png')} />
          <Text style={styles.textBtnNavigate}>Màn hình chính</Text>
        </TouchableOpacity>
      </View>

		{/* line */}
      <View style={styles.line} />

	  <ScrollView style={styles.scrollView} indicatorStyle='white'>
		<View>
			  {/* Đây là list Button từ component khác*/}
				<CFunctionDashboardList isDrawer={true} isReload={reloadFunction}/>
		</View>

      <View>
        <View style={styles.headline}>
          <Text style={styles.title}>Hồ sơ Người dùng</Text>
        </View>

        <View>
          <TouchableOpacity 
            style={[styles.btnNavigate, pressedButtons.endShift ? styles.btnPressed : {}]}
			onPressIn={() => handlePressIn('endShift')}
			onPressOut={() => handlePressOut('endShift')}
			activeOpacity={0.5}
            onPress={() => props.navigation.navigate(ENUM_SCREEN_NAME.END_SHIFT_SCREEN)}
          >
            <Image style={styles.icon} source={require('../../../assets/images/icon-clock-cancel.png')}/>
            <Text style={styles.textBtnNavigate}>Đóng ca làm việc</Text>
          </TouchableOpacity>

		  {/* <TouchableOpacity 
            style={[styles.btnNavigate, pressedButtons.openShift ? styles.btnPressed : {}]}
			onPressIn={() => handlePressIn('openShift')}
          	onPressOut={() => handlePressOut('openShift')}
			activeOpacity={0.5}
			onPress={() => props.navigation.navigate(ENUM_SCREEN_NAME.OPEN_SHIFT_SCREEN)}
          >
            <Image style={styles.icon} source={require('../../../assets/images/icon-clock-approve.png')}/>
            <Text style={styles.textBtnNavigate}>Mở ca làm việc</Text>
          </TouchableOpacity> */}
        </View>

      </View>
	</ScrollView>
	<View style={styles.line} />
	<TouchableOpacity 
            style={[styles.btnNavigate, pressedButtons.logOut ? styles.btnPressed : {}]}
			onPressIn={() => handlePressIn('logOut')}
          	onPressOut={() => handlePressOut('logOut')}
			activeOpacity={0.5}
            onPress={onLogOut}
          >
            <Image style={styles.icon} source={require('../../../assets/images/icon_logout.png')} />
            <Text style={styles.textBtnNavigate}>Đăng xuất</Text>
          </TouchableOpacity>
</View>
		
</View>
	);
}

const styles = StyleSheet.create({
	scrollView:{
		flex: 1,
		height:'100%',
	},
	container:{
		// paddingBottom:120,
		// height:'100%'
	},
	headDrawer:{
		padding: 8,
		flexDirection: 'row',
		gap: 20,
		alignItems:'center',
		backgroundColor: palette.DarkGreen
	},
	avatar:{
		width: 40,
		height: 40,
		borderRadius: 100

	},

	dropdown:{
		height: 35,
		width: '75%',
		backgroundColor:'white',
		padding: 10,
		borderRadius: 5,
		color: 'black'
	},

	//body
	bodyDrawer:{
		backgroundColor: '#73818f',
		height: '100%',
		color:'white',
		paddingBottom:115
	},
	line:{
		height: 1, 
		width: '100%',
		color:'white',
		backgroundColor: palette.Gray_50
	},

	icon:{
		height: 20,
		width: 20,
		marginRight: 10,
		
	},

	btnNavigate:{
		height: 50,
		width: '100%',
		padding: 10,
		flexDirection: 'row',
		alignItems:'center',
		color: 'white'
	},
	btnPressed:{
		backgroundColor:'silver'
	},

	headline:{
		height: 50,
		flexDirection:'row',
		marginLeft: 20,
		alignItems:'center'
	},

	title:{
		color: palette.Gray_50
	},

	textBtnNavigate:{
		color: 'white'
	}
})

export default CCustomDrawerContent