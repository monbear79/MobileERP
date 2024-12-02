import * as React from 'react';
import { zustandMMKVStorage } from '@/shared/utils/storage';
import { ENUM_FUNCTION_NAME } from '@/shared/enum/function-name.enum';
import { Image, Text, TouchableOpacity, View } from 'react-native';
import { StyleSheet } from 'react-native';
import { WIDTH } from '@/shared/utils/responsive';
import { palette } from '@/theme/themes';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { faList } from '@fortawesome/free-solid-svg-icons';
import CCustomInput from '@/shared/components/C-CustomInput/CCustomInput';
import FormContainerAnimated from '@/shared/components/C-FormContainerAnimated/FormContainerAnimated';
import { ENUM_SCREEN_NAME } from '@/shared/enum/screen-name.enum';


const SrcReceivingDetail: React.FC = ((props: any) => {
    return(
      <View style={styles.container}>
        {/* body1 */}
          <View style={{flexDirection:'column', gap: 5,borderBottomWidth: 1, borderStyle:'dotted'}}>
            <View style={styles.label}>
                <Text  style={styles.labelWidth}>Nhà cung cấp</Text>
                <Text style={{color:palette.Black, fontWeight:'bold'}}>:  NCCVN - Lê Mây</Text>
            </View>
            <View style={styles.label}>
                <Text  style={styles.labelWidth}>Đăng ký giao</Text>
                <Text  style={{color:palette.Black}}>:  <Text style={{color:palette.DarkGreen,fontWeight:'bold'}}>1231241232</Text> | 12/6/2022</Text>
            </View>
            <View style={{flexDirection:'row',justifyContent:'space-between'}}>
                <Text  style={{fontWeight:'bold',color:palette.Black}}>Thông tin nhận hàng</Text>
                <TouchableOpacity style={styles.buttonKH} onPress={() => props.navigation.navigate(ENUM_SCREEN_NAME.RECEIVING_DETAIL_SCREEN)}>
                    <FontAwesomeIcon size={18} color={palette.Light_Blue} icon={faList} />
                    <Text style={[styles.label,{color:palette.Light_Blue, fontWeight:'500',marginTop:3}]}>Xem chi tiết</Text>
                </TouchableOpacity>
            </View>
            <View style={{flexDirection:'row',justifyContent:'space-between',paddingLeft:20,paddingRight:20,alignItems:'center', gap:10, paddingBottom:10}}>
                <View style={styles.infoItem}>
                    <View style={styles.infoDetail}>
                      <Text style={styles.labelInfo}>SKU</Text>
                      <Text style={{color:palette.DarkGreen,fontWeight:'bold'}}>:  10/10</Text>
                    </View>
                    <View style={styles.infoDetail}>
                      <Text style={styles.labelInfo}>Số lượng</Text>
                      <Text style={{color:palette.DarkGreen,fontWeight:'bold'}}>:  <Text style={{color:palette.Red_600}}>490</Text> / 500</Text>
                    </View>
                    <View style={styles.infoDetail}>
                      <Text style={styles.labelInfo}>Giá trị hóa đơn</Text>
                      <Text style={{color:palette.Black,fontWeight:'bold'}}>:  50,000,000</Text>
                    </View>
                </View>
                <View style={{width:WIDTH-230, backgroundColor:'yellow',padding:5}}>
                  <Text style={{color:palette.Black,fontWeight:'bold',fontStyle:'italic'}}>hàng quà tặng kèm theo sản phẩm là gấu bông, xe, hộp sữa</Text>
                </View>
                
            </View>
          </View>
      {/* body2 */}
            <View style={{marginTop:10}}>
                <CCustomInput label='Quét sản phẩm nhận hàng' showScanButton={true}/>
                <View style={styles.productItem2}>
                  <Image
                      resizeMode="cover"
                      source={require('../../../assets/images/no-product.png')}
                      style={styles.imageProduct}
                  />
                  <View >
                    <Text style={{color:palette.Black}}>4947316154347 | 347 TPBVSK: Viên uống hỗ trợ bệnh tiểu đường Glucowel Bewel 45 viên</Text>
                  </View>
                </View>
                <View>
                  <View style={{flexDirection:'row',justifyContent:'space-between',paddingLeft:30,paddingRight:30}}>
                      <View style={{alignItems:'center',marginLeft:30}}>
                        <Text style={{color:palette.Black}}>Số lượng phải nhận</Text>
                        <Text style={{fontSize:25,color:palette.Red_600,fontWeight:'bold'}}>30</Text>
                      </View>
                      <View style={{alignItems:'flex-end'}}>
                        <Text style={{color:palette.Black}}>Đơn giá</Text>
                        <Text style={{fontSize:25,color:palette.Black,fontWeight:'bold'}}>1,234,000</Text>
                      </View>
                  </View>
                  <View style={{flexDirection:'row',justifyContent:'space-between',paddingLeft:30,paddingRight:30,alignItems:'baseline'}}>
                      <Text style={{color:palette.Black,alignItems:'center',marginLeft:30}}>Yêu cầu date tối thiếu</Text>
                      <Text style={{fontSize:25,color:palette.Red_600,fontWeight:'bold'}}>12/12/2023</Text>
                  </View>
                 <View style={{backgroundColor:'yellow',padding:5,marginTop:5}}>
                  <Text style={{color:palette.Black,fontWeight:'bold',fontStyle:'italic'}}>hàng quà tặng kèm theo sản phẩm là gấu bông, xe, hộp sữa</Text>
                 </View>
                </View>
               
            </View>

            <View style={styles.footer}>
    <FormContainerAnimated show={true}>
            <View style={styles.btnArea}>
                <TouchableOpacity style={[styles.btnAction,{width:'29%'}]} >
                    <Text style={[styles.textBtn]}>QUAY LẠI</Text>
                </TouchableOpacity>

            <TouchableOpacity style={[styles.btnAction,{width:'34%',backgroundColor:palette.Orange_500}]}>
              <Text style={styles.textBtn}>TRẢ HÓA ĐƠN</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.btnAction,{width:'34%'}]} >
                <Text style={styles.textBtn}>F5</Text>
                <Text style={styles.textBtn}>NHẬN SẢN PHẨM</Text>
            </TouchableOpacity>
            </View>
    </FormContainerAnimated>
        </View>
      </View>
    )

});
const styles = StyleSheet.create({
  container:{
    flex: 1,
    padding:10
  },
  label:{
    flexDirection:'row',
    fontSize:14,
    paddingBottom:5
  },
  labelWidth:{
      width: WIDTH - 300,
      color:palette.Black,
      fontWeight:'bold'
  },
  buttonKH:{
    flexDirection: 'row',
    alignItems: 'center',
    gap:10,
    justifyContent:'center'
  },
  infoItem:{},
  infoDetail:{
    flexDirection:'row'
    
  },
  labelInfo:{
    width: WIDTH - 310,
    color:palette.Black,
  },
  productItem2:{
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
    gap:10,
    paddingTop:10,
    paddingBottom:5,
    paddingRight: WIDTH - 350
  },
  imageProduct:{
      // flex: 1,
    width:50,
    height:50
      // width: 400,
      // objectFit: 'contain'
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
      padding: 7,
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
export default SrcReceivingDetail