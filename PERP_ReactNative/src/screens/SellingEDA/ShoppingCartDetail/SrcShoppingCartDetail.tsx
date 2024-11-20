import CDialog from "@/shared/components/C-Dialog/C-Dialog";
import CLoading from "@/shared/components/C-Loading/C-Loading";
import { useToast } from "@/shared/contexts/toast.context";
import { ENumToastType } from "@/shared/enum/toast-type.enum";
import MReponseModel from "@/shared/models/M-Reponse.model";
import useApiFunction from "@/shared/services/hooks/useApiFunction";
import Validator from "@/shared/utils/dataValidate";
import { palette } from "@/theme/themes";
import { useNavigation } from "@react-navigation/native";
import React, { useEffect, useState } from "react";
import { BackHandler, Dimensions, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native"
import MDetailCardModel from "../shared/models/M-DetailCard.model";
import { ENUM_FUNCTION_NAME } from "@/shared/enum/function-name.enum";
import { zustandMMKVStorage } from "@/shared/utils/storage";

const getWidth = () => {
    return Dimensions.get('window').width;
}

const getHeight = () => {
    return Dimensions.get('window').height;
}

const SrcShoppingCartDetail: React.FC = (props => {
    {
    const [productData, setProductData] = useState([
        {
            Barcode:'74589137487465782',
            ProductName:'Bánh gạo phô mai hạnh nhân Sanko, kết hợp 2 loại phô mai đậm vị 65.2g (15 cái)',
            SKU: 10,
            TotalQuantity:10,
            Quantity: 3,
            Price: 300000
        },
        {
            Barcode:'74589137487465782',
            ProductName:'Bánh gạo phô mai hạnh nhân Sanko, kết hợp 2 loại phô mai đậm vị 65.2g (15 cái)',
            SKU: 10,
            TotalQuantity:10,
            Quantity: 3,
            Price: 300000
        },
        {
            Barcode:'74589137487465782',
            ProductName:'Bánh gạo phô mai hạnh nhân Sanko, kết hợp 2 loại phô mai đậm vị 65.2g (15 cái)',
            SKU: 10,
            TotalQuantity:10,
            Quantity: 3,
            Price: 300000
        },
        {
            Barcode:'74589137487465782',
            ProductName:'Bánh gạo phô mai hạnh nhân Sanko, kết hợp 2 loại phô mai đậm vị 65.2g (15 cái)',
            SKU: 10,
            TotalQuantity:10,
            Quantity: 3,
            Price: 300000
        },
        {
            Barcode:'74589137487465782',
            ProductName:'Bánh gạo phô mai hạnh nhân Sanko, kết hợp 2 loại phô mai đậm vị 65.2g (15 cái)',
            SKU: 10,
            TotalQuantity:10,
            Quantity: 3,
            Price: 300000
        },
        {
            Barcode:'74589137487465782',
            ProductName:'Bánh gạo phô mai hạnh nhân Sanko, kết hợp 2 loại phô mai đậm vị 65.2g (15 cái)',
            SKU: 10,
            TotalQuantity:10,
            Quantity: 3,
            Price: 300000
        },
        {
            Barcode:'74589137487465782',
            ProductName:'Bánh gạo phô mai hạnh nhân Sanko, kết hợp 2 loại phô mai đậm vị 65.2g (15 cái)',
            SKU: 10,
            TotalQuantity:10,
            Quantity: 3,
            Price: 300000
        },
        {
            Barcode:'74589137487465782',
            ProductName:'Bánh gạo phô mai hạnh nhân Sanko, kết hợp 2 loại phô mai đậm vị 65.2g (15 cái)',
            SKU: 10,
            TotalQuantity:10,
            Quantity: 3,
            Price: 300000
        },
        {
            Barcode:'74589137487465782',
            ProductName:'Bánh gạo phô mai hạnh nhân Sanko, kết hợp 2 loại phô mai đậm vị 65.2g (15 cái)',
            SKU: 10,
            TotalQuantity:10,
            Quantity: 3,
            Price: 300000
        },
        {
            Barcode:'74589137487465782',
            ProductName:'Bánh gạo phô mai hạnh nhân Sanko, kết hợp 2 loại phô mai đậm vị 65.2g (15 cái)',
            SKU: 10,
            TotalQuantity:10,
            Quantity: 3,
            Price: 300000
        },
        {
            Barcode:'74589137487465782',
            ProductName:'Bánh gạo phô mai hạnh nhân Sanko, kết hợp 2 loại phô mai đậm vị 65.2g (15 cái)',
            SKU: 10,
            TotalQuantity:10,
            Quantity: 3,
            Price: 300000
        },
        {
            Barcode:'74589137487465782',
            ProductName:'Bánh gạo phô mai hạnh nhân Sanko, kết hợp 2 loại phô mai đậm vị 65.2g (15 cái)',
            SKU: 10,
            TotalQuantity:10,
            Quantity: 3,
            Price: 300000
        },
        {
            Barcode:'74589137487465782',
            ProductName:'Bánh gạo phô mai hạnh nhân Sanko, kết hợp 2 loại phô mai đậm vị 65.2g (15 cái)',
            SKU: 10,
            TotalQuantity:10,
            Quantity: 3,
            Price: 300000
        },
        {
            Barcode:'74589137487465782',
            ProductName:'Bánh gạo phô mai hạnh nhân Sanko, kết hợp 2 loại phô mai đậm vị 65.2g (15 cái)',
            SKU: 10,
            TotalQuantity:10,
            Quantity: 3,
            Price: 300000
        },
        {
            Barcode:'74589137487465782',
            ProductName:'Bánh gạo phô mai hạnh nhân Sanko, kết hợp 2 loại phô mai đậm vị 65.2g (15 cái)',
            SKU: 10,
            TotalQuantity:10,
            Quantity: 3,
            Price: 300000
        },
        {
            Barcode:'74589137487465782',
            ProductName:'Bánh gạo phô mai hạnh nhân Sanko, kết hợp 2 loại phô mai đậm vị 65.2g (15 cái)',
            SKU: 10,
            TotalQuantity:10,
            Quantity: 3,
            Price: 300000
        },
        {
            Barcode:'74589137487465782',
            ProductName:'Bánh gạo phô mai hạnh nhân Sanko, kết hợp 2 loại phô mai đậm vị 65.2g (15 cái)',
            SKU: 10,
            TotalQuantity:10,
            Quantity: 3,
            Price: 300000
        },
        {
            Barcode:'74589137487465782',
            ProductName:'Bánh gạo phô mai hạnh nhân Sanko, kết hợp 2 loại phô mai đậm vị 65.2g (15 cái)',
            SKU: 10,
            TotalQuantity:10,
            Quantity: 3,
            Price: 300000
        },
        {
            Barcode:'74589137487465782',
            ProductName:'Bánh gạo phô mai hạnh nhân Sanko, kết hợp 2 loại phô mai đậm vị 65.2g (15 cái)',
            SKU: 10,
            TotalQuantity:10,
            Quantity: 3,
            Price: 300000
        },
        {
            Barcode:'74589137487465782',
            ProductName:'Bánh gạo phô mai hạnh nhân Sanko, kết hợp 2 loại phô mai đậm vị 65.2g (15 cái)',
            SKU: 10,
            TotalQuantity:10,
            Quantity: 3,
            Price: 300000
        },
        {
            Barcode:'74589137487465782',
            ProductName:'Bánh gạo phô mai hạnh nhân Sanko, kết hợp 2 loại phô mai đậm vị 65.2g (15 cái)',
            SKU: 10,
            TotalQuantity:10,
            Quantity: 3,
            Price: 300000
        },
        
    ])
    const functionCache = zustandMMKVStorage.getItem(ENUM_FUNCTION_NAME.ONLINE_MARKETPLACE_FUNCTION);
    const apiFunction = useApiFunction(functionCache);
    const navigate = useNavigation();

    // api call
    const APIGetListHoldCart = apiFunction?.GetListHoldCart();
    
    //variable
    const {showToast} = useToast();

    //Dialog
    const [showDialog, setShowDialog] = React.useState(false)
    const [messageDialog, setMessageDialog] = React.useState('')


    //#region effect
    useEffect(() => {
        // GetListHoldCart();
    },[])

    //#endregion

    //#region  function
    const GetListHoldCart = async () => {
            try {
                const result: MReponseModel = await APIGetListHoldCart.fetchData()
                if(result){
                    if(result.ObjectReturn){
                        setProductData(result.ObjectReturn)
                        if(APIGetListHoldCart.loading == false){
                            showToast("Tìm thành công danh sách Giao dịch hoãn",ENumToastType.SUCCESS)
                        }
                    }
                    else{
                        if(result.StatusCode && result.StatusCode != 0 || Validator.hasValue(result.ErrorString)){
                            setShowDialog(true)
                            setMessageDialog(result.ErrorString);
                        }else{
                            showToast("Không tìm thấy thông tin")
                        }
                    }
                }
            } catch (error) {
                setShowDialog(true)
                setMessageDialog(error);
            }
    }
    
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

    const handleBack = () => {
        navigate.goBack();
    }
    
      //#endregion
    
      return (
        <View style={styles.container}>
            <CLoading loading={APIGetListHoldCart?.loading}></CLoading>
            <CDialog visible={showDialog} onClose={() => setShowDialog(false)} title={'Lỗi'} message={messageDialog} />
          {productData.length > 0 && 
          <View style={{flexDirection:'row', justifyContent:'space-between'}}>  
            <Text style={styles.title}>Tên sản phẩm
                <Text style={{color:palette.Red_500}}>  | SKU: 2000</Text>
                <Text style={{color:palette.Light_Blue}}>  | SL: 3000</Text>
           </Text>
           
           <Text style={{color:palette.DarkGreen,fontWeight:'bold'}}>SL quét</Text>
           </View>
        
          
          }
          <ScrollView style={styles.grid}>
          {productData.map((product, index) => (
            <View key={index} style={styles.gridCustomer}>

             <View style={styles.itemGrid}>
                <Text style={[styles.label,{fontWeight:'bold'}]}>{product.Barcode}</Text>
                <Text style={{color:palette.DarkGreen}}>{product.Quantity + ' x ' + product.Price.toLocaleString('en-US')}</Text>
              </View>
              <View style={styles.itemGrid}>
                <Text  style={[styles.label,{width:getWidth()* 0.7,paddingBottom:5}]}>{product.ProductName} </Text>
              </View>

            </View>
          ))}
          </ScrollView>

        <View style={styles.footer}>
            <View style={styles.btnArea}>
            <TouchableOpacity style={[styles.btnAction, styles.btnCancel]} onPress={() => handleBack()}>
                <Text style={styles.textBtn}>QUAY VỀ</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.btnAction,styles.btnReturn]}>
                <Text style={styles.textBtn}>TRẢ HÀNG</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.btnAction, styles.btnF9]} >
                <Text style={styles.textBtn}>F9</Text>
                <Text style={styles.textBtn}>THANH TOÁN</Text>
            </TouchableOpacity>
            </View>
        </View>
        </View>
      );
    }
});
  


