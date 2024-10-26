import { useCallback, useEffect, useState } from 'react';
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
} from 'react-native';
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum.ts";
import Validator from '@/shared/utils/dataValidate';
import { useToast } from '@/shared/contexts/toast.context';
import { ENumToastType } from '@/shared/enum/toast-type.enum';
import CLoading from '@/shared/components/C-Loading/C-Loading';
import { zustandMMKVStorage } from '@/shared/utils/storage';
import { useApiService } from '@/shared/services/api-service';


const SrcSysLogin: React.FC = (props: any) => {
    const [email, setEmail] = useState(null);
    const [password, setPassword] = useState(null);
    const [showPassword, setShowPassword] = useState(false);
    const [emailFocused, setEmailFocused] = useState(false);
    const [passwordFocused, setPasswordFocused] = useState(false);
    const [loginParams, setLoginParams] = useState(null); 

    //toast
    const { showToast } = useToast();

    //api
    const apiService = useApiService();
    const module = 
      {
        ListAPI: [
          {
            Code: 1,
            Name:  'api 1',
            Variable:  'getListA',
            API:  'http://getListA',
          },
          {
            Code: 2,
            Name:  'api 2',
            Variable:  'getListB',
            API:  'http://getListB',
          },
          {
            Code: 3,
            Name:  'api 3',
            Variable:  'getListC',
            API:  'http://getListC',
          }
        ]
      }


   const apis = apiService.function(module.ListAPI);
    
  //  const handleSomeAction = async () => {
  //    try {
  //      // Giả sử có API "GetData" trong module.ListAPI
  //      const response = await apis.getListA({ someParam: 'value' });
  //      console.log(response)
  //      // Xử lý response
  //    } catch (error) {
  //      // Xử lý error
  //    }
  //  };

   const { fetchData,data:loginData, loading, error } = apiService.auth.GetToken(loginParams);

   useEffect(() => {
    if (loginParams) {
        fetchData();
    }
}, [loginParams]); // Dependency là loginParams

// Effect xử lý khi có loginData
useEffect(() => {
    if (loginData) {
        const token = loginData.access_token;
        const refreshToken = loginData.refresh_token;
        
        if (token && refreshToken) {
            zustandMMKVStorage.setItem('token', token);
            zustandMMKVStorage.setItem('refreshToken', refreshToken);
            props.navigation.navigate(ENUM_SCREEN_NAME.DASHBOARD_SCREEN);
            showToast("Đăng nhập thành công", ENumToastType.SUCCESS);
            setEmail(null);
            setPassword(null);
            setLoginParams(null);
        }
    }
}, [loginData]);

// Handle login errors
useEffect(() => {
    if (error) {
        console.error('Login error details:', error);
        showToast("Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin đăng nhập.", ENumToastType.ERROR);
    }
}, [error]);

const handleLoginPress = useCallback(() => {
    if (!Validator.hasValue(email)) {
        showToast("Bạn chưa nhập vào Tài khoản", ENumToastType.WARNING);
        return;
    }
    
    if (!Validator.hasValue(password)) {
        showToast("Bạn chưa nhập vào Mật khẩu", ENumToastType.WARNING);
        return;
    }

    try {
        const params = {
            [email]:password
        };
        
        // console.log('Sending login params:', params);
        setLoginParams(params); // Chỉ cần set loginParams, useEffect sẽ tự động gọi fetchData
    } catch (err) {
        console.error('Login error:', err);
        showToast("Đăng nhập thất bại", ENumToastType.ERROR);
    }
}, [email, password]);


    const handleEmailChange = useCallback((text) => {
      setEmail(text);
    }, []);

    const handlePasswordChange = useCallback((text) => {
      setPassword(text);
    }, []);



    // <CLoading loading={loading} />
    return (
        <View style={styles.container}>
         

         <Image source={require('@/assets/images/bps_logo.jpg')} style={styles.logo}/>
      
          <Text style={styles.title}>Đăng nhập</Text>
          <View style={[styles.inputContainer, emailFocused && styles.inputFocused]}>
          <FontAwesomeIcon icon={faEnvelope} size={20} color="gray" style={styles.icon} />
            <TextInput
              style={[styles.input]}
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
              style={[styles.input]}
              placeholder="Mật khẩu"
              value={password}
              onChangeText={handlePasswordChange}
              secureTextEntry={!showPassword}
              onFocus={() => setPasswordFocused(true)}
              onBlur={() => setPasswordFocused(false)}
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
          <TouchableOpacity style={styles.settingsIcon} onPress={() => props.navigation.navigate(ENUM_SCREEN_NAME.CONFIG_SCREEN)}>
            <FontAwesomeIcon icon={faCog} size={20} color="gray" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.loginButton} onPress={() => handleLoginPress()}>
            <Text style={styles.loginButtonText}>ĐĂNG NHẬP</Text>
          </TouchableOpacity>
        </View>

      );
    };

export default SrcSysLogin