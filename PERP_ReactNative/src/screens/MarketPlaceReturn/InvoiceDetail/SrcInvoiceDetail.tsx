import CLoading from "@/shared/components/C-Loading/C-Loading"
import { View } from "react-native"
import * as React from 'react'
import CCustomSwipeList from "@/shared/components/C-CustomSwipeList/CCustomSwipeList"


const SrcInvoiceDetail: React.FC = ((props:any) => {


    return (
        <View>
          <CLoading loading={false}/>
          {/* <CCustomSwipeList
           callBackUpdate={(value) =>handleEdit(value)}
            callBackDelete={(value) => hanldeChoseItemDelete(value)}
             data={listProduct} callBackReloadData={() => APIGetPrintGetList.fetchData()}
             isShowTem={true}/> */}
        </View>
    )
}) 



export default SrcInvoiceDetail