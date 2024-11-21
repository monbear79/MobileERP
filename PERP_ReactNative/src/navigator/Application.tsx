import {NavigationContainer} from '@react-navigation/native'
import React, { useEffect, useState } from 'react'
import {ScreenList} from "@/shared/constant/screen-navigators.const.ts";
import { createDrawerNavigator } from '@react-navigation/drawer';
import CCustomDrawerContent from '@/shared/components/C-CustomDrawerContent/C-CustomDrawerContent';
import { StyleSheet, Text, View } from 'react-native';
import { palette } from '@/theme/themes';
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum.ts";
import { createStackNavigator } from '@react-navigation/stack';
import AnimatedScreenWrapper from '@/shared/components/C-AnimatedScreenWrapper/C-AnimatedScreenWrapper';





const Drawer = createDrawerNavigator();
const Stack = createStackNavigator();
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


//Stack lồng drawer
// function ApplicationNavigator() {
// 	const [selectedDropdownValue, setSelectedDropdownValue] = useState('Việt Hạ Chí');

// 	return (
// 		<NavigationContainer>
// 			<Stack.Navigator 
// 				screenOptions={{
// 				headerShown: false,
// 				//Chỉnh animation khi navigate
// 			}}>
// 				<Stack.Screen name="Main" >
// 					{() => (
// 						<Drawer.Navigator 
// 							backBehavior="history"
// 							initialRouteName={ENUM_SCREEN_NAME.LOGIN_SCREEN}
// 							screenOptions={({ route }) => ({
// 								headerStyle: styles.headerStyle,
// 								headerTintColor: 'white',
// 							})}
// 							drawerContent={(props) => (
// 								<CCustomDrawerContent
// 									{...props}
// 									setSelectedDropdownValue={setSelectedDropdownValue}
// 								/>
// 							)}
// 						>  	
// 							{ScreenList.map((screen, index) => (
// 								<Drawer.Screen
// 									key={index}
// 									name={screen.name}
// 									component={screen.component}
// 									options={{
// 										headerShown: screen.isDrawerShow,
// 										headerTitle: screen.name === ENUM_SCREEN_NAME.DASHBOARD_SCREEN ? () => (
// 											<View>
// 												<Text style={styles.title}>{selectedDropdownValue}</Text>
// 												<Text style={styles.subTitle}>{screen.nameDescription}</Text>
// 											</View>
// 										) : screen.subTitle ? () => (
// 											<View>
// 												<Text style={styles.title}>{screen.nameDescription}</Text>
// 												<Text style={styles.subTitle}>{screen.subTitle}</Text>
// 											</View>
// 										) : screen.nameDescription || screen.name,
// 									}}
// 								/>
// 							))}
// 						</Drawer.Navigator>
// 					)}
// 				</Stack.Screen>
// 			</Stack.Navigator>
// 		</NavigationContainer>
// 	);
// }



//only drawer
function ApplicationNavigator() {
	const [selectedDropdownValue, setSelectedDropdownValue] = useState('Việt Hạ Chí');
	
	return (
	  <NavigationContainer>
		<Drawer.Navigator backBehavior="history"
		initialRouteName={ENUM_SCREEN_NAME.LOGIN_SCREEN}
		  screenOptions={({ route }) => {
			return {
			  headerStyle: styles.headerStyle,
			  headerTintColor: 'white',
			  swipeEnabled: route.name !== ENUM_SCREEN_NAME.LOGIN_SCREEN && route.name !== ENUM_SCREEN_NAME.CONFIG_SCREEN,
			  drawerStyle:{
				width: 250
			  }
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
				// component={screen.component}
				// component={(props) => (
				// 	<AnimatedScreenWrapper>
				// 	  <screen.component {...props} />
				// 	</AnimatedScreenWrapper>
				// )}
				options={{
					headerShown: screen.isDrawerShow, 
					unmountOnBlur: screen.name != ENUM_SCREEN_NAME.DASHBOARD_SCREEN &&  screen.name != ENUM_SCREEN_NAME.LOGIN_SCREEN && screen.name != ENUM_SCREEN_NAME.LOYAL_CUSTOMER_SCREEN,  //Xóa state cũ khi navigate
					headerTitle: screen.name === ENUM_SCREEN_NAME.DASHBOARD_SCREEN ? () => (
					<View>
						<Text style={styles.title}>{selectedDropdownValue}</Text>
						<Text style={styles.subTitle}>{screen.nameDescription}</Text>
					</View>
					) : screen.subTitle ? () => (
					<View>
						<Text style={styles.title}>{screen.nameDescription}</Text>
						<Text style={styles.subTitle}>{screen.subTitle}</Text>
					</View>
					) : screen.nameDescription,
					drawerStatusBarAnimation:'fade'
				}}
				>
				{/* animation cho screen */}
					{props => (
						<AnimatedScreenWrapper>
							<screen.component {...props}  /> 
						</AnimatedScreenWrapper>
        			)}
				</Drawer.Screen>
		  ))}
		</Drawer.Navigator>
	  </NavigationContainer>
	);
}

  const styles = StyleSheet.create({
	headerStyle: {
	  backgroundColor: palette.DarkGreen,    
	  height:65,                         
	},
	title:{
		color:'white',
		fontSize: 20,
	},
	subTitle:{
		color:'white',
		fontSize:16,
	}
  }); 

export default ApplicationNavigator