import React from 'react';
import QRCodeScanner from 'react-native-qrcode-scanner';
import { RNCamera } from 'react-native-camera';
import { View, Text } from 'react-native';

const ScanScreen: React.FC = () => {
    const onSuccess = (e: { data: string }) => {
        // Xử lý dữ liệu quét được
        console.log(e.data);
    };

    return (
        <QRCodeScanner
            onRead={onSuccess}
            flashMode={RNCamera.Constants.FlashMode.torch}
            topContent={<Text style={{ padding: 10 }}>Phía trên camera</Text>}
            bottomContent={
                <Text style={{ padding: 10 }}>Phía dưới camera</Text>
            }
        />
    );
};

export default ScanScreen;
