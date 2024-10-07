import {NavigationContainer} from '@react-navigation/native'
import React, { useState } from 'react'
import {ScreenList} from "@/shared/constant/screen-navigators.const.ts";
import { createDrawerNavigator } from '@react-navigation/drawer';
import CCustomDrawerContent from '@/shared/components/C-CustomDrawerContent/CCustomDrawerContent';
import { StyleSheet, Text, View } from 'react-native';
import { palette } from '@/theme/themes';
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum.ts";
import { title } from 'process';
import { s } from '@/shared/utils/responsive';



const Drawer = createDrawerNavigator();
// function ApplicationNavigator() {
// 	//TODO: Default theme - currently not use
// 	// enum { variant, navigationTheme } = useTheme();

// 	const initialRouteName = 'Main' as keyof ApplicationStackParamList;

// 	return (
// 		<NavigationContainer independent={true}>
// 			<Stack.Navigator
// 				screenOptions={{ headerShown: false }}
// 				initialRouteName={initialRouteName}>

// 				{ScreenList.map((screen, index) => {
// 					//lazy loading component => optimize bundles => just load specific screen
// 					return <Stack.Screen  key={index} name={screen.name as keyof ApplicationStackParamList} getComponent={() => screen.component}></Stack.Screen>
// 				})}
// 			</Stack.Navigator>
// 		</NavigationContainer>
// 	);
// }




// Định nghĩa các màn hình có drawer
// const DrawerScreens = () => (
// 	<Drawer.Navigator
// 	  screenOptions={{
// 		headerStyle: styles.headerStyle,
// 		headerTintColor: 'white',
// 	  }}
// 	  drawerContent={CCustomDrawerContent}
// 	>
// 	  {ScreenList.filter(screen => screen.isDrawerShow == true).map((screen, index) => (
// 		<Drawer.Screen
// 		  key={index}
// 		  name={screen.name}
// 		  getComponent={() => screen.component}
// 		/>
// 	  ))}
// 	</Drawer.Navigator>
//   );
  
//   function ApplicationNavigator() {
// 	return (
// 	  <NavigationContainer>
// 		<Stack.Navigator
// 		  screenOptions={{
// 			headerShown: false,
// 		  }}
// 		  initialRouteName={ENUM_SCREEN_NAME.LOGIN_SCREEN}
// 		>
// 		  <Stack.Screen name={ENUM_SCREEN_NAME.LOGIN_SCREEN} component={LoginScreen} />
// 		  <Stack.Screen name={ENUM_SCREEN_NAME.CONFIG_SCREEN} component={ConfigScreen} />
// 		  <Stack.Screen name={ENUM_SCREEN_NAME.DASHBORAD_SCREEN} component={DrawerScreens} />
// 		</Stack.Navigator>
// 	  </NavigationContainer>
// 	);
//   }
function ApplicationNavigator() {
	const [selectedDropdownValue, setSelectedDropdownValue] = useState('Việt Hạ Chí');
	return (
	  <NavigationContainer>
		<Drawer.Navigator
		  screenOptions={({ route }) => {
			const screenConfig = ScreenList.find(screen => screen.name === route.name);
			return {
			  headerStyle: styles.headerStyle,
			  headerTintColor: 'white',
			  swipeEnabled: screenConfig?.isDrawerShow ?? false,
			  drawerItemStyle: {
				display: screenConfig?.isDrawerShow ? 'flex' : 'none'
			  },
			  drawerLabel: screenConfig?.nameDescription || route.name,
			  
			};
		  }}
		  drawerContent={(props) => (
			<CCustomDrawerContent
			  {...props}
			  setSelectedDropdownValue={setSelectedDropdownValue}
			/>
		  )}
		>
			{ScreenList.map((screen, index) => (
				<Drawer.Screen
				key={index}
				name={screen.name}
				getComponent={() => screen.component}
				options={{
					headerShown: screen.isDrawerShow,
					headerTitleStyle: styles.headerTitle,
					headerTitle: screen.name === ENUM_SCREEN_NAME.DASHBORAD_SCREEN ? () => (
						<View>
						  <Text style={styles.title}>
							{selectedDropdownValue}
						  </Text>
						  <Text style={styles.subTitle}>
							{screen.nameDescription}
						  </Text>
						</View>
					  ) : screen.subTitle !== '' ? () => (
						<View>
						  <Text style={styles.title}>
						  {screen.nameDescription}
						  </Text>
						  <Text style={styles.subTitle}>
						  {screen.subTitle}
						  </Text>
						</View>
					  ) : screen.nameDescription || screen.name,
				}}
				/>
		  ))}
		</Drawer.Navigator>
	  </NavigationContainer>
	);
  }

  const styles = StyleSheet.create({
	headerStyle: {
	  backgroundColor: palette.DarkGreen,                                    
	},
	headerTitle:{
		
	},
	title:{
		color:'white',
		fontSize: 20,
	},
	subTitle:{
		color:'white',
		fontSize:14,
	}
  }); 

export default ApplicationNavigator
// export default ApplicationNavigator;
