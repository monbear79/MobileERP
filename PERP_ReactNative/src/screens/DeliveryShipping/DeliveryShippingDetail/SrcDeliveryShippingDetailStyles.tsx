import { palette } from '@/theme/themes';
import { Dimensions, StyleSheet } from 'react-native';
const getWidth = () => {
    return Dimensions.get('window').width;
}

const getHeight = () => {
    return Dimensions.get('window').height;
}
const styles = StyleSheet.create({
    container:{
        padding: 5,
        height: getHeight() - 25 - 55,
        backgroundColor: 'white'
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
        height: getHeight() - 267 - 55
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
        borderRadius: 5,
        
    },

    textBtn:{
        color: 'white',
        fontWeight: 'bold',
        fontSize: 12,
        
    },

    btnBack:{
        width: '22%',
        flexDirection:'row',
        justifyContent:'center'
    },

    btnDelete:{
        width: '50%',
        flexDirection:'row',
        justifyContent:'center'
    },

    btnNext:{
        width: '22%',
        flexDirection:'row',
        justifyContent:'center'
    }
})

export default styles;