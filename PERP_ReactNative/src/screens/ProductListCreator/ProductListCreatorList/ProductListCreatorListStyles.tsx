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
        height: getHeight() - 212,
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
        borderBottomColor: palette.Gray_500,
        backgroundColor: palette.White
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
        color: palette.Black,
    },

    textQuanlity:{
        color: palette.Black,
        fontWeight: 'bold',
        fontSize: 14
    },

    itemRow2:{
        marginTop: 2
    },
    item: {
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#ccc',
      },
      itemText: {
        fontSize: 18,
      },
      hiddenItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-end',
        zIndex: -1
      },

      editButton: {
        backgroundColor: palette.DarkGreen,
        height: 65,
        flexDirection:'row',
        alignItems:'center',
        width: 50,
        justifyContent:'center'
        // padding: 10,
      },
      deleteButton: {
        backgroundColor: palette.Red_500,
        height: 65,
                flexDirection:'row',
        alignItems:'center',
        width: 50,
        justifyContent:'center'
        // padding: 10,
      },
      buttonText: {
        color: '#fff',
        fontSize: 16,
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
        flexDirection:'row',
        alignItems:'center', 
        gap: 5
      },
      notBold: {
        fontWeight: 'bold',
        color: palette.Red_600 
    },

    btnPopArea:{
        display:'flex',
        flexDirection: 'row',
        gap: 20
    },

    btnDelete:{
        backgroundColor: palette.Red_500
    },

    btnCancel:{
      backgroundColor:palette.White,
      borderColor: palette.DarkGreen,
      borderWidth: 2
    },

    btnTextCancel:{
      color: palette.DarkGreen
    }
    //   buttonText: {
    //     color: 'white',
    //     fontWeight: 'bold',
    //     textAlign: 'center',
    //   },
    
    // btnBack:{
    //     width: '49%',
    //     flexDirection:'row',
    //     justifyContent:'center'
    // },
})
export default styles