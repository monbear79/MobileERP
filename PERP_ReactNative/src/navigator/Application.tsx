import {NavigationContainer} from '@react-navigation/native'
import React, { useEffect, useState } from 'react'
import {ScreenList} from "@/shared/constant/screen-navigators.const.ts";
import { createDrawerNavigator } from '@react-navigation/drawer';
import CCustomDrawerContent from '@/shared/components/C-CustomDrawerContent/CCustomDrawerContent';
import { StyleSheet, Text, View } from 'react-native';
import { palette } from '@/theme/themes';
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum.ts";
import { createStackNavigator } from '@react-navigation/stack';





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


function ApplicationNavigator() {
	const [selectedDropdownValue, setSelectedDropdownValue] = useState('Việt Hạ Chí');

	return (
		<NavigationContainer>
			<Stack.Navigator 
				screenOptions={{
				headerShown: false,
				//Chỉnh animation khi navigate
			}}>
				<Stack.Screen name="Main" >
					{() => (
						<Drawer.Navigator 
							backBehavior="history"
							initialRouteName={ENUM_SCREEN_NAME.LOGIN_SCREEN}
							screenOptions={({ route }) => ({
								headerStyle: styles.headerStyle,
								headerTintColor: 'white',
							})}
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
									component={screen.component}
									options={{
										headerShown: screen.isDrawerShow,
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
										) : screen.nameDescription || screen.name,
									}}
								/>
							))}
						</Drawer.Navigator>
					)}
				</Stack.Screen>
			</Stack.Navigator>
		</NavigationContainer>
	);
}



// function ApplicationNavigator() {
// 	const [selectedDropdownValue, setSelectedDropdownValue] = useState('Việt Hạ Chí');
	
// 	return (
// 	  <NavigationContainer>
// 		<Drawer.Navigator backBehavior="history"
// 		initialRouteName={ENUM_SCREEN_NAME.LOGIN_SCREEN}
// 		  screenOptions={({ route }) => {
// 			// const screenConfig = ScreenList.find(screen => screen.name === route.name);
// 			return {
// 			  headerStyle: styles.headerStyle,
// 			  headerTintColor: 'white',
// 			};
// 		  }}
// 		  drawerContent={(props) => (
// 			<CCustomDrawerContent
// 			  {...props}
// 			  setSelectedDropdownValue={setSelectedDropdownValue}
// 			/>
// 		  )}
// 		>

// 			{ScreenList.map((screen, index) => (
// 				<Drawer.Screen
// 				key={index}
// 				name={screen.name}
// 				component={screen.component}
// 				options={{
// 					headerShown: screen.isDrawerShow,
// 					headerTitle: screen.name === ENUM_SCREEN_NAME.DASHBOARD_SCREEN ? (prop) => (
// 						<View>
// 						  <Text style={styles.title}>
// 							{selectedDropdownValue}
// 						  </Text>
// 						  <Text style={styles.subTitle}>
// 							{screen.nameDescription}
// 						  </Text>
// 						</View>
// 					  ) : screen.subTitle ? () => (

// 						<View>
// 						  <Text style={styles.title}>
// 						  {screen.nameDescription}
// 						  </Text>
// 						 <Text style={styles.subTitle}>
// 						  {screen.subTitle}
// 						  </Text>
// 						</View>

// 					  ) : screen.nameDescription || screen.name,
// 				}}
// 				/>
// 				
// 		  ))}
// 		</Drawer.Navigator>
// 	  </NavigationContainer>
// 	);
//   }

  const styles = StyleSheet.create({
	headerStyle: {
	  backgroundColor: palette.DarkGreen,                                    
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
