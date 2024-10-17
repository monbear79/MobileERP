import { Button, FlatList, Text, TextInput, TouchableOpacity, useWindowDimensions, View } from "react-native"
import * as React from 'react';
import styles from "./SrcReceiveTransferDetailStyles";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faQrcode } from "@fortawesome/free-solid-svg-icons";
import { Dropdown } from "react-native-element-dropdown";
import CheckBox from "@react-native-community/checkbox";
import { palette } from "@/theme/themes";
import CCustomInput from "@/shared/components/C-CustomInput/CCustomInput";
import { ScreenList } from "@/shared/constant/screen-navigators.const";
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum";


const SrcRecieveTranferDetail: React.FC<{route:any}> = ({route}) => {
 
  //Biến hiển thị màn hình trong nhận hàng điều chuyển 0 Quét nhận hàng , 1 SP đã nhận
  const [statusActive, setStatusActive] = React.useState(0)
 
  const changeTab = (status: number) => {
    setStatusActive(status)
  }

  //gán item cho subtitle drawer của navaigator
  ScreenList.find(s => {
    if(s.name === ENUM_SCREEN_NAME.RECEIVERTRANFER_DETAIL_SCREEN){
      s.subTitle = route.params.item.text
    }
  })
  
  // const layout = useWindowDimensions();

  // const [index, setIndex] = React.useState(0);
  // const [routes] = React.useState([
  //   { key: 'first', title: 'First' },
  //   { key: 'second', title: 'Second' },
  // ]);

  const handleBack = () => {
    setStatusActive(0)
  }

  return (
    <View style={styles.container}>
      <View style={styles.tabBar}>
        <TouchableOpacity onPress={() => changeTab(0)} style={statusActive == 0 ? styles.btnTabBarActive : styles.btnTabBar}>
          <Text style={statusActive == 0 ? styles.textBtnTabBarActive : styles.textBtnTabBar}>QUÉT NHẬN HÀNG</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => changeTab(1)} style={statusActive == 1 ? styles.btnTabBarActive : styles.btnTabBar}>
          <Text style={statusActive == 1 ? styles.textBtnTabBarActive : styles.textBtnTabBar}>SP ĐÃ NHẬN</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.body}>
        {statusActive == 0 && <ScanToRecive />}
        {statusActive == 1 && <ListProductReceived />}
      </View>


      {/* Các nút Action */}
      {statusActive == 0 &&
        <View style={styles.btnArea}>
          <TouchableOpacity style={[styles.btnAction, styles.btnBack]}>
            <Text numberOfLines={1} style={styles.textBtn}>HỦY</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.btnAction, styles.btnDelete]}>
            <Text style={styles.textBtn}>SỬA SL</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.btnAction, styles.btnNext]}>
            <Text style={styles.textBtn}>LƯU</Text>
          </TouchableOpacity>
        </View>
      }

      {statusActive == 1 &&
        <View style={styles.btnArea}>
          <TouchableOpacity onPress={() => handleBack()} style={[styles.btnAction, styles.btnBackRecieved]}>
            <Text numberOfLines={1} style={styles.textBtn}>QUAY VỀ</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.btnAction, styles.btnCompleteRecieved]}>
            <Text style={styles.textBtn}>HOÀN TẤT</Text>
          </TouchableOpacity>
        </View>
      }


    </View>

  )
}

