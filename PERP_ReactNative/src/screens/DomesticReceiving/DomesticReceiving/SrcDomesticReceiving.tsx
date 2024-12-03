import  React,{useState} from 'react';
import { zustandMMKVStorage } from '@/shared/utils/storage';

import { Dimensions, StyleSheet, Text,TouchableOpacity,View } from 'react-native';
import CCustomInput from '@/shared/components/C-CustomInput/CCustomInput';
import { palette } from '@/theme/themes';
import CCustomSwipeList from '@/shared/components/C-CustomSwipeList/CCustomSwipeList';
import { WIDTH } from '@/shared/utils/responsive';
import { ENUM_SCREEN_NAME } from '@/shared/enum/screen-name.enum';
import { ENUM_FUNCTION_NAME } from '@/shared/enum/function-name.enum';
import useApiFunction from '@/shared/services/hooks/useApiFunction';


const SrcDomesticReceiving: React.FC = ((props: any) => {

    //api service
    const functionCache = zustandMMKVStorage.getItem(ENUM_FUNCTION_NAME.DOMESTIC_RECEIVING__FUNCTION);
    const apiFunction = useApiFunction(functionCache);
    const api = apiFunction.GetDomesticOrder().fetchData
   

    const [hasCode, setHasCode] = useState(false);
    const [hasDetail, setHasDetail] = useState(false);

    const handleValueInput = (value) => {
        if(value){
            setHasCode(true)
        }
    }
    const handleBack = () => {
        setHasCode(false)
    }
    const handleEditProduct = (value) => {
        console.log(value)
        props.navigation.navigate(ENUM_SCREEN_NAME.DOMESTIC_RECEIVING_DETAIL_SCREEN)
    }
    
    const data = [
        {Code: 1,BillCode:'HD147892132',Effdate:'12/06/2022',Total:1050000, SKU:5,SL: 20, StatusName:'Đang nhận hàng'},
        {Code: 2,BillCode:'HD147892132',Effdate:'12/06/2022',Total:1050000, SKU:5,SL: 20, StatusName:'Gửi tới hachi'},
        {Code: 3,BillCode:'HD147892132',Effdate:'12/06/2022',Total:1050000, SKU:5,SL: 20, StatusName:'Gửi tới hachi'},
        {Code: 4,BillCode:'HD147892132',Effdate:'12/06/2022',Total:1050000, SKU:5,SL: 20, StatusName:'Hoàn tất nhận hàng'},
        {Code: 1,BillCode:'HD147892132',Effdate:'12/06/2022',Total:1050000, SKU:5,SL: 20, StatusName:'Đang nhận hàng'},
        {Code: 2,BillCode:'HD147892132',Effdate:'12/06/2022',Total:1050000, SKU:5,SL: 20, StatusName:'Gửi tới hachi'},
        {Code: 3,BillCode:'HD147892132',Effdate:'12/06/2022',Total:1050000, SKU:5,SL: 20, StatusName:'Gửi tới hachi'},
        {Code: 4,BillCode:'HD147892132',Effdate:'12/06/2022',Total:1050000, SKU:5,SL: 20, StatusName:'Hoàn tất nhận hàng'},
    ]

    return(
        hasCode ? (
            <View style={styles.container2}>
                <View style={styles.info}>
                    <View style={styles.label}>
                        <Text style={styles.labelWidth}>Phiếu xuất kho</Text>
                        <Text style={{color:palette.DarkGreen, fontWeight:'bold'}}>:  PO25032024</Text>
                    </View>
                    <View style={styles.label}>
                        <Text  style={styles.labelWidth}>Nhà cung cấp</Text>
                        <Text style={{color:palette.Black, fontWeight:'bold'}}>:  NCCVN - Lê Mây</Text>
                    </View>
                    <View style={styles.label}>
                        <Text  style={styles.labelWidth}>Đăng ký giao</Text>
                        <Text  style={{color:palette.Black}}>:  11/5/2022 08:30 - 11:30</Text>
                    </View>
                    <View style={styles.label}>
                        <Text  style={styles.labelWidth}>Hóa đơn giao</Text>
                        <Text style={{color:palette.Black}}>:  4  | </Text>
                        <Text style={{color:palette.Orange_500}}>Đã nhận :  1</Text>
                    </View>
                </View>
                <View style={{paddingTop:30}}>
                    <CCustomSwipeList
                    height={380}
                        data={data}
                        hasSearch={false}
                        hasTitleHeader={false}
                        customTitleGrid={
                        <View style={{flexDirection:'row',justifyContent:'space-between',borderBottomWidth:1, borderStyle:'solid'}}>
                            <Text style={{color:palette.Gray_700,fontWeight:'bold'}}>Hóa đơn</Text>
                            <Text style={{color:palette.Gray_700,fontWeight:'bold',marginLeft:40}}>Số lượng</Text>
                            <Text style={{color:palette.Gray_700,fontWeight:'bold'}}>Tình trạng</Text>
                        </View>}
                        showDeleteBtn={false}
                        callBackUpdate={(value) => handleEditProduct(value)}
                        customRenderItem={({item}) => (
                            <View style={{flexDirection:'row',justifyContent:'space-between',
                            backgroundColor:'white',
                            borderBottomWidth:1,borderStyle:'dotted', paddingTop:5,paddingBottom:5
                            }}>
                                <View style={{width:WIDTH - 260}}>
                                    <View>
                                        <Text style={{color: palette.Light_Blue,fontWeight:'bold'}}>
                                            {item.BillCode}
                                        </Text>
                                        <Text style={{color: palette.Black}}>{item.Effdate}  |  {item.Total}</Text>
                                    </View>
                                </View> 

                                <View style={{flexDirection:'column'}}>
                                    <View style={{flexDirection:'row',justifyContent:'space-between',gap:30}}>
                                        <Text style={{color: palette.Black}}>SKU</Text>
                                        <Text style={{color: palette.Black}}>{item.SKU}/5</Text>
                                    </View>
                                    <View style={{flexDirection:'row',justifyContent:'space-between'}}>
                                        <Text style={{color: palette.Black}}>SL</Text>
                                        <Text style={{color: palette.Black}}>{item.SL}/500</Text>
                                    </View>
                                </View>
                                <View style={{width:WIDTH - 290,flexDirection:'column',justifyContent:'center',alignItems:'flex-end'}}>
                                    <Text  style={{color: palette.Light_Blue}}>{item.StatusName}</Text>
                               </View>
                           </View>
                        )}
                    />
                </View>
                <View style={{flexDirection:'row',justifyContent:'space-between'}}>
                    <TouchableOpacity onPress={handleBack}
                     style={{padding:10,backgroundColor:palette.DarkGreen,borderRadius:3,}}>
                        <Text style={{color:palette.White}}>QUAY LẠI</Text>
                    </TouchableOpacity>
                </View>
            </View>
         ) :

     <View style={styles.container}>
            <View style={styles.input}>
                <CCustomInput
                    label='' placeholder='Nhập hoặc quét mã phiếu xuất kho'
                    isFocus={true} selectTextOnFocus={true}
                    showScanButton={true}
                    height={70}
                    onBlurValue={handleValueInput}
                />
            </View>
      </View>
    )

});

const styles = StyleSheet.create({
    container:{
        flex:1,
        padding:40,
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

    },
    label:{
        flexDirection:'row',
        fontSize:14,
        paddingBottom:5
    },
    labelWidth:{
        width: WIDTH - 300,
        color:palette.Black,
    }

    
})

export default SrcDomesticReceiving