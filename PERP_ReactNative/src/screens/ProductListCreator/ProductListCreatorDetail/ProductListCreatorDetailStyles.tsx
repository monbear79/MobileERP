import { palette } from "@/theme/themes";
import { Dimensions, StyleSheet } from "react-native";

const getHeight = () => {
    return Dimensions.get('window').height
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: 'white',
        padding: 7,
        height: getHeight()
    },

    head:{
        flexDirection: 'row',
        alignItems:'center',
        gap: 10,
        justifyContent: 'flex-end'
    },

    iconHead:{
        fontSize: 14
    },

    textHead:{
        fontSize: 14,
        color: palette.Light_Blue
    },

    area:{
        marginBottom: 10
    },

    body:{
        marginTop: 10
    },

    inputIdProduct:{
        width: '60%'
    },

    imageProduct:{
        flex: 1,
        height: '100%', 
        width: 100,
        objectFit: 'contain'
    },

    productIDArea:{
        flexDirection:'row',
        justifyContent:'space-between',
        gap:20
    },

    textProduct:{
        fontSize: 14,
        fontWeight: 'bold',
        color: palette.Black
    },

    nameProductArea:{
        marginTop: 10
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
        flex: 1,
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

    btnUpdate:{
        // width: '70%',
        flexDirection:'row',
        justifyContent:'center'
    },

    btnClose:{
        // width: '29%',
        flexDirection:'row',
        justifyContent:'center'
    }
})

export default styles