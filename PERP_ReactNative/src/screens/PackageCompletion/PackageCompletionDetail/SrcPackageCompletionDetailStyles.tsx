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
        height: '100%',
        width: '100%',
        backgroundColor: 'white',
    },

    viewArea:{
        padding: 7,
        height: getHeight() - 103
    },

    area:{
        marginBottom: 7
    },

    areaFlex:{
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 4
    },

    inputFlexArea:{
        flex: 1,
    },

    blockInfo:{
        marginTop: 10
    },

    areaInfo:{
        marginBottom: 5
    },

    blockText:{
        // marginTop: 10,
        width: '100%'
    
    },

    primaryText:{
        color: palette.DarkGreen,
        fontSize: 14
    },

    btnArea:{
        padding: 7,
        width: '100%',
        backgroundColor: 'white',
        flexDirection:'row',
        justifyContent: 'space-between',
        alignItems:'center',
        position: 'absolute',
        bottom: 0,
        gap: 4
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
        flex: 1,
        // width: '24%',
        flexDirection:'row',
        justifyContent:'center'
    },

    btnDelete:{
        flex: 1,
        // width: '24%',
        flexDirection:'row',
        justifyContent:'center'
    },

    btnNext:{
        flex: 1,
        // width: '50%',
        flexDirection:'row',
        justifyContent:'center'
    },

    printerArea:{
        flexDirection: 'row',
        gap: 4
    },

    inputPrintArea:{
        flex: 1
    },

    btnPrinter:{
        marginTop: 22,
        height: 35,
        width: 35,
        backgroundColor: palette.DarkGreen,
        flexDirection: 'row',
        justifyContent:'center',
        alignItems:'center',
        borderRadius: 3
    },

    iconPrinter:{
        color: palette.White
    }

})

export default styles