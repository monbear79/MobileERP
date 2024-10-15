import { IconHome } from '@/assets/icons/IconHome';
import { ScreenList } from '@/shared/constant/screen-navigators.const';
import { palette } from '@/theme/themes';
import type { ApplicationStackParamList } from '@/types/navigation';
import React, { useState } from 'react'
import { View, Text, StyleSheet, Image, TouchableOpacity, SafeAreaView, ScrollView } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { Dropdown } from 'react-native-element-dropdown';
import { ENUM_SCREEN_NAME } from '@/shared/enum/screen-name.enum';
import CFunctionDashboardList from '@/screens/Dashborad/shared/components/C-FunctionDashboardList';


function CCustomDrawerContent(props) {
	const data = [
		{ label: 'Việt Hạ Chí', value: '1' },
		{ label: 'Lập Sơn', value: '2' },
		{ label: 'Kyn Trading', value: '3' },
	  ];

	const [selectedDropdownValue, setSelectedDropdownValue] = useState(data[0].value);

	return (
	  <View style={styles.container}>
		<View style={styles.headDrawer}>
			<Image style={styles.avatar} source={{uri: 'https://t4.ftcdn.net/jpg/05/49/98/39/360_F_549983970_bRCkYfk0P6PP5fKbMhZMIb07mCJ6esXL.jpg'}}/>
			<Dropdown 
				style={styles.dropdown}
				data={data}
				labelField="label"
				valueField="value"
				value={selectedDropdownValue}
				activeColor="green"
				itemContainerStyle ={{height:40}}
				renderItem={({ label, value }) => (
					<Text style={{ padding:10,
						color: value === selectedDropdownValue ? 'white' : 'black'
					  }}>
						{label}
					</Text>
				)}
				onChange={item => {
					setSelectedDropdownValue(item.value);
					props.setSelectedDropdownValue(item.label);
					props.navigation.navigate(ENUM_SCREEN_NAME.DASHBOARD_SCREEN)
				}}
				  
			/>
		</View>
	<View style={styles.bodyDrawer}>
      <View>
        <TouchableOpacity 
          style={styles.btnNavigate}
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
				<CFunctionDashboardList isDrawer={true}/>
		</View>

      <View>
        <View style={styles.headline}>
          <Text style={styles.title}>Hồ sơ Người dùng</Text>
        </View>

        <View>
          <TouchableOpacity 
            style={styles.btnNavigate}
            onPress={() => props.navigation.navigate(ENUM_SCREEN_NAME.END_SHIFT_SCREEN)}
          >
            <Image style={styles.icon} source={require('../../../assets/images/icon-clock-cancel.png')}/>
            <Text style={styles.textBtnNavigate}>Đóng ca làm việc</Text>
          </TouchableOpacity>

		  <TouchableOpacity 
            style={styles.btnNavigate}
            // onPress={() => props.navigation.navigate(ENUM_SCREEN_NAME.END_SHIFT_SCREEN)}
          >
            <Image style={styles.icon} source={require('../../../assets/images/icon-clock-approve.png')}/>
            <Text style={styles.textBtnNavigate}>Mở ca làm việc</Text>
          </TouchableOpacity>
        </View>

		<TouchableOpacity 
            style={styles.btnNavigate}
            onPress={() => props.navigation.navigate(ENUM_SCREEN_NAME.LOGIN_SCREEN)}
          >
            <Image style={styles.icon} source={require('../../../assets/images/icon_logout.png')} />
            <Text style={styles.textBtnNavigate}>Đăng xuất</Text>
          </TouchableOpacity>

      </View>
	</ScrollView>
</View>
		
</View>
	);
}

const styles = StyleSheet.create({
	scrollView:{
		flex: 1,
		height:'100%'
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
		paddingBottom:125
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