import  React,{useEffect, useState} from 'react';
import { zustandMMKVStorage } from '@/shared/utils/storage';

import { Alert, BackHandler, Dimensions, StyleSheet, Text,TouchableOpacity,View } from 'react-native';
import CCustomInput from '@/shared/components/C-CustomInput/CCustomInput';
import { palette } from '@/theme/themes';
import CCustomSwipeList from '@/shared/components/C-CustomSwipeList/CCustomSwipeList';
import { WIDTH } from '@/shared/utils/responsive';
import { ENUM_SCREEN_NAME } from '@/shared/enum/screen-name.enum';
import { ENUM_FUNCTION_NAME } from '@/shared/enum/function-name.enum';
import useApiFunction from '@/shared/services/hooks/useApiFunction';
import Validator from '@/shared/utils/dataValidate';
import MDomesticOrder from '../shared/models/M-DomesticOrder.model';
import CLoading from '@/shared/components/C-Loading/C-Loading';
import MDeliveryOrder from '../shared/models/M-DeliveryOrder.model';
import CDialog from '@/shared/components/C-Dialog/C-Dialog';
import MReponseModel from '@/shared/models/M-Reponse.model';
import { useToast } from '@/shared/contexts/toast.context';
import { ENumToastType } from '@/shared/enum/toast-type.enum';
import FormContainerAnimated from '@/shared/components/C-FormContainerAnimated/FormContainerAnimated';
import useSound from '@/shared/services/hooks/useSound';
import { getStatusColor } from '@/shared/utils/status-color';


