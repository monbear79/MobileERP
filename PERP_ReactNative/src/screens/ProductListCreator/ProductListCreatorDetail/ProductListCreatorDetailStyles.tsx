import { palette } from "@/theme/themes";
import { StyleSheet } from "react-native";

const styles = StyleSheet.create({
    container: {
        backgroundColor: 'white',
        padding: 7,
        height: '100%'
    },

    head:{
        flexDirection: 'row',
        alignItems:'center',
        gap: 10,
        justifyContent: 'flex-end'
    },

    iconHead:{
        fontSize: 15
    },

    textHead:{
        fontSize: 15,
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
        height: 70, 
        width: 70,
        objectFit: 'contain'
    },

    productIDArea:{
        flexDirection:'row',
        justifyContent:'space-between',
        gap:20
    },

    textProduct:{
        fontSize: 15,
        fontWeight: 'bold'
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

    btnUpdate:{
        width: '70%',
        flexDirection:'row',
        justifyContent:'center'
    },

    btnClose:{
        width: '29%',
        flexDirection:'row',
        justifyContent:'center'
    }
})

export default styles