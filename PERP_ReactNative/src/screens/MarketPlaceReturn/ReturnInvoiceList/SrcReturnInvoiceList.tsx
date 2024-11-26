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


const getWidth = () => {
    return Dimensions.get('window').width;
}

const getHeight = () => {
    return Dimensions.get('window').height;
}


const SrcReturnInvoiceList: React.FC = ((props:any) => {

    const [listInvoice, setListInvoice] = React.useState<MCartDetail[]>([])

    const functionCache = zustandMMKVStorage.getItem(ENUM_FUNCTION_NAME.MARKETPLACE_RETURNS_FUNCTION);
    const apiFunction = useApiFunction(functionCache);
    const cart:MCartDetail = props.route.params
    //api
    const APIGetListReturnBill = apiFunction.GetListReturnBill();
    //variable
    const {showToast} = useToast();

    //Dialog
    const [showDialog, setShowDialog] = React.useState(false)
    const [messageDialog, setMessageDialog] = React.useState('')


    //#region  Effect 
    React.useEffect(() => {
        if(cart.CartNo){
            ReturnProductInBill(cart);
        }
    },[cart])
    //#endregion

    //#region API
    const ReturnProductInBill = async (cart:MCartDetail) => {
        try {
            const result: MReponseModel = await APIGetListReturnBill.fetchData(cart)
            if(result){
                if(result.ObjectReturn){
                    setListInvoice(result.ObjectReturn)
                    if(APIGetListReturnBill.loading == false){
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
    const handleEdit = (value) => {
        props.navigation.goBack()
        const newValue = {...value,isReturnCache:true,IsSaveBill:true}
        zustandMMKVStorage.setItem('CartReturn',JSON.stringify(newValue))
    }

    const handleBack = () => {
        props.navigation.goBack()
    }
   
  
    return (
        <View style={styles.container}>
          <CLoading loading={APIGetListReturnBill.loading} />
          <CDialog visible={showDialog} onClose={() => setShowDialog(false)} title={'Lỗi'} message={messageDialog} />
            <View  style={{height:getHeight() - 170}}>
            <CCustomSwipeList
            callBackUpdate={(value) =>handleEdit(value)}
                showDeleteBtn={false}
                // callBackDelete={(value) => hanldeChoseItemDelete(value)}
                data={listInvoice}
                hasSearch={false}
                customTitleLeft={`Phiếu trả hàng`}
                customTitleRight={` `}
                customRenderItem={({item}) => (
                    <View style={{borderTopWidth:1,borderColor:palette.Gray_500,paddingTop:5,
                    paddingBottom:5,alignContent:'center',flexDirection:'column',gap:5,backgroundColor:'white'}}>
                        <View style={{flexDirection:'row', gap:10}}>
                            <Text style={{fontWeight:'bold',color:palette.DarkGreen}}>{item.ReturnNo}  |</Text>
                            <Text style={{color:palette.DarkGreen}}>{Validator.formatDate(item.EffDate,'date')}</Text>
                        </View>
                        <View style={{flexDirection:'row', justifyContent:'space-between'}}>
                            <Text style={{fontSize:12,color:palette.Gray_900}}>Người trả hàng: {item.StaffName}</Text>
                            <Text style={{color:palette.Gray_700,fontWeight:'bold',marginRight:10}}>{item.ReturnPayment.toLocaleString('en-US')}</Text>
                        </View>
                
                    </View>
                )}
                />
                </View>

    <View style={styles.btnArea}>
        <TouchableOpacity onPress={() => handleBack()} style={[styles.btnAction]}>
          <Text numberOfLines={1} style={styles.textBtn}>QUAY VỀ</Text>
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
        marginTop:5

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



export default SrcReturnInvoiceList