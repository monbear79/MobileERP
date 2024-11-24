import { palette } from '@/theme/themes';
import { faCheck } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import React from 'react';
import { TouchableOpacity, View, StyleSheet } from 'react-native';

const SimpleCircleCheckbox = ({ 
    checked, 
    onValueChange, 
    size = 24, 
    color = palette.DarkGreen 
}) => (
    <TouchableOpacity 
        onPress={() => onValueChange(!checked)}
        activeOpacity={0.8}
    >
        <View style={[
            styles.circle,
            {
                width: size,
                height: size,
                borderColor: color,
                backgroundColor: checked ? color : 'white',
            }
        ]}>
            {checked && (
                <FontAwesomeIcon 
                    size={size * 0.6} 
                    color='white' 
                    icon={faCheck} 
                />
            )}
        </View>
    </TouchableOpacity>
);

const styles = StyleSheet.create({
    circle: {
        borderWidth: 2,
        borderRadius: 999,
        justifyContent: 'center',
        alignItems: 'center',
    }
});

export default SimpleCircleCheckbox;