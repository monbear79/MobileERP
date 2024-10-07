import { palette } from "@/theme/themes";
import { StyleSheet } from "react-native";

const styles = StyleSheet.create({
    tabBar: {
        height: 70,
        width: '100%',
        flexDirection: 'row',
        justifyContent:'space-between'
    },

    btnTabBar:{
        width: '50%',
        flexDirection: 'row',
        alignItems:'center',
        justifyContent:'center',
        borderBottomWidth: 1,
        borderBottomColor: palette.Gray_400,
        borderLeftColor:palette.Gray_400,
        borderLeftWidth: 1
    },

    textBtnTabBar: {
        color:'black'
    }
})

export default styles