import { useCallback } from 'react';
import { Vibration, Platform, NativeModules } from 'react-native';
import SoundPlayer from 'react-native-sound-player';

type FeedbackType = 'success' | 'error' | 'warning' | 'info';

// Lấy native module
const { SystemVolume } = NativeModules;

const useSound = () => {
    const playSound = async (type: FeedbackType) => {
        try {
            switch (type) {
                case 'success':
                    await SoundPlayer.playSoundFile('success', 'mp3');
                    break;
                case 'error':
                    await SoundPlayer.playSoundFile('error', 'mp3');
                    break;
            }
        } catch (error) {
            console.log('Error playing sound:', error);
        }
    };

    const handleSound = useCallback(async (type: FeedbackType) => {
        try {
            if (type === 'error') {
                // Chỉ rung khi là error
                if (Platform.OS === 'android') {
                    Vibration.vibrate([0, 100]); // Rung nhẹ
                } else {
                    Vibration.vibrate(100); // Rung nhẹ trên iOS
                }
                await playSound(type);
            } else if (type === 'success') {
                // Chỉ phát âm thanh khi success
                await playSound(type);
            }
        } catch (error) {
            console.log('Error handling feedback:', error);
        }
    }, []);

    return { handleSound };
};

export default useSound;