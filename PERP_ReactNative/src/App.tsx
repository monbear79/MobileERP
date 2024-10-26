import 'react-native-gesture-handler';
import {QueryClient, QueryClientProvider} from '@tanstack/react-query';

import {ThemeProvider} from '@/theme';

import ApplicationNavigator from '@/navigator/Application';
import React from 'react'
import { zustandMMKVStorage } from './shared/utils/storage';
import {SafeAreaProvider} from "react-native-safe-area-context";
import { ToastProvider } from './shared/components/C-Toast/C-ToastProvider/C-ToastProvider';
import CToast from './shared/components/C-Toast/C-CustomToast/C-CustomToast';

const queryClient = new QueryClient();

function App() {
	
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
