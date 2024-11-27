import { Dimensions, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import React, { memo, useEffect, useState } from 'react'
import { FlatList } from "react-native-gesture-handler";
import CLoading from "../C-Loading/C-Loading";
import { palette } from "@/theme/themes";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faCancel, faPencil, faTrash } from "@fortawesome/free-solid-svg-icons";
import CCustomSearch from "../C-CustomSearch/CCustomSearch";
import { SwipeListView } from "react-native-swipe-list-view";
import { NavigationProp, useNavigation } from "@react-navigation/native";

class MDefaultSwipeModel {
    Barcode: string
    Quantity: number
    ProductName: string
}

class CCustomSwipeListProps {
    data: any[]
    isShowTem?: boolean
    hasSearch?:boolean
    showEditBtn?:boolean
    showDeleteBtn?:boolean
    hasTitleHeader?:boolean
    showDialog?:boolean
    customTitleLeft?: string | React.ReactNode;
    customTitleRight?: string | React.ReactNode;
    callBackReloadData?: () => void
    callBackDelete?: (any) => void
    callBackUpdate?: (any) => void
    customRenderItem?: (item: any) => React.ReactElement
    canEditItem?: (item: any) => boolean;
    canDeleteItem?: (item: any) => boolean;
}


const getHeight = () => {
    return Dimensions.get('window').height;
}

