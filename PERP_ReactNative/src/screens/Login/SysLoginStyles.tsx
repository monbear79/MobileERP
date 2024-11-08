import { Dimensions, StyleSheet } from 'react-native';
import { palette } from '@/theme/themes';

const styles = StyleSheet.create({
  //style của login và chung với config
  body:{
    height: Dimensions.get('window').height,
  },

    container: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 20,
      paddingVertical: 40,
      backgroundColor: 'white',

      // paddingBottom:30
    },
    logo: {
      width: 200,
      height: 50,
      resizeMode: 'contain',
      marginBottom: 30,
    },
    title: {
      fontSize: 18,
      color:'black',
      fontWeight: 'bold',
      marginBottom: 20,
      paddingBottom: 10, 
      borderBottomWidth: 3,
      borderRadius: 1,
      borderColor:palette.Darkgreen_650
    },
    inputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: '#ccc',
      borderRadius: 5,
      marginBottom: 15,
    },
    icon: {
        marginRight: 5,
        marginLeft: 10,
    },
    input: {
      flex: 1,
      padding: 10,
    },
    inputFocused: {
        borderColor: palette.Darkgreen_650,
    },
    settingsIcon: {
        position: 'absolute',
        top: 20,
        right: 20,
    },
    eyeIcon: {
      padding: 10,
    },
    eyeIconImage: {
      width: 20,
      height: 20,
    },
    button: {
      backgroundColor: palette.Darkgreen_650,
      padding: 15,
      borderRadius: 5,
      width: '100%',
    },
    cancelButton:{
      backgroundColor:'white',
      borderWidth:1,
      borderColor:palette.Darkgreen_650
    },
    cancelText:{
      color:palette.Darkgreen_650
    },
    loginButtonText: {
      color: '#fff',
      textAlign: 'center',
      fontWeight: 'bold',
    },
    widthFull:{
      width:'100%'
    },
    // Các style mới cho màn hình Cấu hình
    labelText: {
      fontSize: 16,
      color: 'black',
      marginBottom: 5,
    },
    groupButton:{
      width:'49.5%',
      display:'flex',
      flexDirection:'row',
      alignSelf: 'flex-start',
      gap:5
    }
  });

export default styles;