const ScanToRecive = () => {
  const [editableQuantity, setEditableQuantity] = React.useState(false)
  const [barcodeValue, setBarcodeValue] = React.useState()
  const data = [
    { label: 'Việt Hạ Chí', value: '1' },
    { label: 'Nông Lâm', value: '2' },
    { label: 'Văn Lang', value: '3' },
  ];


  const checkNameProduct = (name) => {
    if (name == '') {
      return { name: 'Tên sản phẩm', haveProduct: false }
    } else {
      return { name: name, haveProduct: true }
    }
  }

  const handleGetBarcode = (data) => {
    setBarcodeValue(data)
  }

  return (
    <View>
      {/* Barcode */}
      <View style={styles.area} >
        <CCustomInput value={handleGetBarcode} showScanButton={true} label="Barcode"/>
      </View >

      {/* Đơn hàng và số lượng hàng */}
      <View style={styles.rowSecond}>
        <View style={[styles.area, styles.areaOrder]}>
          <Text style={styles.title}>Đơn hàng</Text>
          <Dropdown
            style={styles.dropdown}
            data={data}
            search
            labelField="label"
            valueField="value"
            searchPlaceholder="Search..."
            onChange={item => {
              // setValue(item.value);
              // setIsFocus(false);
            }}
          />
        </View>

        <View style={[styles.area, styles.areaOrder]}>
          {/* <Text style={styles.title}>Số lượng</Text>
          <TextInput
            editable={editableQuantity}
            style={editableQuantity ? styles.inputQuantity : styles.inputQuantityDisable}
          /> */}
          <CCustomInput label="Số lượng nhận" editable={false}/>
        </View>
      </View>

      <View style={[styles.area, styles.countArea]}>
        <Text style={checkNameProduct('').haveProduct ? styles.nameProduct : styles.noName}>{checkNameProduct('').name}</Text>
      </View>

      <View style={[styles.area, styles.countArea]}>
        <Text style={styles.textRed}>Số lượng còn lại cần nhận</Text>
        <Text style={styles.numRed}>0</Text>
      </View>

      <View style={[styles.area, styles.countArea]}>
        <Text style={styles.textGreen}>Số lượng trên đơn hàng</Text>
        <Text style={styles.numGreen}>0</Text>
      </View>

      <View style={[styles.area, styles.countArea]}>
        <Text style={styles.textGreen}>Hạn sử dụng</Text>
        <Text style={styles.numGreen}>0</Text>
      </View>
    </View>
  )
}

const ListProductReceived = () => {
  const [data, setData] = React.useState(
    [
      { id: 1, label: 'Việt Hạ Chí', value: '1', checked: true },
      { id: 2, label: 'Nông Lâm', value: '2', checked: false },
      { id: 3, label: 'Văn Lang', value: '3', checked: false },
      { id: 4, label: 'Việt Hạ Chí', value: '1', checked: false },
      { id: 5, label: 'Nông Lâm', value: '2', checked: false },
      { id: 6, label: 'Văn Lang', value: '3', checked: false },
      { id: 7, label: 'Việt Hạ Chí', value: '1', checked: false },
      { id: 8, label: 'Nông Lâm', value: '2', checked: false },
      { id: 9, label: 'Văn Lang', value: '3', checked: false },
      { id: 10, label: 'Việt Hạ Chí', value: '1', checked: false },
      { id: 11, label: 'Nông Lâm', value: '2', checked: false },
      { id: 12, label: 'Văn Lang', value: '3', checked: false },
    ]
  )

  const handleValueChange = (id, newValue) => {
    const updatedData = data.map(item => {
      if (item.id === id) {
        return { ...item, checked: newValue };
      }
      return item;
    });
    setData(updatedData);
  };

  return (
    <View>
      <View style={[styles.area, styles.orderProgress]}>
        <Text style={styles.title}>Đơn hàng ĐANG NHẬN</Text>
        <FlatList
          style={styles.listOrder}
          data={data}
          numColumns={1}
          keyExtractor={(item, index) => index.toString()}
          showsVerticalScrollIndicator={false}
          scrollEnabled={true}
          renderItem={({ item }) =>
            <TouchableOpacity style={styles.itemList}>
              <CheckBox
                tintColors={{ true: palette.DarkGreen, false: palette.DarkGreen }}
                disabled={false}
                value={item.checked}
                onValueChange={(newValue) => handleValueChange(item.id, newValue)}
              />
              <Text style={styles.textItemOrder}>Hello</Text>
            </TouchableOpacity>
          }
        />
      </View>

      <View style={[styles.area, styles.orderRecieved]}>
        <Text style={styles.title}>Đơn hàng ĐÃ NHẬN</Text>
        <FlatList
          style={styles.listOrder}
          data={data}
          numColumns={1}
          keyExtractor={(item, index) => index.toString()}
          showsVerticalScrollIndicator={false}
          scrollEnabled={true}
          renderItem={({ item }) =>
            <TouchableOpacity style={styles.itemList}>
              <CheckBox
                tintColors={{ true: palette.DarkGreen, false: palette.DarkGreen }}
                disabled={false}
                value={item.checked}
                onValueChange={(newValue) => handleValueChange(item.id, newValue)}
              />
              <Text style={styles.textItemOrder}>Hello</Text>
            </TouchableOpacity>
          }
        />
      </View>
    </View>
  )
}

export default SrcRecieveTranferDetail