const CCustomSwipeList: React.FC<CCustomSwipeListProps> = ({
    data = [],
    callBackReloadData,
    callBackDelete,
    callBackUpdate,
    isShowTem = false,
    hasSearch = true,
    customRenderItem,
    customTitleLeft,
    customTitleRight,
    hasTitleHeader = true,
    showEditBtn = true,
    showDeleteBtn = true,
    showDialog = true,
    canEditItem,
    canDeleteItem,
    })  => {
    const navigation: NavigationProp<{ [key: string]: any }> = useNavigation();
    const [isShowPopDelete, setIsShowPopDelete] = useState(false)
    const [itemDelete, setItemDelete] = useState<MDefaultSwipeModel>()
    const [listInventoryFiler, setListInventoryFiler] = useState([])

    const swipeListRef = React.useRef(null);
    // Default render item function
    const defaultRenderItem = ({ item }) => (
        <View style={styles.itemContainer}>
            <View style={styles.itemRow1}>
                <View style={styles.itemBlockCode}>
                    <Text style={styles.textItem}>{item.Barcode} {isShowTem && <Text>| {item.LabelName}</Text>}</Text>
                </View>
                <View>
                    <Text style={styles.textQuanlity}>{item.Quantity}</Text>
                </View>
            </View>
            <View style={styles.itemRow2}>
                <Text numberOfLines={1} style={styles.textItem}>{item.ProductName}</Text>
            </View>
        </View>
    );

    const filterData = async (query: string) => {
        if (!query) {
            await callBackReloadData()
            // APIGetInventoryGetList(IMEI, LocationID)
            setListInventoryFiler(data);
            return;
        }

        // Filter products based on the query
        const filteredInventory = data.filter(inventory => {
            const lowerCaseQuery = query.toLowerCase();
            const productNameMatches = inventory.ProductName?.toLowerCase().includes(lowerCaseQuery);
            const barcodeMatches = inventory.Barcode?.toLowerCase().includes(lowerCaseQuery);
            return productNameMatches || barcodeMatches;
        });

        // Update the filtered list state
        setListInventoryFiler(filteredInventory);
    };

    const handleGetKeySearch = (data: string) => {
        filterData(data)
    }

    const hanldeCancelDelete = () => {
        setItemDelete(null)
        setIsShowPopDelete(false)
    }

    const handleDeleteProduct = (item: any) => {
        callBackDelete(item)
        setItemDelete(null)
        setIsShowPopDelete(false)
        swipeListRef.current.closeAllOpenRows()
    };

    const hanldeChoseItemDelete = async (item: any) => {
        if (item) {
            if(!showDialog){
                callBackDelete(item)
                swipeListRef.current.closeAllOpenRows()
            }
            await setItemDelete(item)
            setIsShowPopDelete(true)
        }
    }

    const handleEditProduct = (item: any) => {
        callBackUpdate(item)
    };

    useEffect(() => {
        setListInventoryFiler(data)
    }, [data])


    React.useEffect(() => {
        const unsubscribe = navigation.addListener('focus', () => {
            swipeListRef.current.closeAllOpenRows()
        });
        return unsubscribe
    }, [navigation]);



    return (
        <View style={styles.container}>

            {showDialog && <Modal
                animationType="fade"
                transparent={true}
                visible={isShowPopDelete}
            >
                <View style={styles.centeredView}>
                    <View style={styles.modalView}>
                        <Text style={styles.modalTitle}>Bạn chắc chắn muốn xóa</Text>
                        <Text numberOfLines={10} style={styles.modalText}>
                            Dữ liệu <Text style={styles.notBold}>{itemDelete?.Barcode}</Text> bị xóa sẽ <Text style={styles.notBold}>KHÔNG THỂ</Text> phục hồi lại
                        </Text>
                        <View style={styles.btnPopArea}>
                            <TouchableOpacity
                                style={[styles.button, styles.btnCancel]}
                                onPress={() => hanldeCancelDelete()}
                            >
                                <FontAwesomeIcon icon={faCancel} color={palette.DarkGreen} />
                                <Text style={[styles.buttonText, styles.btnTextCancel]}>HỦY</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.button, styles.btnDelete]}
                                onPress={() => handleDeleteProduct(itemDelete)}
                            >
                                <FontAwesomeIcon icon={faTrash} color="white" />
                                <Text style={styles.buttonText}>ĐỒNG Ý</Text>

                            </TouchableOpacity>
                        </View>

                    </View>
                </View>
            </Modal>}
            {hasSearch &&<View>
                <CCustomSearch   onBlurValue={handleGetKeySearch} height={45} placeholder="Tìm sản phẩm theo tên, barcode" />
            </View>}

            {hasTitleHeader && <View style={styles.headList}>
                <Text style={styles.textHeadList}>{customTitleLeft ? customTitleLeft : 'Tên sản phẩm'}</Text>
                <Text style={styles.textHeadList}>{customTitleRight ? customTitleRight : 'Số lượng quét'}</Text>
            </View>}

            <View style={styles.listArea}>
                {listInventoryFiler.length <= 0 && <Text style={styles.textListNone}>Không tìm thấy dữ liệu</Text>}
                <SwipeListView
                    initialNumToRender={10}
                    maxToRenderPerBatch={20}
                    ref={swipeListRef}
                    removeClippedSubviews={true}
                    data={listInventoryFiler}
                    keyExtractor={(item, index) => index.toString()}
                    renderItem={customRenderItem ? customRenderItem : defaultRenderItem}

                    renderHiddenItem={(data, rowMap) => (
                        <View style={styles.hiddenItem}>
                            { showEditBtn && (
                                <View>
                                    {canEditItem ? (
                                        canEditItem(data.item) && (
                                            <TouchableOpacity
                                                style={styles.editButton}
                                                onPress={() => handleEditProduct(data.item)}
                                            >
                                                <FontAwesomeIcon icon={faPencil} size={28} color={palette.White} />
                                            </TouchableOpacity>
                                        )
                                    ) : (
                                        <TouchableOpacity
                                            style={styles.editButton}
                                            onPress={() => handleEditProduct(data.item)}
                                        >
                                            <FontAwesomeIcon icon={faPencil} size={28} color={palette.White} />
                                        </TouchableOpacity>
                                    )}
                                </View>
                            )}
                    
                    {showDeleteBtn && (
                        <View>
                            {canDeleteItem ? (
                                canDeleteItem(data.item) && (
                                    <TouchableOpacity
                                        style={styles.deleteButton}
                                        onPress={() => hanldeChoseItemDelete(data.item)}
                                    >
                                        <FontAwesomeIcon icon={faTrash} size={28} color={palette.White} />
                                    </TouchableOpacity>
                                )
                            ) : (
                                <TouchableOpacity
                                    style={styles.deleteButton}
                                    onPress={() => hanldeChoseItemDelete(data.item)}
                                >
                                    <FontAwesomeIcon icon={faTrash} size={28} color={palette.White} />
                                </TouchableOpacity>
                            )}
                        </View>
                        )}
                    </View>
                    )}
                    rightOpenValue={(showEditBtn && showDeleteBtn) ? -100 : - 50}
                    disableRightSwipe
                    previewOpenValue={0}
                    previewOpenDelay={0}
                />

            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: 'white',
        width: '100%',
    },


    headList: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 10
    },

    textHeadList: {
        color: palette.Gray_700,
        fontWeight: 'bold',
        fontSize: 14
    },

    listArea: {
        height: getHeight() - 217,
        paddingBottom: 10,
        paddingTop: 5
    },

    btnArea: {
        width: '100%',
        backgroundColor: 'white',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',

    },
    btnAction: {
        backgroundColor: palette.DarkGreen,
        height: 40,
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 4,
        width: '49%',
        justifyContent: 'center'

    },

    textBtn: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 14,

    },

    itemContainer: {
        padding: 7,
        paddingBottom: 15,
        borderBottomWidth: 1,
        borderBottomColor: palette.Gray_500,
        backgroundColor: palette.White
    },

    itemRow1: {
        flexDirection: 'row',
        justifyContent: 'space-between'
    },

    itemBlockCode: {
        flexDirection: 'row',
        gap: 5
    },

    textItem: {
        fontSize: 14,
        color: palette.Black,
    },

    textQuanlity: {
        color: palette.Black,
        fontWeight: 'bold',
        fontSize: 14
    },

    itemRow2: {
        marginTop: 2
    },
    item: {
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#ccc',
    },
    itemText: {
        fontSize: 18,
    },
    hiddenItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-end',
        zIndex: -1
    },

    editButton: {
        backgroundColor: palette.DarkGreen,
        // height: 65,
        height:'100%',
        flexDirection: 'row',
        alignItems: 'center',
        width: 50,
        justifyContent: 'center',
        // padding: 10,
    },
    deleteButton: {
        backgroundColor: palette.Red_500,
        height:'100%',
        flexDirection: 'row',
        alignItems: 'center',
        width: 50,
        justifyContent: 'center'
        // padding: 10,
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
    },

    centeredView: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    modalView: {
        width: 300,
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
        backgroundColor: palette.DarkGreen,
        borderRadius: 10,
        padding: 10,
        elevation: 2,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5
    },
    notBold: {
        fontWeight: 'bold',
        color: palette.Red_600
    },

    btnPopArea: {
        display: 'flex',
        flexDirection: 'row',
        gap: 20
    },

    btnDelete: {
        backgroundColor: palette.Red_500
    },

    btnCancel: {
        backgroundColor: palette.White,
        borderColor: palette.DarkGreen,
        borderWidth: 2
    },

    btnTextCancel: {
        color: palette.DarkGreen
    },

    textListNone:{
        height: '100%',
        textAlign:'center',
        color: palette.Gray_700,
        marginTop: 20
    }
})

export default memo(CCustomSwipeList) 