import Validator from '@/shared/utils/dataValidate';
import { HEIGHT } from '@/shared/utils/responsive';
import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';

interface CartItem {
    CartNo: string;
    StaffName: string;
    StaffScanTime: string;
}

interface CartListProps {
    data: CartItem[];
}

const CartList: React.FC<CartListProps> = ({ data }) => {
    if (data.length === 0) {
        return <Text style={styles.noDataText}>Không có dữ liệu</Text>;
    }

    return (
         <View style={{ maxHeight: HEIGHT * 0.6, paddingBottom: 10 }}>

        <FlatList
            

            data={data}
            keyExtractor={(item, index) => `${item.CartNo}_${index}`}
            renderItem={({ item }) => (
                <View style={styles.cartItem}>
                    <View style={styles.infoContainer}>
                        <Text style={styles.cartText}>{item.CartNo}</Text>

                        <Text style={styles.scanInfo}>
                            <Text style={styles.staffName}>{item.StaffName}</Text>
                            {' | '}
                            {Validator.formatDate(item.StaffScanTime)}
                        </Text>
                    </View>
                </View>
            )}
        />
                </View>

    );
};



const styles = StyleSheet.create({
    noDataText: {
        fontStyle: 'italic',
        color: '#999',
        textAlign: 'center',
    },
    cartItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 10,
        backgroundColor: '#fff',
        borderRadius: 6,
        borderWidth: 0.5,
        borderColor: '#ccc',
    },
    icon: {
        marginRight: 10,
    },
    infoContainer: {
        flex: 1,
    },
    staffName: {
        fontWeight: 'bold',
        fontSize: 12,
        textTransform: 'uppercase',
        color: 'red',
    },
    cartText: {
        fontWeight: 'bold',
        fontSize: 14,
        textTransform: 'uppercase',
        color: '#000',
    },
    scanInfo: {
        fontSize: 12,
        color: '#333',
    },
    label: {
        color: 'red',
    },
});

export default React.memo(CartList);
