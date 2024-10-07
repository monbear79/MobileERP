import { palette } from "@/theme/themes";
import { Dimensions, StyleSheet } from "react-native";
const getWidth = () => {
    return Dimensions.get('window').width;
}

const getHeight = () => {
    return Dimensions.get('window').height;
}

const styles = StyleSheet.create({
    container:{
        backgroundColor:'white'
    },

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

    btnTabBarActive:{
        width: '50%',
        flexDirection: 'row',
        alignItems:'center',
        justifyContent:'center',
        borderBottomWidth: 2,
        borderBottomColor: palette.DarkGreen,
        borderLeftColor:palette.Gray_400,
        borderLeftWidth: 1
    },

    textBtnTabBar: {
        color:'black'
    },

    textBtnTabBarActive:{
        color:palette.DarkGreen
    },

    body:{
        height: getHeight() - 195,
        padding: 5
    },
    area:{
        marginBottom: 15
    },
    
    title:{
        color: palette.Darkgreen_650,
        fontSize: 16,
        marginBottom: 5,
        fontWeight: '600'
    },

    textShipping:{
        color: palette.Gray_600,
        fontSize: 18
    },

    orderArea:{
        // width: '100%',
        flexDirection:"row",
        height: 45,
        gap: 10,
        justifyContent:'space-between'
 
    },

    iconOrderArea:{
        height: 45,
        width:45,
        backgroundColor: palette.DarkGreen, 
        borderRadius: 5,
        flexDirection:'row',
        alignItems:'center',
        justifyContent:'center'
    },

    inputOrder:{
        width: getWidth() - 65,
        borderWidth: 1.5,
        borderRadius: 5,
        borderColor: palette.DarkGreen,
        padding: 10,
        fontSize: 16
    },

    orderListArea:{
        height: getHeight() - 267
    },

    rowSecond:{
        flexDirection:'row',
        gap: 10,
        justifyContent:'space-between'
    },

    areaOrder:{
        width: '48%'
    },

    dropdown:{
        height: 45,
        borderWidth: 1.5,
        padding: 5,
        borderRadius: 5,
        borderColor: palette.DarkGreen,
    },

    inputQuantity:{
        height: 45,
        borderWidth: 1.5,
        padding: 5,
        borderRadius: 5,
        borderColor: palette.DarkGreen,
    },

    inputQuantityDisable:{
        height: 45,
        borderWidth: 1.5,
        padding: 5,
        borderRadius: 5,
        borderColor: '#DBDEE7',
        backgroundColor: '#DBDEE7'
    },

    nameProduct:{
        fontSize: 16,
        color: 'black'
    },

    noName:{
        color: '#95A1AB',
        fontSize: 16
    },

    countArea:{
        flexDirection: 'row',
        justifyContent:'space-between'
    },

    textRed:{
        color: palette.Red_500,
        fontSize: 16
    },

    numRed: {
        color: palette.Red_500,
        fontSize: 16
    },

    textGreen:{
        color:palette.DarkGreen,
        fontSize: 16
    },

    numGreen:{
        color: palette.DarkGreen,
        fontSize: 16
    },

    orderProgress:{
        height: '40%',
    },

    orderRecieved:{
        height: '55%',
    },
    
    listOrder:{
        paddingLeft: 10,
        paddingRight: 10
    },

    itemList:{
        flexDirection: 'row',
        gap: 30,
        alignItems:'center',
        height: 30
    },

    textItemOrder:{
        fontSize: 18,
        color: 'black'
    },

    btnArea:{
        width: '100%',
        backgroundColor: 'white',
        flexDirection:'row',
        justifyContent: 'space-between',
        alignItems:'center',
        paddingLeft: 5,
        paddingRight: 5

    },
    btnAction:{
        backgroundColor:palette.DarkGreen,
        height: 40,
        flexDirection:'row',
        alignItems:'center',
        borderRadius: 5,
        
    },

    textBtn:{
        color: 'white',
        fontWeight: 'bold',
        fontSize: 12,
        
    },

    btnBack:{
        width: '23%',
        flexDirection:'row',
        justifyContent:'center'
    },

    btnDelete:{
        width: '23%',
        flexDirection:'row',
        justifyContent:'center'
    },

    btnNext:{
        width: '50%',
        flexDirection:'row',
        justifyContent:'center'
    },

    btnBackRecieved:{
        width: '49%',
        flexDirection:'row',
        justifyContent:'center'
    },

    btnCompleteRecieved: {
        width: '49%',
        flexDirection:'row',
        justifyContent:'center'
    }
})

export default styles