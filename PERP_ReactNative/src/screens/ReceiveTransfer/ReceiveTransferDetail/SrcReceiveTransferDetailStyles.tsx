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
        backgroundColor:'white',
        height: '100%',
        width: '100%'
    },
    tabButton: {
        flex: 1,
        flexDirection:'row',
        justifyContent:'center',
        alignItems:'center',
        paddingVertical: 10,
        backgroundColor: palette.Gray_200,
      },
      activeTabButton: {
        borderBottomWidth: 2,
        borderBottomColor: palette.DarkGreen
      },
      tabText: {
        color: palette.Black,
      },
      activeTabText: {
        color: palette.DarkGreen,
        fontWeight: "bold",
      },

    tabBar: {
        height: 40,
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
        height: getHeight() - 178,
        padding: 7
    },
    area:{
        marginBottom: 15
    },
    
    title:{
        color: palette.DarkGreen,
        fontSize: 14,
        fontWeight: 'bold',
        marginBottom: 2
    },

    textShipping:{
        color: palette.Gray_600,
        fontSize: 14
    },

    orderArea:{
        // width: '100%',
        flexDirection:"row",
        height: 45,
        gap: 10,
        justifyContent:'space-between'
 
    },

    line:{
        borderLeftWidth: 1,
        borderColor: palette.Gray_400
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
        fontSize: 14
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
        height: 35,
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
        // borderColor: '#DBDEE7',
        // backgroundColor: '#DBDEE7'
    },

    nameProduct:{
        fontSize: 14,
        color: 'black'
    },

    noName:{
        color: palette.DarkGreen,
        fontSize: 14
    },

    countArea:{
        marginBottom: 20,
        flexDirection: 'row',
        justifyContent:'space-between'
    },

    textRed:{
        color: palette.Red_500,
        fontSize: 14
    },

    numRed: {
        color: palette.Red_500,
        fontSize: 14
    },

    textGreen:{
        color:palette.DarkGreen,
        fontSize: 14
    },

    numGreen:{
        color: palette.DarkGreen,
        fontSize: 14
    },

    orderProgress:{
        height: '40%',
    },

    orderRecieved:{
        height: '53%',
        
    },

    layoutrecieved:{
        flexDirection: 'row',
        alignItems:'center',
        justifyContent:'space-between',
        paddingBottom: 10,
        borderBottomWidth: 1,
        marginBottom: 10,
        borderBottomColor: palette.Gray_400
    },

    orderRecievedBlock1:{
        
    },

    orderRecievedBlock2:{
   
    },

    textRecived:{
        color: palette.Black
    },

    textQRecived:{
        fontSize: 16,
        color: palette.DarkGreen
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
        fontSize: 14,
        color: 'black'
    },

    btnArea:{
        width: '100%',
        backgroundColor: 'white',
        flexDirection:'row',
        justifyContent: 'space-between',
        alignItems:'center',
        paddingLeft: 5,
        paddingRight: 5,
        // position: 'absolute',
        // bottom: 0,
        // paddingBottom: 2
       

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
        fontSize: 14,
        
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