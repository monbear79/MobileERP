import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  //style của login và chung với config
    container: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 20,
      backgroundColor: 'white',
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
      borderColor:'green'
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
        borderColor: 'green',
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
    loginButton: {
      backgroundColor: 'green',
      padding: 15,
      borderRadius: 5,
      width: '100%',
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
      width:'49%',
      display:'flex',
      flexDirection:'row',
      alignSelf: 'flex-start',
      gap:5
    }
  });

export default styles;
