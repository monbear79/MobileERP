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
        height: getHeight() - 206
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
        
    },

    textBtn:{
        color: 'white',
        fontWeight: 'bold',
        fontSize: 14,
        
    },
    
    btnBack:{
        width: '50%',
        flexDirection:'row',
        justifyContent:'center'
    },
})
export default styles