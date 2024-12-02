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
import CCustomSwipeList from '@/shared/components/C-CustomSwipeList/CCustomSwipeList';



const SrcDomesticReceivingDetail: React.FC = ((props: any) => {
  const data = [
    {Barcode:'12312321321',ProductName:'347 TPBVSK: Viên uống hỗ trợ bệnh tiểu đường Glucowel Bewel 45 viên', Quantity: 10, Price:1232000},
    {Barcode:'12312321321',ProductName:'347 TPBVSK: Viên uống hỗ trợ bệnh tiểu đường Glucowel Bewel 45 viên', Quantity: 10, Price:1232000},
    {Barcode:'12312321321',ProductName:'347 TPBVSK: Viên uống hỗ trợ bệnh tiểu đường Glucowel Bewel 45 viên', Quantity: 10, Price:1232000},
    {Barcode:'12312321321',ProductName:'347 TPBVSK: Viên uống hỗ trợ bệnh tiểu đường Glucowel Bewel 45 viên', Quantity: 10, Price:1232000},
    {Barcode:'12312321321',ProductName:'347 TPBVSK: Viên uống hỗ trợ bệnh tiểu đường Glucowel Bewel 45 viên', Quantity: 10, Price:1232000},
    {Barcode:'12312321321',ProductName:'347 TPBVSK: Viên uống hỗ trợ bệnh tiểu đường Glucowel Bewel 45 viên', Quantity: 10, Price:1232000},
    {Barcode:'12312321321',ProductName:'347 TPBVSK: Viên uống hỗ trợ bệnh tiểu đường Glucowel Bewel 45 viên', Quantity: 10, Price:1232000},
    {Barcode:'12312321321',ProductName:'347 TPBVSK: Viên uống hỗ trợ bệnh tiểu đường Glucowel Bewel 45 viên', Quantity: 10, Price:1232000},
    {Barcode:'12312321321',ProductName:'347 TPBVSK: Viên uống hỗ trợ bệnh tiểu đường Glucowel Bewel 45 viên', Quantity: 10, Price:1232000},
    {Barcode:'12312321321',ProductName:'347 TPBVSK: Viên uống hỗ trợ bệnh tiểu đường Glucowel Bewel 45 viên', Quantity: 10, Price:1232000},
    {Barcode:'12312321321',ProductName:'347 TPBVSK: Viên uống hỗ trợ bệnh tiểu đường Glucowel Bewel 45 viên', Quantity: 10, Price:1232000},
    {Barcode:'12312321321',ProductName:'347 TPBVSK: Viên uống hỗ trợ bệnh tiểu đường Glucowel Bewel 45 viên', Quantity: 10, Price:1232000},

  ]
    return(
      <View style={styles.container}>
      {/* body1 */}
        <View style={{flexDirection:'column', gap: 5}}>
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
          </View>
          <View style={{paddingLeft:20,paddingRight:20, gap:10, paddingBottom:10}}>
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
             
              
          </View>
        </View>
        {/* Grid */}
        <View style={{paddingTop:30}}>
                    <CCustomSwipeList
                    height={320}
                        data={data}
                        hasSearch={false}
                        hasTitleHeader={false}
                        customTitleGrid={
                        <View style={{flexDirection:'row',justifyContent:'space-between',borderBottomWidth:1, borderStyle:'solid'}}>
                            <Text style={{color:palette.Gray_700,fontWeight:'bold'}}>Tên sản phẩm</Text>
                            <Text style={{color:palette.Gray_700,fontWeight:'bold',marginLeft:80}}>SL</Text>
                            <Text style={{color:palette.Gray_700,fontWeight:'bold'}}>Đơn giá</Text>
                        </View>}
                        showDeleteBtn={false}
                        showEditBtn={false}
                        customRenderItem={({item}) => (
                            <View style={{flexDirection:'row',justifyContent:'space-between',
                            backgroundColor:'white',
                            borderBottomWidth:1,borderStyle:'dotted', paddingTop:5,paddingBottom:5
                            }}>
                                <View style={{width:WIDTH - 170}}>
                                    <View>
                                        <Text style={{color: palette.Gray_700,fontWeight:'bold'}}>
                                            {item.Barcode}
                                        </Text>
                                        <Text style={{color: palette.Black,fontSize:10}}>{item.ProductName}</Text>
                                    </View>
                                </View> 

                                <View style={{flexDirection:'column',justifyContent:'center'}}>
                                  <Text style={{color: palette.Black,alignItems:'center',textAlign:'center'}}>{item.Quantity}</Text>
                                </View>
                                <View style={{width:WIDTH - 290,flexDirection:'column',justifyContent:'center',alignItems:'flex-end'}}>
                                    <Text  style={{color: palette.Black}}>{item.Price}</Text>
                               </View>
                           </View>
                        )}
                    />
                </View>
                <View style={{flexDirection:'row',justifyContent:'space-between'}}>
                    <TouchableOpacity
                     style={{padding:10,backgroundColor:palette.DarkGreen,borderRadius:3,}}>
                        <Text style={{color:palette.White}}>QUAY LẠI</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                     style={{padding:10,backgroundColor:palette.Orange_500,borderRadius:3,}}>
                        <Text style={{color:palette.White}}>TRẢ HÓA ĐƠN</Text>
                    </TouchableOpacity>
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
  infoItem:{},
  infoDetail:{
    flexDirection:'row'
    
  },
  labelInfo:{
    width: WIDTH - 310,
    color:palette.Black,
  },
});

export default SrcDomesticReceivingDetail