import { MScreenModel } from "@/shared/models/M-Screen.model.ts";
import { LoginScreen,ConfigScreen } from "@/screens/Login";
import { DashboardScreen } from "@/screens/Dashborad";
import { EndShift,OpenShift } from "@/screens/Shift";
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum.ts";
import { ReceiveTranferDetailScreen, ReceiveTranferListScreen } from "@/screens/ReceiveTransfer";
import { ProductLookupScreen } from "@/screens/ProductLookup";
import { DeliveryShippingDetailScreen, DeliveryShippingListScreen } from "@/screens/DeliveryShipping";
import { PackageCompletionScreen } from "@/screens/PackageCompletion";
import { InventoryCheckDetailScreen, InventoryCheckListScreen } from "@/screens/InventoryCheck";
import { ProductTagPrinterDetailScreen, ProductTagPrinterListScreen } from "@/screens/ProductTagPrinter";
import { ProductListCreatorDetail, ProductListCreatorList } from "@/screens/ProductListCreator";
import { MarketPlaceReturnDetailScreen } from "@/screens/MarketPlaceReturn";

export const ScreenList: MScreenModel[] = [
    //#region ĐĂNG NHẬP
    {
        name: ENUM_SCREEN_NAME.LOGIN_SCREEN,
        component: LoginScreen,
        children: [],
        isDrawerShow: false,
        nameDescription:'Đăng nhập',
    },
    {
        name: ENUM_SCREEN_NAME.CONFIG_SCREEN,
        component: ConfigScreen,
        children: [],
        isDrawerShow: false,
        nameDescription:'Cấu hình đăng nhập'
    },
    //#endregion

    //#region DASHBOARD
    {
        name: ENUM_SCREEN_NAME.DASHBOARD_SCREEN,
        component: DashboardScreen,
        children: [],
        nameDescription:'Dashboard',
    },
    //#endregion

    //#region NHẬN HÀNG ĐIỀU CHUYỂN
    {
        name: ENUM_SCREEN_NAME.RECIEVE_TRANFER_LIST_SCREEN,
        component: ReceiveTranferListScreen,
        children: [],
        nameDescription:'Nhận hàng điều chuyển',
        subTitle:'Chọn nơi nhận hàng'
    },
    {
        name: ENUM_SCREEN_NAME.RECEIVERTRANFER_DETAIL_SCREEN,
        component: ReceiveTranferDetailScreen,
        children: [],
        nameDescription:'Nhận hàng điều chuyển',
        subTitle:ReceiveTranferDetailScreen.prototype
    },
    //#endregion
    {
        name: ENUM_SCREEN_NAME.PACKAGE_COMPLETION_SCREEN,
        component: PackageCompletionScreen,
        children: [],
        nameDescription:'Hoàn tất Đóng gói',
    },

    //#region GIAO HÀNG NHÀ VẬN CHUYỂN
    {
        name: ENUM_SCREEN_NAME.DELIVERY_SHIPPING_LIST_SREEN,
        component: DeliveryShippingListScreen,
        children: [],
        nameDescription:'Giao hàng Vận chuyển',
        subTitle:'Chọn đơn vị vận chuyển'
    },
    {
        name: ENUM_SCREEN_NAME.DELIVERY_SHIPPING_DETAIL_SREEN,
        component: DeliveryShippingDetailScreen,
        children: [],
        nameDescription:'Giao hàng Vận chuyển',
        subTitle:'Danh sách Đơn hàng'
    },
    //#endregion

    //#region TRA CỨU HÀNG HÓA
    {
        name: ENUM_SCREEN_NAME.PRODUCT_LOOKUP_SCREEN,
        component: ProductLookupScreen,
        children: [],
        nameDescription:'Tra cứu hàng hóa',
    },
    //#endregion

    //#region KIỂM KÊ HÀNG HÓA
    {
        name: ENUM_SCREEN_NAME.INVENTORY_CHECK_DETAIL_SCREEN,
        component: InventoryCheckDetailScreen,
        children: [],
        nameDescription:'Kiểm kê hàng hóa',
    },
    {
        name: ENUM_SCREEN_NAME.INVENTORY_CHECK_LIST_SCREEN,
        component: InventoryCheckListScreen,
        children: [],
        nameDescription:'Kiểm kê hàng hóa',
        subTitle:"Danh sách sản phẩm đã quét"
    },
    //#endregion

     //#region IN TEM SẢN PHẨM
     {
        name: ENUM_SCREEN_NAME.PRODUCT_TAG_PRINTER_DETAIL_SCREEN,
        component: ProductTagPrinterDetailScreen,
        children: [],
        nameDescription:'In tem sản phẩm',
    },
    {
        name: ENUM_SCREEN_NAME.PRODUCT_TAG_PRINTER_LIST_SCREEN,
        component: ProductTagPrinterListScreen,
        children: [],
        nameDescription:'In tem sản phẩm',
        subTitle:"Danh sách sản phẩm đã quét"
    },
    //#endregion

      //#region LẬP DANH SÁCH SẢN PHẨM
      {
        name: ENUM_SCREEN_NAME.PRODUCT_LIST_CREATOR_DETAIL_SCREEN,
        component: ProductListCreatorDetail,
        children: [],
        nameDescription:'Lập danh sách sản phẩm',
    },
    {
        name: ENUM_SCREEN_NAME.PRODUCT_LIST_CREATOR_LIST_SCREEN,
        component: ProductListCreatorList,
        children: [],
        nameDescription:'Lập danh sách sản phẩm',
        subTitle:"Danh sách sản phẩm đã quét"
    },
   

    //#region Shift

    //Mở ca
    {
        name: ENUM_SCREEN_NAME.OPEN_SHIFT_SCREEN,
        component: OpenShift,
        children: [],
        nameDescription:'Bán hàng trên EDA',
        subTitle:'Mở Ca Bán Hàng'
    },
    //Đóng ca
    {
        name: ENUM_SCREEN_NAME.END_SHIFT_SCREEN,
        component: EndShift,
        children: [],
        nameDescription:'Đóng ca bán hàng',
    },
   //#endregion

   //#region BÁN HÀNG TRÊN EDA
   
   
    //#endregion

    //#region TRẢ HÀNG POS
   {
    name: ENUM_SCREEN_NAME.MARKETPLACE_RETURNS,
    component: MarketPlaceReturnDetailScreen,
    children: [],
    nameDescription:'Trả hàng POS',
    subTitle:'Hóa đơn mua hàng'
    },
    //#endregion
    


]