const SrcDomesticReceiving: React.FC = ((props: any) => {

    //api service
    const functionCache = zustandMMKVStorage.getItem(ENUM_FUNCTION_NAME.DOMESTIC_RECEIVING__FUNCTION);
    const apiFunction = useApiFunction(functionCache);
    const APIGetDomesticOrderByCode = apiFunction.GetDomesticOrderByCode();
    const APIGetListOrderInvoice = apiFunction.GetListOrderInvoice();

    const [order ,setOrder] = useState(new MDomesticOrder())
    const [listOrderInvoice , setListOrderInvoice] = useState<MDeliveryOrder[]>([]);

    const [hasOrderNo, setHasOrderNo] = useState(false);

    const [showDialog, setShowDialog] = React.useState(false)
    const [messageDialog, setMessageDialog] = React.useState(null)

    const [selectCode, setSelectCode] = React.useState(false)
    const [requestFocusCode, setRequestFocusCode] = React.useState(false)

    const {showToast} = useToast();
    const {handleSound} = useSound();

    //#region  Effect

    useEffect(() => {
      const hasOrderInvoice = zustandMMKVStorage.getItem("orderInvoice")
      if(hasOrderInvoice){
        const parseItem = JSON.parse(hasOrderInvoice.toString());
        if(parseItem.DONo){
            GetDomesticOrderByCode(parseItem.DONo)
        }
      }

    },[])

    useEffect(() => {
        if(APIGetDomesticOrderByCode.error){
            Alert.alert(APIGetDomesticOrderByCode.error)
        }

    },[APIGetDomesticOrderByCode.error])

    React.useEffect(() => {
        const backAction = () => {
            handleBack()
            return true; // Ngăn chặn hành vi mặc định
        };
    
        const backHandler = BackHandler.addEventListener(
            "hardwareBackPress",
            backAction
        );
    
        return () => backHandler.remove();
    }, []);
    //#endregion

    //#region API
    const GetListOrderInvoice = async (order:MDomesticOrder) => {
        try {
            const result: MReponseModel = await  APIGetListOrderInvoice.fetchData(order);
            if(result){
                if(result.ObjectReturn || result.StatusCode == 0){
                    setListOrderInvoice(result.ObjectReturn)
                    if(APIGetListOrderInvoice.loading == false){
                        showToast("Lấy danh sách hóa đơn thành công",ENumToastType.SUCCESS)
                    }
                }
                else{
                    if(Validator.hasValue(result.ErrorString)){
                        setShowDialog(true)
                        setMessageDialog(result.ErrorString);
                    }else{
                        showToast("Đã xảy ra lỗi khi Lấy danh sách hóa đơn",ENumToastType.ERROR)
                    }
                }
            }
        } catch (error) {
            setShowDialog(true)
            setMessageDialog(error instanceof Error ? error.message : String(error));
            handleBackOrder();
        }
    }

    


    const GetDomesticOrderByCode = async (order:string) => {
        try {
            const result: MReponseModel = await  APIGetDomesticOrderByCode.fetchData(order);
            console.log(result)
            if(result){
                if(result.ObjectReturn && result.StatusCode == 0){
                    setOrder(result.ObjectReturn)
                    if(APIGetListOrderInvoice.loading == false){
                        showToast("Lấy thông tin phiếu xuất kho thành công",ENumToastType.SUCCESS)
                        setHasOrderNo(true)
                        GetListOrderInvoice(result.ObjectReturn)
                        handleSound('success')

                    }
                }
                else{
                    if(Validator.hasValue(result.ErrorString)){
                        setShowDialog(true)
                        setMessageDialog(result.ErrorString);
                        setSelectCode(true)
                        setRequestFocusCode(true)
                    }else{
                        showToast("Đã xảy ra lỗi khi Lấy phiếu xuất kho. Không tìm thấy phiếu xuất kho",ENumToastType.ERROR);
                        setSelectCode(true)
                        setRequestFocusCode(true)
                        handleSound('error')
                    }
                 
                }
            }
        } catch (error) {
            setShowDialog(true)
            setMessageDialog(error instanceof Error ? error.message : String(error));
            handleBackOrder();
        }
    }
    
    //#endregion

    const handleValueInput = (value) => {
        setSelectCode(false)
        setRequestFocusCode(false)
        if(value){
            GetDomesticOrderByCode(value)
        }
    }
    const handleBack = () => {
        props.navigation.goBack();
    }
    const handleBackOrder = () => {
        
        setHasOrderNo(false)
        zustandMMKVStorage.removeItem('orderInvoice')
    }
    const handleEditProduct = (value:MDeliveryOrder) => {
        if(value.StatusID == 6){
            props.navigation.navigate(ENUM_SCREEN_NAME.RECEIVING_DETAIL_SCREEN,{...value,SupplierName:order.SupplierName})
        }else{
            props.navigation.navigate(ENUM_SCREEN_NAME.DOMESTIC_RECEIVING_DETAIL_SCREEN,{...value,SupplierName:order.SupplierName})
        }
    }
    
    

    return(
        order && hasOrderNo ? (
            
            <View style={styles.container2}>
                <CLoading loading={APIGetListOrderInvoice.loading}></CLoading>
                <CDialog visible={showDialog} onClose={() => setShowDialog(false)} title={'Lỗi'} message={messageDialog} />
                <View style={styles.info}>
                    <View style={styles.label}>
                        <Text style={styles.labelWidth}>Phiếu xuất kho</Text>
                        <Text style={{color:palette.DarkGreen, fontWeight:'bold'}}>:  {order.OrderNo}</Text>
                    </View>
                    <View style={styles.label}>
                        <Text  style={styles.labelWidth}>Nhà cung cấp</Text>
                        <Text style={{color:palette.Black, fontWeight:'bold', width:WIDTH - 120}}>:  {order.SupplierName}</Text>
                    </View>
                    <View style={styles.label}>
                        <Text  style={styles.labelWidth}>Đăng ký giao</Text>
                        <Text  style={{color:palette.Black}}>:  {Validator.formatDate(order.DeliveryDate,'date')} {order.DeliveryPeriod}</Text>
                    </View>
                    <View style={styles.label}>
                        <Text  style={styles.labelWidth}>Hóa đơn giao</Text>
                        <Text style={{color:palette.Black}}>:  {listOrderInvoice?.length > 0 ? listOrderInvoice.length: 0}  | </Text>
                        <Text style={{color:palette.Orange_500}}>Đã nhận :  {listOrderInvoice.filter(s => s.StatusID !== null && s.StatusID === 6).length}
                        </Text>
                    </View>
                </View>
                <View style={{marginTop:15}}>
                    <CCustomSwipeList
                    height={380}
                        data={listOrderInvoice}
                        hasSearch={false}
                        hasTitleHeader={false}
                        canEditItem={(item) => {
                            return item.StatusID == 2 || item.StatusID == 3 || item.StatusID == 6;
                        }}
                        customTitleGrid={
                        <View style={{flexDirection:'row',justifyContent:'space-between',borderBottomWidth:1, borderStyle:'solid'}}>
                            <Text style={{color:palette.Gray_700,fontWeight:'bold'}}>Hóa đơn</Text>
                            <Text style={{color:palette.Gray_700,fontWeight:'bold',marginLeft:40}}>Số lượng</Text>
                            <Text style={{color:palette.Gray_700,fontWeight:'bold'}}>Tình trạng</Text>
                        </View>}
                        showDeleteBtn={false}
                        callBackUpdate={(value) => handleEditProduct(value)}
                        customRenderItem={({item}) => (
                            <View style={{flexDirection:'row',
                            backgroundColor:'white', alignItems:'center',justifyContent:'space-between',
                            borderBottomWidth:1,borderStyle:'dotted', paddingTop:5,paddingBottom:5
                            }}>
                                <View style={{width:WIDTH - 200}}>
                                    <View>
                                        <Text style={{color: palette.Light_Blue,fontWeight:'bold'}}>
                                            {item.InvoiceNo}
                                        </Text>
                                        <Text style={{color: palette.Black}}>{Validator.formatDate(item.InvoiceDate,'date')}  |  {Math.floor(item.AmountAfterVAT).toLocaleString('en-US')}</Text>
                                    </View>
                                </View> 

                                <View style={{flexDirection:'column'}}>
                                    <View style={{flexDirection:'row',justifyContent:'space-between',gap:15}}>
                                        <Text style={{color: palette.Black}}>SKU</Text>
                                        <Text style={{color: palette.Black}}>{item.ListProduct.filter(product => 
                                        product.ReceivedQuantity !== null && product.ReceivedQuantity > 0
                                    ).length}/{item.SKU}</Text>
                                    </View>
                                    <View style={{flexDirection:'row',justifyContent:'space-between'}}>
                                        <Text style={{color: palette.Black}}>SL</Text>
                                        <Text style={{color: palette.Black}}>{item.TotalReceivedQuantity ?item.TotalReceivedQuantity : 0 }/{item.Quantity}</Text>
                                    </View>
                                </View>
                                <View style={{width:WIDTH - 230,flexDirection:'column',justifyContent:'center',alignItems:'flex-end',}}>
                                    <Text  style={{color: getStatusColor.getStatusDomesticOrderColor(item.StatusID)}}>{item.StatusName}</Text>
                               </View>
                           </View>
                        )}
                    />
                </View>
                <View style={styles.footer}>
                    <FormContainerAnimated show={true}>
                        <View style={styles.btnArea}>
                            <TouchableOpacity style={[styles.btnAction]} onPress={handleBackOrder}>
                                <Text style={[styles.textBtn]}>QUAY LẠI</Text>
                            </TouchableOpacity>
                        </View>
                    </FormContainerAnimated>
                </View>
            </View>
         ) :

     <View style={styles.container}>
     <CLoading loading={APIGetDomesticOrderByCode.loading}></CLoading>
     <CDialog visible={showDialog} onClose={() => setShowDialog(false)} title={'Lỗi'} message={messageDialog} />
            <View style={styles.input}>
                <CCustomInput
                    label='' placeholder='Nhập hoặc quét mã phiếu xuất kho'
                    isFocus={true} selectTextOnFocus={true}
                    showScanButton={true}
                    focusable={selectCode}  requestFocus={requestFocusCode}
                    value={order && order.OrderNo ? order.OrderNo : ''}
                    height={70}
                    onBlurValue={handleValueInput}
                    // showSoftInputOnFocus={false}
                />
            </View>
      </View>
    )

});

const styles = StyleSheet.create({
    container:{
        flex:1,
        padding:10,
        flexDirection:'column',
        justifyContent:'center'
    },
    input:{

    },

    container2:{
        flex:1,
        padding:10
    },
    info:{
        borderBottomWidth: 1,
        borderStyle:'dotted',
        paddingBottom:10
    },
    label:{
        flexDirection:'row',
        fontSize:14,
        paddingBottom:5
    },
    labelWidth:{
        width: WIDTH - 220,
        color:palette.Black,
    },
    footer:{
        position:'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor:'white',
        padding: 10,
      },
      btnArea: {
        flexDirection: 'row',
        justifyContent:'space-between',
        width:'100%'
      },
      btnAction: {
          backgroundColor: palette.DarkGreen,
          padding: 15,
          borderRadius: 5,
          alignItems: 'center',
          justifyContent: 'center',
      },
      textBtn: {
        color: 'white',
        fontWeight: 'bold',
        textAlign: 'center',
      },

    
})

export default SrcDomesticReceiving