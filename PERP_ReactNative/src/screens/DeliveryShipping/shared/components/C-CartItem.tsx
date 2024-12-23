import { palette } from "@/theme/themes";
import React, { useCallback, useMemo } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import MPackedOrder from "../models/M-PackedOrder.model";

// Constants
const ITEM_HEIGHT = 60;
const ITEM_HEIGHT_NO_ADDRESS = 40;

// Types
interface CartItemProps {
    item: MPackedOrder;
    onDelete: (item: MPackedOrder) => void;
    textStyle: {
        cartNoText: object;
        addressText: object;
        deleteButtonText: object;
    };
}

// Optimized CartItem Component
const CartItem = React.memo<CartItemProps>(({ 
    item, 
    onDelete,
    textStyle
}) => {
    // Memoize container style
    const containerStyle = useMemo(() => [
        styles.cartItemContainer,
        !item.Address && { height: ITEM_HEIGHT_NO_ADDRESS }
    ], [item.Address]);


    // Memoize onDeletePress callback
    const onDeletePress = useCallback(() => {
        onDelete(item);
    }, [item, onDelete]);

    return (
        <View style={containerStyle}>
            <View style={styles.cartItemRow}>
                <Text 
                    numberOfLines={1} 
                    style={textStyle.cartNoText}
                >
                    {item.CartNo}
                </Text>
                <TouchableOpacity 
                    style={styles.deleteButton} 
                    onPress={onDeletePress}
                >
                    <Text style={textStyle.deleteButtonText}>XÓA</Text>
                </TouchableOpacity>
            </View>
            {item.Address ? (
                <Text 
                    numberOfLines={2} 
                    style={textStyle.addressText}
                >
                    {item.Address}
                </Text>
            ) : null}
        </View>
    );
});


const styles = StyleSheet.create({
    cartItemContainer: {
        flexDirection: 'column',
        borderBottomWidth: 1,
        paddingBottom: 5,
        borderColor: palette.Gray_500,
        justifyContent: 'center'
    },
    cartItemRow:{
        flexDirection:'row',
        justifyContent:'space-between',
        alignItems:'center',
        paddingTop:5
    },
    // cartNoText:{color:palette.Black},
    deleteButton:{borderWidth: 1, borderRadius:5, padding:3,borderColor:palette.Gray_300,marginRight:10},
    // deleteButtonText:{color:palette.Red_500,fontWeight:'bold',fontSize:11},
    // addressText:{color:palette.Black}
    // ... other styles
});

export default CartItem