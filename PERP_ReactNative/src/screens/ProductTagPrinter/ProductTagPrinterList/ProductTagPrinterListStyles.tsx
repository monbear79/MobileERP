import { palette } from "@/theme/themes";
import { Dimensions, StyleSheet } from "react-native";
const getWidth = () => {
    return Dimensions.get('window').width;
}

const getHeight = () => {
    return Dimensions.get('window').height;
}
const styles = StyleSheet.create({
    container: {
        backgroundColor:'white',
        height: '100%',
        width: '100%',
        padding: 7
    },


    headList:{
        flexDirection:'row',
        justifyContent:'space-between',
        marginTop: 10
    },

    textHeadList:{
        color:  palette.Gray_700,
        fontWeight: 'bold',
        fontSize: 14
    },

    listArea:{
        height: getHeight() - 206,
        paddingBottom: 10,
        paddingTop: 5
    },

    btnArea:{
        width: '100%',
        backgroundColor: 'white',
        flexDirection:'row',
        justifyContent: 'space-between',
        alignItems:'center',

    },
    btnAction:{
        backgroundColor:palette.DarkGreen,
        height: 40,
        flexDirection:'row',
        alignItems:'center',
        borderRadius: 4,
        width: '49%',
        justifyContent:'center'
        
    },

    textBtn:{
        color: 'white',
        fontWeight: 'bold',
        fontSize: 14,
        
    },

    itemContainer:{
        padding: 7,
        paddingBottom: 15,
        borderBottomWidth: 1,
        borderBottomColor: palette.Gray_500
    },

    itemRow1:{
        flexDirection: 'row',
        justifyContent:'space-between'
    },

    itemBlockCode:{
        flexDirection: 'row',
        gap: 5
    },

    textItem:{
        fontSize: 14,
        color: palette.Black
    },

    textQuanlity:{
        color: palette.Black,
        fontWeight: 'bold',
        fontSize: 14
    },

    itemRow2:{
        marginTop: 2
    },

    dropdown:{
        height: 40,
        borderWidth: 1.5,
        padding: 5,
        borderRadius: 5,
        borderColor: palette.DarkGreen,
        width: '49%',
        backgroundColor: palette.DarkGreen
    },
    
    // btnBack:{
    //     width: '49%',
    //     flexDirection:'row',
    //     justifyContent:'center'
    // },
})
export default styles