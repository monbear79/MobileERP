import { IconHome } from '@/assets/icons/IconHome';
import { ScreenList } from '@/shared/constant/screen-navigators.const';
import { palette } from '@/theme/themes';
import type { ApplicationStackParamList } from '@/types/navigation';
import React from 'react'
import { View, Text, StyleSheet, Image } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { Dropdown } from 'react-native-element-dropdown';
import { ENUM_SCREEN_NAME } from '@/shared/enum/screen-name.enum';


function CCustomDrawerContent(props) {
	const data = [
		{ label: 'Việt Hạ Chí', value: '1' },
		{ label: 'Nông Lâm', value: '2' },
		{ label: 'Văn Lang', value: '3' },
	  ];
	return (
	  <View style={styles.container}>
		<View style={styles.headDrawer}>
			<Image style={styles.avatar} source={{uri: 'https://t4.ftcdn.net/jpg/05/49/98/39/360_F_549983970_bRCkYfk0P6PP5fKbMhZMIb07mCJ6esXL.jpg'}}/>
			<Dropdown 
				style={styles.dropdown}
				data={data}
				search
				labelField="label"
				valueField="value"
				searchPlaceholder="Search..."
				onChange={item => {
					// setValue(item.value);
					// setIsFocus(false);
				  }}
			/>
		</View>
		{/* {ScreenList.map((screen, index) => (
			screen.isDrawerShow && ( // Kiểm tra điều kiện để quyết định xem có render item không
			<Text 
				key={index} 
				onPress={() => props.navigation.navigate(screen.name as keyof ApplicationStackParamList)}
			>
				{screen.name}
			</Text>
			)
			))} */}
			<View style={styles.bodyDrawer}>
				<View>
					<View style={styles.btnNavigate}>
						<Image style={styles.icon} source={require('../../../assets/images/icon_home.png')} />
						<Text style={styles.textBtnNavigate}>Màn hình chính</Text>
					</View>
				</View>

				<View style={styles.line}></View>

				<View>
					<View style={styles.headline}>

						<Text style={styles.title}>Hồ sơ Người dùng</Text>
					</View>

					<View>
						<View style={styles.btnNavigate}>
							<Image style={styles.icon} source={require('../../../assets/images/icon_logout.png')} />
							<Text style={styles.textBtnNavigate}>Đóng ca làm việc</Text>
						</View>
						<View style={styles.btnNavigate}>
							<Image style={styles.icon} source={require('../../../assets/images/icon_logout.png')} />
							<Text style={styles.textBtnNavigate} onPress={() => props.navigation.navigate(ENUM_SCREEN_NAME.LOGIN_SCREEN)}>Đăng xuất</Text>
						</View>
					</View>
				</View>
			</View>
		
	  </View>
	);
}

const styles = StyleSheet.create({
	container:{
	},

	headDrawer:{
		padding: 10,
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

	bodyDrawer:{
		backgroundColor: '#73818f',
		height: '100%',
		color:'white'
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
		marginRight: 10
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