import React, { useState } from 'react';
import styles from './SysLoginStyles'; 
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
} from 'react-native';
import { ENUM_SCREEN_NAME } from '@/shared/enum/screen-name.enum';


const SrcSysConfig: React.FC = (props: any) => {
  const [serverWeb, setServerWeb] = useState('http://172.16.10.86:71/');
  const [serverStore, setServerStore] = useState('http://172.16.10.86:71/pos/onl/');
  const [imeCode, setImeCode] = useState('946122029688289');
  const [configOrderFocused, setConfigOrderFocused] = useState(false);
  const [configStoreFocused, setConfigStoreFocused] = useState(false);
  return (
    <KeyboardAvoidingView 
    behavior={Platform.OS === "ios" ? "padding" : "height"}
    style={{flex: 1}}
    keyboardVerticalOffset={Platform.OS === "ios" ? 64 : 0}
  >
    <ScrollView 
      contentContainerStyle={{flexGrow: 1, justifyContent: 'center',}}
      keyboardShouldPersistTaps="handled"
    >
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
              style={[styles.input]}
              value={serverWeb}
              onChangeText={setServerWeb}
              onFocus={() => setConfigOrderFocused(true)}
              onBlur={() => setConfigOrderFocused(false)}
            />
          </View>

          <View style={styles.widthFull}>
            <Text style={styles.labelText}>Cấu hình Server Cửa hàng</Text>
          </View>
          <View style={[styles.inputContainer, configStoreFocused && styles.inputFocused]}>
            <TextInput
              style={[styles.input]}
              value={serverStore}
              onChangeText={setServerStore}
              onFocus={() => setConfigStoreFocused(true)}
              onBlur={() => setConfigStoreFocused(false)}
            />
          </View>

          <View style={styles.widthFull}>
            <Text style={styles.labelText}>Mã máy IME</Text>
          </View>
          <View style={[styles.inputContainer]}>
            <TextInput
              style={[styles.input, { backgroundColor: '#E5E5E5' }]}
              value={imeCode}
              editable={false}
            />
          </View>

          <View style={styles.groupButton}>
            <TouchableOpacity
              style={styles.loginButton}
              onPress={() => props.navigation.navigate(ENUM_SCREEN_NAME.LOGIN_SCREEN)}
            >
              <Text style={styles.loginButtonText}>HỦY</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.loginButton}
              onPress={() => props.navigation.navigate(ENUM_SCREEN_NAME.DASHBOARD_SCREEN)}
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