const styles = StyleSheet.create({
    container:{
        flex: 1,
        backgroundColor:'white',
        padding:10,
    },
    title:{
        fontSize:14,
        fontWeight:'bold',
        color:'black',
        paddingBottom:5,
    },
    grid:{
       marginBottom:80,
    },
    gridCustomer:{
        borderTopWidth:1,
        borderColor:'gray',
    },
    itemGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        // paddingTop: 3,
        // paddingBottom: 3,
        color: 'black',
    },
    bold:{
        fontWeight:'bold',
    },
    label:{
        color:'black',
        fontSize:14,
    },
    footer:{
        position:'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor:'white',
        padding: 10,
        paddingTop:0
    },
    btnArea: {
        flexDirection: 'row',
        paddingTop:10,
        gap:10
    },
    btnAction: {
        backgroundColor: palette.DarkGreen,
        padding: 7,
        borderRadius: 5,
        alignItems: 'center',
        justifyContent: 'center',
    },
    btnCancel:{
        width: getWidth() * 0.25
    },
    btnReturn:{
        width: getWidth() * 0.25
    },
    btnF9:{
        width: getWidth() * 0.4
    },
    textBtn: {
        color: 'white',
        fontWeight: 'bold',
        textAlign: 'center',
    },
    
});


export default SrcShoppingCartDetail;