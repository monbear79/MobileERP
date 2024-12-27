import 'react-native-gesture-handler';
import {QueryClient, QueryClientProvider} from '@tanstack/react-query';

import {ThemeProvider} from '@/theme';

import ApplicationNavigator from '@/navigator/Application';
import React, { useEffect,useState } from 'react'
import { zustandMMKVStorage } from './shared/utils/storage';
import {SafeAreaProvider} from "react-native-safe-area-context";
import { ToastProvider } from './shared/components/C-Toast/C-ToastProvider/C-ToastProvider';
import CToast from './shared/components/C-Toast/C-CustomToast/C-CustomToast';
import messaging from '@react-native-firebase/messaging';
import { PermissionsAndroid } from 'react-native';
import { Linking, ActivityIndicator } from 'react-native';
import { NavigationContainer, useNavigation } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

// const NAVIGATION_IDS = ['Login','Dashboard'];

// function buildDeepLinkFromNotificationData(data:any): string | null {
//   const navigationId = data?.navigationId;
//   if (!NAVIGATION_IDS.includes(navigationId)) {
//     console.warn('Unverified navigationId', navigationId)
//     return null;
//   }
//   if (navigationId === 'Login') {
//     return 'myapp://Login';
//   }
//   if (navigationId === 'Dashboard') {
//     return 'myapp://dashboard';
//   }
//   return null
// }

// const linking = {
//   prefixes: ['myapp://'],
//   config: {
//     screens: {
// 		Login: "Login",
// 		Dashboard: "Dashboard"
//     }
//   },
//   async getInitialURL() {
//     const url = await Linking.getInitialURL();
//     if (typeof url === 'string') {
//       return url;
//     }
//     //getInitialNotification: When the application is opened from a quit state.
//     const message = await messaging().getInitialNotification();
//     const deeplinkURL = buildDeepLinkFromNotificationData(message?.data);
//     if (typeof deeplinkURL === 'string') {
//       return deeplinkURL;
//     }
//   },
//   subscribe(listener: (url: string) => void) {
//     const onReceiveURL = ({url}: {url: string}) => listener(url);

//     // Listen to incoming links from deep linking
//     const linkingSubscription = Linking.addEventListener('url', onReceiveURL);

// 	messaging().setBackgroundMessageHandler(async remoteMessage => {
// 		console.log("Message handled in the background", remoteMessage);
// 	});

// 	const foreground = messaging().onMessage(async remoteMessage => {
// 		console.log("A new FCM message arrived", remoteMessage)
// 	})
//     //onNotificationOpenedApp: When the application is running, but in the background.
//     const unsubscribe = messaging().onNotificationOpenedApp(remoteMessage => {
//       const url = buildDeepLinkFromNotificationData(remoteMessage.data)
//       if (typeof url === 'string') {
//         listener(url)
//       }
//     });

//     return () => {
//       linkingSubscription.remove();
//       unsubscribe();
// 	  foreground();
//     };
//   },
// }



const queryClient = new QueryClient();
function App() {

	// useEffect(() => {
	// 	const requestUserPermission = async () => {
	// 		PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
	// 		const authStatus = await messaging().requestPermission();
	// 		const enabled =
	// 		  authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
	// 		  authStatus === messaging.AuthorizationStatus.PROVISIONAL;

	// 		if(enabled){
	// 			console.log('Authorization status: ', authStatus);
	// 			const token = await messaging().getToken();
	// 			console.log('FCM token: ',token)
	// 		}
	// 	};

	// 	requestUserPermission();
	// },[]);
	
	return (
		<QueryClientProvider client={queryClient}>
			<ThemeProvider storage={zustandMMKVStorage}>
				<ToastProvider>
					<SafeAreaProvider>
						<ApplicationNavigator/>
						<CToast /> 
					</SafeAreaProvider>
				</ToastProvider>
			</ThemeProvider>
		</QueryClientProvider>
		
	);
}

export default App;
