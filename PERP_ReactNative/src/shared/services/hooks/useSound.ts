import { useCallback } from 'react';
import { Vibration, Platform } from 'react-native';
import SoundPlayer from 'react-native-sound-player';
import SystemSetting from 'react-native-system-setting';

type FeedbackType = 'success' | 'error' | 'warning' | 'info';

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
                // case 'warning':
                //     await SoundPlayer.playSoundFile('warning', 'mp3');
                //     break;
                // default:
                //     await SoundPlayer.playSoundFile('notification', 'mp3');
            }
        } catch (error) {
            console.log('Error playing sound:', error);
        }
    };

    const handleSound = useCallback(async (type: FeedbackType) => {
        try {
            const volume = await SystemSetting.getVolume();

            const vibrationPatterns = {
                success: [0, 100],
                error: [0, 400, 200, 400],
                // warning: [0, 200, 100, 200],
                // info: [0, 100]
            };

            if (Platform.OS === 'android') {
                Vibration.vibrate(vibrationPatterns[type]);
            } else {
                Vibration.vibrate();
            }

            if (volume < 0.5) {
                await SystemSetting.setVolume(0.5);
                setTimeout(async () => {
                    await SystemSetting.setVolume(volume);
                }, 1000);
            }

            await playSound(type);
        } catch (error) {
            console.log('Error handling feedback:', error);
        }
    }, []);

    return { handleSound };
};

export default useSound;