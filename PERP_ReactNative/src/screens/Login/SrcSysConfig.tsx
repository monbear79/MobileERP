// src/screens/SrcSysConfig.tsx
import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Image, KeyboardAvoidingView, ScrollView, Platform, Alert } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import { zustandMMKVStorage } from '@/shared/utils/storage';
import { DEFAULT_CONFIG } from '@/shared/constant/value.const';
import { ENUM_SCREEN_NAME } from '@/shared/enum/screen-name.enum';
import styles from './SysLoginStyles';
import { useConfigStore } from '@/shared/contexts/configServer.context';
import { useToast } from '@/shared/contexts/toast.context';
import { ENumToastType } from '@/shared/enum/toast-type.enum';


const SrcSysConfig: React.FC = (props: any) => {
  const { AUTHEN_BASE_URL, SERVICE_BASE_URL, setConfig } = useConfigStore(); // Sử dụng store
  // State để lưu giá trị tạm thời của config
  const [configUrls, setConfigUrls] = useState({
    AUTHEN_BASE_URL: AUTHEN_BASE_URL || DEFAULT_CONFIG.AUTHEN_BASE_URL,
    SERVICE_BASE_URL: SERVICE_BASE_URL || DEFAULT_CONFIG.SERVICE_BASE_URL,
  });
  const [imeCode, setImeCode] = useState('');
  const [configOrderFocused, setConfigOrderFocused] = useState(false);
  const [configStoreFocused, setConfigStoreFocused] = useState(false);

   //toast
   const { showToast } = useToast();

  useEffect(() => {
    getAndroidId();
    loadSavedConfig();
  }, []);

  const getAndroidId = async () => {
    try {
      const id = await DeviceInfo.getUniqueId();
      setImeCode(id);
    } catch (error) {
      showToast(`Không thể lấy thông tin mã máy: ${error}`)
    }
  };

  // Load config đã lưu
  const loadSavedConfig = async () => {
    try {
      const savedConfig = await zustandMMKVStorage.getItem('APP_CONFIG');
      if (savedConfig) {
        const parsed = JSON.parse(savedConfig);
        setConfigUrls(parsed);
        setConfig(parsed.AUTHEN_BASE_URL, parsed.SERVICE_BASE_URL);
      }
    } catch (error) {
      console.error('Error loading config:', error);
    }
  };

  const handleSave = async () => {
    try {
      if (!configUrls.AUTHEN_BASE_URL || !configUrls.SERVICE_BASE_URL) {
        showToast("Vui lòng nhập đầy đủ thông tin cấu hình", ENumToastType.WARNING);
        return;
      }

      // Lưu vào Storage và set global variable
      await zustandMMKVStorage.setItem('APP_CONFIG', JSON.stringify(configUrls));
      setConfig(configUrls.AUTHEN_BASE_URL, configUrls.SERVICE_BASE_URL);
      
      showToast("Đã lưu cấu hình thành công",ENumToastType.SUCCESS)
      props.navigation.navigate(ENUM_SCREEN_NAME.LOGIN_SCREEN)
    } catch (error) {
      showToast(`Không thể lưu cấu hình. Vui lòng thử lại: ${error}`)
    }
  };

  const handleCancel = async () => {
    const savedConfig = await zustandMMKVStorage.getItem('APP_CONFIG');
      if (savedConfig) {
        const parsed = JSON.parse(savedConfig);
        setConfigUrls(parsed);
      }
    props.navigation.navigate(ENUM_SCREEN_NAME.LOGIN_SCREEN)
  }
  
  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{flex: 1}}
    >
      <ScrollView contentContainerStyle={{flexGrow: 1, justifyContent: 'center'}}>
        <View style={styles.container}>
          <Image
            source={require('@/assets/images/bps_logo.jpg')}
            style={styles.logo}
          />

          <Text style={styles.title}>Cấu hình</Text>
          
          <View style={styles.widthFull}>
            <Text style={styles.labelText}>Cấu hình Server Đơn hàng Web</Text>
          </View>
          <View style={[styles.inputContainer, configOrderFocused && styles.inputFocused]}>
            <TextInput
              style={styles.input}
              value={configUrls.AUTHEN_BASE_URL}
              onChangeText={(value) => 
                setConfigUrls(prev => ({ ...prev, AUTHEN_BASE_URL: value }))
              }
              onFocus={() => setConfigOrderFocused(true)}
              onBlur={() => setConfigOrderFocused(false)}
            />
          </View>

          <View style={styles.widthFull}>
            <Text style={styles.labelText}>Cấu hình Server Cửa hàng</Text>
          </View>
          <View style={[styles.inputContainer, configStoreFocused && styles.inputFocused]}>
            <TextInput
              style={styles.input}
              value={configUrls.SERVICE_BASE_URL}
              onChangeText={(value) => 
                setConfigUrls(prev => ({ ...prev, SERVICE_BASE_URL: value }))
              }
              onFocus={() => setConfigStoreFocused(true)}
              onBlur={() => setConfigStoreFocused(false)}
            />
          </View>

          <View style={styles.widthFull}>
            <Text style={styles.labelText}>Mã máy IMEI</Text>
          </View>
          <View style={styles.inputContainer}>
            <TextInput
              style={[styles.input, { backgroundColor: '#f0f3f5', color: 'black' }]}
              value={imeCode}
              editable={false}
            />
          </View>

          <View style={styles.groupButton}>
            <TouchableOpacity
              style={[styles.button,styles.cancelButton]}
              onPress={handleCancel}
            >
              <Text style={[styles.loginButtonText,styles.cancelText]}>HỦY</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.button}
              onPress={handleSave}
            >
              <Text style={styles.loginButtonText}>LƯU</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default SrcSysConfig;