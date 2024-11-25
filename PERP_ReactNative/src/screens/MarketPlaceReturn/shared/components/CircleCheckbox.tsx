import { palette } from '@/theme/themes';
import { faCheck } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import React from 'react';
import { TouchableOpacity, View, StyleSheet } from 'react-native';

const SimpleCircleCheckbox = ({ 
    checked, 
    onValueChange, 
    size = 24, 
    color = palette.DarkGreen,
    disabled = false // Thêm prop disabled với giá trị mặc định là false
}) => (
    <TouchableOpacity 
        onPress={() => !disabled && onValueChange(!checked)} // Chỉ gọi onValueChange khi không bị disable
        activeOpacity={disabled ? 1 : 0.8} // Không có hiệu ứng press khi disable
        disabled={disabled}
    >
        <View style={[
            styles.circle,
            {
                width: size,
                height: size,
                borderColor: disabled ? palette.Gray_500 : color, // Border màu xám khi disable
                backgroundColor: checked 
                    ? (disabled ? palette.Gray_500 : color) // Nền xám khi checked và disable
                    : 'white',
                opacity: disabled ? 0.6 : 1, // Giảm opacity khi disable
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