import {Button, Text, TouchableOpacity, View} from "react-native"
import * as React from 'react';
import styles from "./RevieveTransferDetailStyles";

const RecieveTranferDetail: React.FC = (props: any) => {
  
  return (
    <View>
        <View style={styles.tabBar}>
            <TouchableOpacity style={styles.btnTabBar}>
                <Text style={styles.textBtnTabBar}>QUÉT NHẬN HÀNG</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.btnTabBar}>
                <Text style={styles.textBtnTabBar}>SP ĐÃ NHẬN</Text>
            </TouchableOpacity>
        </View>
    </View>

  )
}

export default RecieveTranferDetail
