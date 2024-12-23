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
        backgroundColor: 'white',
        flex:1
    },
    area:{
        marginBottom: 10,
    },
    
    title:{
        color: palette.DarkGreen,
        fontSize: 14,
        marginBottom: 5,
        fontWeight: 'bold'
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

   

    footer:{
        position:'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor:'white',
        padding: 10,
      },
      btnArea: {
        flexDirection: 'row',
        justifyContent:'space-between',
        width:'100%',
        gap:5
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

    btnDeleteDialog:{
        backgroundColor: palette.Red_500
    },

    btnNext:{
        flex: 1,
        flexDirection:'row',
        justifyContent:'center'
    }, 
    noDataText:{
        textAlign: 'center',
        color: palette.Gray_700,
        fontSize: 13,
        marginTop: 20
    },

    centeredView: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    modalView: {
        width: 300,
        backgroundColor: 'white',
        borderRadius: 20,
        padding: 35,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 15,
        textAlign: 'center',
    },
    modalText: {
        marginBottom: 15,
        textAlign: 'center',
    },
    button: {
        backgroundColor: palette.DarkGreen,
        borderRadius: 10,
        padding: 10,
        elevation: 2,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5
    },
    notBold: {
        fontWeight: 'bold',
        color: palette.Red_600
    },

    btnPopArea: {
        display: 'flex',
        flexDirection: 'row',
        gap: 20
    },

    // btnDelete: {
    //     backgroundColor: palette.Red_500
    // },

    btnCancel: {
        backgroundColor: palette.White,
        borderColor: palette.DarkGreen,
        borderWidth: 2
    },

    btnTextCancel: {
        color: palette.DarkGreen
    },

    textListNone:{
        height: '100%',
        textAlign:'center',
        color: palette.Gray_700,
        marginTop: 20
    },

    buttonText: {
        color: '#fff',
        fontSize: 16,
    },

    btnConfirmDialog:{
        backgroundColor: palette.DarkGreen
    }

})

export default styles;