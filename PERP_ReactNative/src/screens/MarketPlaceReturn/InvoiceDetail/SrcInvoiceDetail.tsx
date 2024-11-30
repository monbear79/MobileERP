import CLoading from "@/shared/components/C-Loading/C-Loading"
import { Dimensions, Text, TouchableOpacity, View } from "react-native"
import * as React from 'react'
import CCustomSwipeList from "@/shared/components/C-CustomSwipeList/CCustomSwipeList"
import MCartDetail from "../shared/models/M-CardDetail.model"
import { zustandMMKVStorage } from "@/shared/utils/storage"
import { ENUM_FUNCTION_NAME } from "@/shared/enum/function-name.enum"
import useApiFunction from "@/shared/services/hooks/useApiFunction"
import { ENumToastType } from "@/shared/enum/toast-type.enum"
import Validator from "@/shared/utils/dataValidate"
import MReponseModel from "@/shared/models/M-Reponse.model"
import { useToast } from "@/shared/contexts/toast.context"
import CDialog from "@/shared/components/C-Dialog/C-Dialog"
import { StyleSheet } from "react-native"
import { palette } from "@/theme/themes"
import MProduct from "../shared/models/M-Product.model"


const getWidth = () => {
    return Dimensions.get('window').width;
}

const getHeight = () => {
    return Dimensions.get('window').height;
}



