import { useState } from 'react';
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
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum.ts";

const SrcSysLogin: React.FC = (props: any) => {
    const [email, setEmail] = useState('quoc.ct');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [emailFocused, setEmailFocused] = useState(false);
    const [passwordFocused, setPasswordFocused] = useState(false);

    //Không sử dụng prop thì navigation theo cách này
    const navigation: NavigationProp<{ [key: string]: any }> = useNavigation();
    const handleSettingsPress = () => {
      navigation.navigate(ENUM_SCREEN_NAME.CONFIG_SCREEN);
    };
    //end
    
    return (
        <View style={styles.container}>
         <Image
        source={require('@/assets/images/bps_logo.jpg')}
        style={styles.logo}
      />
    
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
          <TouchableOpacity style={styles.loginButton} onPress={() => props.navigation.navigate(ENUM_SCREEN_NAME.DASHBOARD_SCREEN)}>
            <Text style={styles.loginButtonText}>ĐĂNG NHẬP</Text>
          </TouchableOpacity>
        </View>
      );
    };

export default SrcSysLogin