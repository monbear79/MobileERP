import { useCallback, useEffect, useRef, useState } from 'react';
import * as React from 'react';
import styles from "./SysLoginStyles";
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome'
import { faEye, faEyeSlash,faEnvelope,faLock,faCog } from '@fortawesome/free-solid-svg-icons';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  Image, 
  Keyboard,
} from 'react-native';
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum.ts";
import Validator from '@/shared/utils/dataValidate';
import { useToast } from '@/shared/contexts/toast.context';
import { ENumToastType } from '@/shared/enum/toast-type.enum';
import CLoading from '@/shared/components/C-Loading/C-Loading';
import { zustandMMKVStorage } from '@/shared/utils/storage';
import { useApiService } from '@/shared/services/api-service';
import DeviceInfo from 'react-native-device-info';
import { useConfigStore } from '@/shared/services/store/config-server.store';


const SrcSysLogin: React.FC = (props: any) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [emailFocused, setEmailFocused] = useState(false);
    const [passwordFocused, setPasswordFocused] = useState(false);
    const [loginParams, setLoginParams] = useState(null); 
    const [imeCode, setImeCode] = useState('');
    //toast
    const { showToast } = useToast();

    //api
    const apiService = useApiService();
    const getTokenAPI = apiService.auth.GetToken(loginParams);

    const {setConfig } = useConfigStore();
    const inputRef = useRef(null);

   useEffect(() => {
    zustandMMKVStorage.removeItem("stateLogin")
    loadSavedConfig();
    if (loginParams) {
      getTokenAPI.fetchData();
    }
}, [loginParams]);

const loadSavedConfig = async () => {
  try {
    const savedConfig = await zustandMMKVStorage.getItem('APP_CONFIG');
    if (savedConfig) {
      const parsed = JSON.parse(savedConfig);
      setConfig(parsed.AUTHEN_BASE_URL, parsed.SERVICE_BASE_URL);
      
    }
  } catch (error) {
    console.error('Error loading config:', error);
  }
};

useEffect(() => {
  getAndroidId();
  getNameCache();

}, []);

const getNameCache = async () => {
  try {
    const name = await zustandMMKVStorage.getItem("username")
    if(name){
      setEmail(JSON.parse(name.toString()))
    }
  } catch (error) {
    
  }
}

const getAndroidId = async () => {
  try {
    const id = await DeviceInfo.getUniqueId();
    zustandMMKVStorage.setItem("IMEI",JSON.stringify(id))
    setImeCode(id)
  } catch (error) {
    showToast(`Không thể lấy thông tin mã máy: ${error}`)
  }
};

// Effect xử lý khi có loginData
useEffect(() => {
    if (getTokenAPI.data) {
        const token = getTokenAPI.data.access_token;
        
        const refreshToken = getTokenAPI.data.refresh_token;
        if (token && refreshToken) {
            zustandMMKVStorage.setItem('stateLogin', "true");
            zustandMMKVStorage.setItem('token', token);
            zustandMMKVStorage.setItem('refreshToken', refreshToken);
            console.log('Saved tokens -> access:', token, 'refresh:', refreshToken);
            props.navigation.navigate(ENUM_SCREEN_NAME.DASHBOARD_SCREEN);
            showToast("Đăng nhập thành công", ENumToastType.SUCCESS);
            zustandMMKVStorage.setItem("username",JSON.stringify(email))
            
            // setLoginParams(null);
        }
    }
}, [getTokenAPI.data]);
// Effect xử lý khi có loginData
// useEffect(() => {
//   if (getTokenAPI.data) {
//     const token = getTokenAPI.data.access_token;
//     const refreshToken = getTokenAPI.data.refresh_token;
//     if (token && refreshToken) {
//       zustandMMKVStorage.setItem('stateLogin', "true");
//       zustandMMKVStorage.setItem('token', token);
//       zustandMMKVStorage.setItem('refreshToken', refreshToken);

