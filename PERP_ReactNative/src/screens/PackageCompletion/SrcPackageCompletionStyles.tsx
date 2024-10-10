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
        padding: 7,
        height: '100%',
        width: '100%',
        backgroundColor: 'white',
    },

    viewArea:{
        height: getHeight() - 89
    },

    area:{
        marginBottom: 7
    },

    areaFlex:{
        flexDirection: 'row',
        justifyContent: 'space-between'
    },

    inputFlexArea:{
        width:'50%',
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
        fontSize: 15
    },

    btnArea:{
        width: '100%',
        backgroundColor: 'white',
        flexDirection:'row',
        justifyContent: 'space-between',
        alignItems:'center',
        position: 'absolute',
        bottom: 0,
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
        width: '24%',
        flexDirection:'row',
        justifyContent:'center'
    },

    btnDelete:{
        width: '24%',
        flexDirection:'row',
        justifyContent:'center'
    },

    btnNext:{
        width: '50%',
        flexDirection:'row',
        justifyContent:'center'
    },

})

export default styles