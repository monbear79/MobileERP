import { useRef, useState } from 'react';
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
import { NavigationProp, ParamListBase, useNavigation } from '@react-navigation/native';
import CLoading from '@/shared/components/C-Loading/C-Loading';

const SrcSysLogin: React.FC = (props: any) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [emailFocused, setEmailFocused] = useState(false);
    const [passwordFocused, setPasswordFocused] = useState(false);

    //toast
    const { showToast } = useToast();
  
    const handleLoginPress = () => {
      if(!Validator.hasValue(email)){
        showToast("Bạn chưa nhập vào email", ENumToastType.WARNING)
      }else if(!Validator.hasValue(password)){
        showToast("Bạn chưa nhập vào password", ENumToastType.WARNING)
      }
      else{
        props.navigation.navigate(ENUM_SCREEN_NAME.DASHBOARD_SCREEN)
        showToast("Đăng nhập thành công", ENumToastType.SUCCESS)
        setEmail('')
        setPassword('')
      }
    };

    
    const [loading, setLoading] = useState(true);
    setTimeout(() => setLoading(false), 5000);
    
    
    return (
      
        <View style={styles.container}>
          <CLoading loading={loading} />

         <Image source={require('@/assets/images/bps_logo.jpg')} style={styles.logo}/>
      
          <Text style={styles.title}>Đăng nhập</Text>
          <View style={[styles.inputContainer, emailFocused && styles.inputFocused]}>
          <FontAwesomeIcon icon={faEnvelope} size={20} color="gray" style={styles.icon} />
            <TextInput
              style={[styles.input]}
              placeholder="Email"
              value={email}
              onChangeText={setEmail}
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
              onChangeText={setPassword}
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