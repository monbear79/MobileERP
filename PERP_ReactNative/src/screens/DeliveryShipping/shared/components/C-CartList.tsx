import { palette } from "@/theme/themes";
import { FlatList, ListRenderItem, Platform, StyleSheet } from "react-native";
import MPackedOrder from "../models/M-PackedOrder.model";
import React, { useCallback, useMemo } from "react";
import CartItem from "./C-CartItem";
// Constants
const ITEM_HEIGHT = 60;
const ITEM_HEIGHT_NO_ADDRESS = 40;

const CartList: React.FC<{
    data: MPackedOrder[];
    height: number;
    onDeleteItem: (item: MPackedOrder) => void;
}> = React.memo(({ data, height, onDeleteItem }) => {

     // Reverse the data
     const reversedData = useMemo(() => [...data].reverse(), [data]);
     
    // Memoize text styles to prevent re-creation
    const textStyle = useMemo(() => ({
        cartNoText: styles.cartNoText,
        addressText: styles.addressText,
        deleteButtonText: styles.deleteButtonText
    }), []);

    // Memoize renderItem function
    const renderItem = useCallback<ListRenderItem<MPackedOrder>>(({ item }) => (
        <CartItem 
            item={item} 
            onDelete={onDeleteItem}
            textStyle={textStyle}
        />
    ), [onDeleteItem, textStyle]);

    // Memoize getItemLayout function
    const getItemLayout = useCallback((_, index: number) => ({
        length: ITEM_HEIGHT,
        offset: ITEM_HEIGHT * index,
        index,
    }), []);

    // Memoize keyExtractor
    const keyExtractor = useCallback((item: MPackedOrder) => 
        item.Code.toString() || Math.random().toString(), 
    []);

    return (
        <FlatList
            data={reversedData}
            // inverted={true}
            renderItem={renderItem}
            keyExtractor={keyExtractor}
            getItemLayout={getItemLayout}
            style={[styles.list, { height }]}
            removeClippedSubviews={true}
            maxToRenderPerBatch={8}
            updateCellsBatchingPeriod={50}
            initialNumToRender={10}
            windowSize={11}
            maintainVisibleContentPosition={{
                minIndexForVisible: 0,
                autoscrollToTopThreshold: 10,
            }}
            showsVerticalScrollIndicator={false}
            scrollEventThrottle={16}
            {...Platform.select({
                android: {
                    removeClippedSubviews: true,
                },
                ios: {
                    scrollIndicatorInsets: { right: 1 },
                }
            })}
        />
    );
});

const styles = StyleSheet.create({
    list: {
        // flex: 1,
        // backgroundColor:'red'
    },
    cartItemContainer: {
        flexDirection: 'column',
        borderBottomWidth: StyleSheet.hairlineWidth,
        paddingBottom: 5,
        borderColor: palette.Gray_500,
        justifyContent: 'center',
        height: ITEM_HEIGHT,
    },
    cartItemRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 5,
        paddingHorizontal: 10,
    },
    cartNoText: {
        color: palette.Black,
        fontSize: 14,
    },
    deleteButton: {
        borderWidth: StyleSheet.hairlineWidth,
        borderRadius: 5,
        padding: 3,
        borderColor: palette.Gray_300,
        marginLeft: 10,
    },
    deleteButtonText: {
        color: palette.Red_500,
        fontWeight: 'bold',
        fontSize: 11,
    },
    addressText: {
        color: palette.Black,
        fontSize: 13,
        paddingHorizontal: 10,
        marginTop: 2,
    },
});

export default CartList;