const SrcInvoiceDetail: React.FC = ((props:any) => {


    const [listInvoice, setListInvoice] = React.useState<MProduct[]>([])

    const functionCache = zustandMMKVStorage.getItem(ENUM_FUNCTION_NAME.MARKETPLACE_RETURNS_FUNCTION);
    const apiFunction = useApiFunction(functionCache);
    const cart:MCartDetail = props.route.params
    const [cartData,setCartData] = React.useState(new MCartDetail());
    //api
    const APIGetReturnBillDetails = apiFunction.GetReturnBillDetails();
    const APIReturnSaveBill = apiFunction.ReturnSaveBill();
     //loading
     const [loadingStates, setLoadingStates] = React.useState({
        GetReturnBillDetails: false,
        ReturnSaveBill: false,
    });
    //variable
    const {showToast} = useToast();

    //Dialog
    const [showDialog, setShowDialog] = React.useState(false)
    const [messageDialog, setMessageDialog] = React.useState('')

   


    //#region  Effect 
    React.useEffect(() => {
        if(cart.CartNo){
            GetReturnBillDetails(cart);
            setCartData(cart)
        }
    },[cart])

     //loading
     React.useEffect(() => {
        setLoadingStates(prev => ({
            ...prev,
            GetReturnBillDetails: APIGetReturnBillDetails.loading,
            ReturnSaveBill: APIReturnSaveBill.loading,
           
            
        }));
    }, [APIGetReturnBillDetails.loading,APIReturnSaveBill.loading]);
    //#endregion

    //#region API
    const ReturnSaveBill = async (cart:MCartDetail) => {
        try {
            const result: MReponseModel = await APIReturnSaveBill.fetchData(cart)
            if(result){
                if(result.ObjectReturn){
                    if(APIReturnSaveBill.loading == false){
                        showToast("Lưu hóa đơn thành công",ENumToastType.SUCCESS)
                        const cart = {...result.ObjectReturn,IsSaveBill: true}
                        setCartData(cart);
                        GetReturnBillDetails(cart)
                        zustandMMKVStorage.setItem("CartOnPOS",JSON.stringify(cart));
                    }
                    
                }
                else{
                    if(result.StatusCode && result.StatusCode != 0 || Validator.hasValue(result.ErrorString)){
                        setShowDialog(true)
                        setMessageDialog(result.ErrorString);
                    }else{
                        showToast("Đã xảy ra lỗi khi Lưu hóa đơn")
                    }
                }
            }
        } catch (error) {
            setShowDialog(true)
            setMessageDialog(error);
        }
    }

    const GetReturnBillDetails = async (cart:MCartDetail) => {
        try {
            const result: MReponseModel = await APIGetReturnBillDetails.fetchData(cart)
            if(result){
                if(result.ObjectReturn){
                    setListInvoice(result.ObjectReturn)
                    if(APIGetReturnBillDetails.loading == false){
                        showToast("Lấy danh sách phiếu trả hàng thành công",ENumToastType.SUCCESS)
                    }
                    
                }
                else{
                    if(result.StatusCode && result.StatusCode != 0 || Validator.hasValue(result.ErrorString)){
                        setShowDialog(true)
                        setMessageDialog(result.ErrorString);
                    }else{
                        showToast("Đã xảy ra lỗi khi Lấy thông tin phiếu trả hàng")
                    }
                }
            }
        } catch (error) {
            setShowDialog(true)
            setMessageDialog(error);
        }
    }
    //#endregion

    //#region function
    const handleDelete = (value) => {
        const findProduct = listInvoice.find(s => s == value)
        if(findProduct){
            findProduct.Quantity = 0
            showToast("Xóa số lượng trả thành công",ENumToastType.SUCCESS)
        }
    }
    const handleSaveCartReturn = (cart:MCartDetail) => {
        if(Validator.hasValue(cart.CartNo) && Validator.hasListValue(listInvoice)){
            ReturnSaveBill(cart)
        }
    }

    const handleBack = () => {
        props.navigation.goBack()
    }
   
    //#endregion
   
  
    return (
        <View style={styles.container}>
          <CLoading loading={Object.values(loadingStates).some(loading => loading)} />
          <CDialog visible={showDialog} onClose={() => setShowDialog(false)} title={'Lỗi'} message={messageDialog} />
            <View style={{height:getHeight() - 170}}>
            <CCustomSwipeList
            callBackDelete={(value) =>handleDelete(value)}
                showEditBtn={false}
                showDialog={false}
                canDeleteItem={(item) => {
                    return item.Quantity > 0 && !cartData.IsSaveBill && !cartData.ReturnAllCart;
                }}
                data={listInvoice}
                hasSearch={false}
                customTitleLeft={
                    <View style={{flexDirection:'row', gap: 5}}>
                        <Text style={{color: palette.Gray_900,fontWeight:'bold',fontSize:13}}>Tên sản phẩm |</Text>
                        <Text style={{color: palette.Red_500,fontWeight:'bold',fontSize:13}}>SL HĐ: {cartData.TotalQuantity}  | </Text>
                        <Text style={{color: palette.Light_Blue,fontWeight:'bold',fontSize:13}}>SL trả: {cartData.ReturnTotalQuantity} </Text>
                    </View>
                }
                customTitleRight={<Text style={{color: palette.DarkGreen,fontWeight:'bold',fontSize:13}}>SL HĐ/trả</Text>}
                customRenderItem={({item}) => (
                    <View style={{borderTopWidth:1,borderColor:palette.Gray_500,paddingTop:5,
                    paddingBottom:5,alignContent:'center',flexDirection:'column',backgroundColor:'white',
                    justifyContent:'space-between',gap:5
                    }}>
                        <View style={{flexDirection:'row', justifyContent:'space-between',width:'100%'}}>
                            <Text style={{fontWeight:'bold',color:palette.Black}}>{item.Barcode}</Text>
                            <View style={{flexDirection:'row',justifyContent:'space-between',gap:10,marginRight:5}}>
                                <Text style={{color:palette.Black}}>HĐ: {item.QuantityBase.toLocaleString('en-US')} x</Text>
                                <Text numberOfLines={2} style={{color:palette.DarkGreen}}>{item.Price.toLocaleString('en-US')}</Text>
                            </View>
                            
                        </View>

                        <View style={{flexDirection:'row',width:'100%', justifyContent:'space-between'}}>
                          <Text style={{color:palette.Black,width:getWidth() - 150}}>{item.ProductName}</Text>
                            <View style={{flexDirection:'row', justifyContent:'flex-start',gap:10,marginRight:5}}>
                                <Text style={{color:palette.Red_500,fontWeight:'bold'}}>Trả: {item.Quantity.toLocaleString('en-US')}</Text>
                                <Text style={{color:palette.Black,fontWeight:'bold'}}>Đã trả: {item.ReturnedQuantity.toLocaleString('en-US')}</Text>
                            </View>
                        </View>
                
                    </View>
                )}
                />
                </View>

    <View style={styles.btnArea}>
        <TouchableOpacity onPress={() => handleBack()} style={[styles.btnAction]}>
          <Text numberOfLines={1} style={styles.textBtn}>QUAY VỀ</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => handleSaveCartReturn(cartData)} style={[styles.btnAction, 
        !(Validator.hasListValue(listInvoice) && Validator.hasListValue(cartData.ListItems)) 
            || cartData.IsSaveBill ? { pointerEvents: 'none', opacity: 0.7 }: {}]} >
          <Text numberOfLines={1} style={styles.textBtn}>LƯU</Text>
        </TouchableOpacity>
        </View>
    </View>
    )
}) 

const styles = StyleSheet.create({
    container:{
        flex:1,
        paddingLeft:10,
        paddingRight:10,
    },
    btnArea:{
        marginTop:5,
        flexDirection:'row',
        gap:10,
        paddingRight:10

    },
    btnAction:{
        backgroundColor:palette.DarkGreen,
        alignItems:'center',
        borderRadius: 4,
        width:'50%',
        height:60,
        justifyContent:'center'
    },

    textBtn:{
        color: 'white',
        fontWeight: 'bold',
        fontSize: 14,
        
    },
})


export default SrcInvoiceDetail