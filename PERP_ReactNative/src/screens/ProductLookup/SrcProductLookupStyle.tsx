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
        backgroundColor:'white',
        flex: 1
    },

    area:{
        marginBottom: 15,

    },

    area1:{
        flexDirection:'row',
        justifyContent: 'space-between'
    },

    barcodeArea:{
        width: '60%'
    },

    imageProduct:{
        flex: 1,
        height: '100%', 
        width: 100,
        objectFit: 'contain'
        // height: 300,
        // width: 300
    },
    
    title:{
        color: palette.DarkGreen,
        // fontSize: 16,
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
        // fontSize: 16
    },
    nameProduct:{
        fontSize: 14,
        color: 'black',
        marginTop: 10
    },

    noName:{
        color: '#95A1AB',
        // fontSize: 16,
        marginTop: 10
    },

    textInfo:{
        // fontSize: 16
    },

    price:{
        marginBottom: 5,
   
        // fontSize: 16
    },

    basePrice:{
     textDecorationLine:'line-through'
    },
    priceRed:{
        color: palette.Red_500,
        textDecorationLine: 'line-through'
    },
    priceGreen:{
        color: palette.DarkGreen
    },

    headList:{
        flexDirection:'row',
        justifyContent: 'space-between'
    },

    bodyList:{

    },

    listWareHouse:{
        // height: getHeight() - 493
        minHeight: 420
    },

    itemWareHouse:{
        flexDirection: 'row',
        justifyContent: 'space-between',
        height: 40,
        alignItems:'center'
    },

    infoWareHouse:{
        flexDirection: 'row', 
        gap: 5,
        alignItems:'center'
    }, 

    nameWareHouse:{
        color: 'black',
        // fontSize: 16
    },

    checkboxWareHouse:{

    },
    quantityProduct:{

    },

    textQuantity:{
        fontSize: 14,
        color: palette.Black
    },
    btnArea:{
        width: '100%',
        backgroundColor: 'white',
        flexDirection:'row',
        justifyContent: 'space-between',
        alignItems:'center',
        marginBottom: -2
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
        width: '50%',
        flexDirection:'row',
        justifyContent:'center'
    },
areaRow: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'flex-start',
},

infoColLeft: {
  flex: 1,
  paddingRight: 12,
  minWidth: 0,
},

infoColRight: {
  flex: 1,
  alignItems: 'flex-end', // đẩy cả label & value sát phải
  minWidth: 0,
},

titleRight: { textAlign: 'right' },
textRight: { textAlign: 'right' },


    // checkbox:{
    //     true: palette.DarkGreen
    // }
})

export default styles