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
        padding: 7,
        backgroundColor: 'white'
    },

    title:{
        color: palette.Black,
        fontWeight: 'bold',
        fontSize: 16,
        marginBottom: 5
    },

    body:{
        height: getHeight() - 130
    },

    area:{
        marginBottom: 20
    },

    infoArea:{
        paddingLeft: 7,
        paddingRight: 7
    },

    infoBlock:{
        flexDirection: 'row',
        marginBottom: 5,
        
    },

    titleInfo:{
        width: '49%',
        gap: 10,
        color: palette.Black,
        fontSize: 15
    },

    nameInfo: {
        width: '49%',
        color: palette.Black,
        fontSize: 15
    },

    inputPassword:{
        height: 40,
        borderWidth: 0.5,
        borderRadius: 3,
        textAlign: 'right',
        paddingRight: 10,
        paddingLeft: 10
    },

    inputPasswordFocus:{
        height: 40,
        borderWidth: 1.5,
        borderRadius: 3,
        borderColor: palette.DarkGreen,
        textAlign: 'right',
        paddingRight: 10,
        paddingLeft: 10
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
        fontSize: 12,
        
    },

    btnBack:{
        width: '40%',
        flexDirection:'row',
        justifyContent:'center'
    },

    btnClose:{
        width: '59%',
        flexDirection:'row',
        justifyContent:'center'
    }
})

export default styles