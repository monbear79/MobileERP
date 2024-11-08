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
        padding: 7,
        backgroundColor: 'white'
    },
    area:{
        marginBottom: 10
    },
    
    title:{
        color: palette.DarkGreen,
        fontSize: 14,
        marginBottom: 5,
        fontWeight: '600'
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
        height: getHeight() - 298
    },

    btnArea:{
        width: '100%',
        backgroundColor: 'white',
        flexDirection:'row',
        justifyContent: 'space-between',
        alignItems:'center',
        gap: 5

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
        flex: 1,
        flexDirection:'row',
        justifyContent:'center'
    },

    btnDelete:{
        flex: 2,
        flexDirection:'row',
        justifyContent:'center'
    },

    btnNext:{
        flex: 1,
        flexDirection:'row',
        justifyContent:'center'
    }
})

export default styles;