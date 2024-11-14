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
        color: palette.DarkGreen,
        fontWeight: 'bold',
        fontSize: 14,
        marginBottom: 5
    },

    body:{
        height: getHeight() - 150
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
        color: palette.DarkGreen,
        fontSize: 14
    },

    nameInfo: {
        width: '49%',
        color: palette.Black,
        fontSize: 14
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
        
        backgroundColor: 'white',
        flexDirection:'row',
        justifyContent: 'space-between',
        alignItems:'center',
        gap:10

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