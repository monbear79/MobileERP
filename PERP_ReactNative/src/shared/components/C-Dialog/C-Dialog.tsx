import React, { useState } from 'react';
import { View, Text, Modal, Button, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { palette } from '@/theme/themes';

interface CDialogProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  message: string;
  onPressOK?: () => void | Promise<void>;
  closeOnOKPress?: boolean;
}


const CDialog: React.FC<CDialogProps> = ({ 
  visible, 
  onClose, 
  title, 
  message, 
  onPressOK,
  closeOnOKPress = true 
}) => {
  const handleOKPress = async () => {
    if (onPressOK) {
      await onPressOK();
    }
    
    if (closeOnOKPress) {
      onClose();
    }
  };

  const renderContent = (content: string | React.ReactNode) => {
    if (typeof content === 'string') {
      return <Text numberOfLines={10} style={styles.modalText}>{content}</Text>;
    }
    return content;
  };

  const renderTitle = (titleContent: string | React.ReactNode) => {
    if (typeof titleContent === 'string') {
      return <Text style={styles.modalTitle}>{titleContent}</Text>;
    }
    return titleContent;
  };
  
  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}

      hardwareAccelerated={true}
      statusBarTranslucent={true}
    >
      <View style={styles.centeredView}>
        <View style={styles.modalView}>
        {renderTitle(title)}
        {renderContent(message)}
          <TouchableOpacity
            style={styles.button}
            onPress={handleOKPress}
          >
            <Text style={styles.buttonText}>OK</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};


const styles = StyleSheet.create({
    // container: {
    //   flex: 1,
    //   justifyContent: 'center',
    //   alignItems: 'center',
    // },
    centeredView: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: 'rgba(0, 0, 0, 0.5)',

    },
    modalView: {
      width: Dimensions.get('window').width - 50,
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
      width:120,
      backgroundColor: palette.DarkGreen,
      borderRadius: 10,
      padding: 10,
      elevation: 2,
    },
    buttonText: {
      color: 'white',
      fontWeight: 'bold',
      textAlign: 'center',
    },
  });

export default CDialog;