import { palette } from "@/theme/themes";
import { Dimensions, StyleSheet } from "react-native";

const styles = StyleSheet.create({
    container: {
        backgroundColor: 'white',
        padding: 7,
        height: Dimensions.get('window').height - 90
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
        marginTop: 20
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
        fontSize: 14,
        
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