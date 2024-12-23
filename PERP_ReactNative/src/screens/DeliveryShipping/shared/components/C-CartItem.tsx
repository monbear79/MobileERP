import { palette } from "@/theme/themes";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import MPackedOrder from "../models/M-PackedOrder.model";
interface CartItemProps {
    item: MPackedOrder
    onDelete: (item: MPackedOrder) => void;
  }

const CartItem = React.memo<CartItemProps>(({ item, onDelete }) => {
    return (
    <View style={styles.cartItemContainer}>
        <View style={[styles.cartItemRow,!item.Address ? {height: 40} : {}]}>
            <Text numberOfLines={1} style={styles.cartNoText}>
                {item.CartNo}
            </Text>
            <TouchableOpacity 
                style={styles.deleteButton} 
                onPress={() => onDelete(item)}
            >
                <Text style={styles.deleteButtonText}>XÓA</Text>
            </TouchableOpacity>
        </View>
     
      {item.Address && <Text numberOfLines={2} style={[styles.addressText,{}]}>
            {item.Address}
        </Text>}
        
    </View>
)});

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
    cartNoText:{color:palette.Black},
    deleteButton:{borderWidth: 1, borderRadius:5, padding:3,borderColor:palette.Gray_300,marginRight:10},
    deleteButtonText:{color:palette.Red_500,fontWeight:'bold',fontSize:11},
    addressText:{color:palette.Black}
    // ... other styles
});

export default CartItem