//       console.log('Saved tokens -> access:', token, 'refresh:', refreshToken);

//       // --- TEST: remove access token immediately to force refresh flow ---
//       zustandMMKVStorage.removeItem('token');
//       console.log('Removed access token for testing refresh flow');

//       props.navigation.navigate(ENUM_SCREEN_NAME.DASHBOARD_SCREEN);
//       showToast("Đăng nhập thành công", ENumToastType.SUCCESS);
//       zustandMMKVStorage.setItem("username", JSON.stringify(email));
//       // setLoginParams(null);
//     }
//   }
// }, [getTokenAPI.data]);

// Handle login errors
useEffect(() => {
    if (getTokenAPI.error && loginParams) {
      // Vui lòng kiểm tra lại thông tin đăng nhập hoặc Cấu hình Server:
        showToast(`Đăng nhập thất bại! ${getTokenAPI.error}`, ENumToastType.ERROR);
        inputRef.current.focus();
        
    }
}, [getTokenAPI.error]);

const handleLoginPress = useCallback(() => {
      setPasswordFocused(false)
    if (!Validator.hasValue(email)) {
        showToast("Bạn chưa nhập vào Tài khoản", ENumToastType.WARNING);
        return;
    }
    
    if (!Validator.hasValue(password)) {
        showToast("Bạn chưa nhập vào Mật khẩu", ENumToastType.WARNING);
        return;
    }
    try {
        const params = {[email]:password};
        setLoginParams(params);
        Keyboard.dismiss();
    } catch (err) {
        showToast(`Đăng nhập thất bại: ${err}`, ENumToastType.ERROR);
    }
}, [email, password]);


    const handleEmailChange = useCallback((text) => {
      setEmail(text);
     
    }, []);

    const handlePasswordChange = useCallback((text) => {
      setPassword(text);
    }, []);



   
    return (
        <View style={styles.container}>
         
         <CLoading loading={getTokenAPI.loading} />
         <Image source={require('@/assets/images/bps_logo.jpg')} style={styles.logo}/>
      
          <Text style={styles.title}>Đăng nhập</Text>
          <View style={[styles.inputContainer, emailFocused && styles.inputFocused]}>
          <FontAwesomeIcon icon={faEnvelope} size={20} color="gray" style={styles.icon} />
            <TextInput
              style={[styles.input]}
              autoFocus={true}
              placeholder="Tài khoản"
              value={email}
              onChangeText={handleEmailChange}
              keyboardType="email-address"
              onFocus={() => setEmailFocused(true)}
              onBlur={() => setEmailFocused(false)}
            />
          </View>
    
          <View style={[styles.inputContainer, passwordFocused && styles.inputFocused]}>
          <FontAwesomeIcon icon={faLock} size={20} color="gray" style={styles.icon} />
            <TextInput
              ref={inputRef}
              style={[styles.input]}
              placeholder="Mật khẩu"
              value={password}
              onChangeText={handlePasswordChange}
              secureTextEntry={!showPassword}
              onFocus={() => setPasswordFocused(true)}
              // onBlur={() => handleLoginPress()}
            />
            <TouchableOpacity 
              style={styles.eyeIcon}  
              onPress={() => setShowPassword(!showPassword)}
            >
             <FontAwesomeIcon 
                icon={showPassword ? faEyeSlash : faEye} 
                size={20} 
                color="gray" 
                />

            </TouchableOpacity>
          </View>
          <TouchableOpacity style={styles.settingsIcon} onPress={() => props.navigation.navigate(ENUM_SCREEN_NAME.CONFIG_SCREEN,{imeCode})}>
            <FontAwesomeIcon icon={faCog} size={20} color="gray" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.button} onPress={() => handleLoginPress()}>
            <Text style={styles.loginButtonText}>ĐĂNG NHẬP</Text>
          </TouchableOpacity>
        </View>

      );
    };

export default SrcSysLogin