import { MScreenModel } from "@/shared/models/M-Screen.model.ts";
import { LoginScreen } from "@/screens";
import { ConfigScreen } from "@/screens/p-login";
import { DashboardScreen, EndShiftScreen, HomeScreen } from "@/screens";
import { ProductDetailScreen } from "@/screens/Product";
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum.ts";
import { RecieveTranferDetailScreen, RecieveTranferListScreen } from "@/screens/ReceiveTransfer";
import { ProductLookupScreen } from "@/screens/ProductLookup";
import { DeliveryShippingDetailScreen, DeliveryShippingListScreen } from "@/screens/DeliveryShipping";
import { PackageCompletionScreen } from "@/screens/PackageCompletion";
import { InventoryCheckDetailScreen, InventoryCheckListScreen } from "@/screens/InventoryCheck";
import { ProductTagPrinterDetailScreen, ProductTagPrinterListScreen } from "@/screens/ProductTagPrinter";
import { ProductListCreatorDetail, ProductListCreatorList } from "@/screens/ProductListCreator";

export const ScreenList: MScreenModel[] = [
    //#region LOGIN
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

    //#region RECEIVE
    {
        name: ENUM_SCREEN_NAME.RECIEVE_TRANFER_LIST_SCREEN,
        component: RecieveTranferListScreen,
        children: [],
        icon:'https://upload.wikimedia.org/wikipedia/vi/thumb/a/a1/Man_Utd_FC_.svg/2021px-Man_Utd_FC_.svg.png',
        nameDescription:'Nhận hàng điều chuyển',
        subTitle:'asdasd'
    },
    {
        name: ENUM_SCREEN_NAME.RECEIVERTRANFER_DETAIL_SCREEN,
        component: RecieveTranferDetailScreen,
        children: [],
        icon:'https://upload.wikimedia.org/wikipedia/vi/thumb/a/a1/Man_Utd_FC_.svg/2021px-Man_Utd_FC_.svg.png',
        nameDescription:'Nhận hàng điều chuyển',
        subTitle:'asdasd'
    },
    //#endregion
    {
        name: ENUM_SCREEN_NAME.PACKAGE_COMPLETION_SCREEN,
        component: PackageCompletionScreen,
        children: [],
        icon:'https://upload.wikimedia.org/wikipedia/vi/thumb/a/a1/Man_Utd_FC_.svg/2021px-Man_Utd_FC_.svg.png',
        nameDescription:'Hoàn tất đóng gói (online)',
    },

    //#region DELIVERY
    {
        name: ENUM_SCREEN_NAME.DELIVERY_SHIPPING_LIST_SREEN,
        component: DeliveryShippingListScreen,
        children: [],
        icon:'https://upload.wikimedia.org/wikipedia/vi/thumb/a/a1/Man_Utd_FC_.svg/2021px-Man_Utd_FC_.svg.png',
        nameDescription:'Giao hàng nhà v/chuyển (online)',
    },
    {
        name: ENUM_SCREEN_NAME.DELIVERY_SHIPPING_DETAIL_SREEN,
        component: DeliveryShippingDetailScreen,
        children: [],
        icon:'https://upload.wikimedia.org/wikipedia/vi/thumb/a/a1/Man_Utd_FC_.svg/2021px-Man_Utd_FC_.svg.png',
        nameDescription:'Giao hàng nhà v/chuyển (online)',
        subTitle:'asdasd'
    },
    //#endregion

    //#region SEARCH PRODUCT
    {
        name: ENUM_SCREEN_NAME.PRODUCT_LOOKUP_SCREEN,
        component: ProductLookupScreen,
        children: [],
        icon:'https://upload.wikimedia.org/wikipedia/vi/thumb/a/a1/Man_Utd_FC_.svg/2021px-Man_Utd_FC_.svg.png',
        nameDescription:'Tra cứu hàng hóa',
    },
    //#endregion

    //#region INVENTORYCHECK
    {
        name: ENUM_SCREEN_NAME.INVENTORY_CHECK_DETAIL_SCREEN,
        component: InventoryCheckDetailScreen,
        children: [],
        icon:'https://upload.wikimedia.org/wikipedia/vi/thumb/a/a1/Man_Utd_FC_.svg/2021px-Man_Utd_FC_.svg.png',
        nameDescription:'Kiểm kê hàng hóa',
    },
    {
        name: ENUM_SCREEN_NAME.INVENTORY_CHECK_LIST_SCREEN,
        component: InventoryCheckListScreen,
        children: [],
        icon:'https://upload.wikimedia.org/wikipedia/vi/thumb/a/a1/Man_Utd_FC_.svg/2021px-Man_Utd_FC_.svg.png',
        nameDescription:'Kiểm kê hàng hóa',
    },
    //#endregion

     //#region PRODUCTTAGPRINTER
     {
        name: ENUM_SCREEN_NAME.PRODUCT_TAG_PRINTER_DETAIL_SCREEN,
        component: ProductTagPrinterDetailScreen,
        children: [],
        icon:'https://upload.wikimedia.org/wikipedia/vi/thumb/a/a1/Man_Utd_FC_.svg/2021px-Man_Utd_FC_.svg.png',
        nameDescription:'In tem sản phẩm',
    },
    {
        name: ENUM_SCREEN_NAME.PRODUCT_TAG_PRINTER_LIST_SCREEN,
        component: ProductTagPrinterListScreen,
        children: [],
        icon:'https://upload.wikimedia.org/wikipedia/vi/thumb/a/a1/Man_Utd_FC_.svg/2021px-Man_Utd_FC_.svg.png',
        nameDescription:'In tem sản phẩm',
    },
    //#endregion

      //#region PRODUCTLISTCREATOR
      {
        name: ENUM_SCREEN_NAME.PRODUCT_LIST_CREATOR_DETAIL_SCREEN,
        component: ProductListCreatorDetail,
        children: [],
        icon:'https://upload.wikimedia.org/wikipedia/vi/thumb/a/a1/Man_Utd_FC_.svg/2021px-Man_Utd_FC_.svg.png',
        nameDescription:'Lập danh sách sản phẩm',
    },
    {
        name: ENUM_SCREEN_NAME.PRODUCT_LIST_CREATOR_LIST_SCREEN,
        component: ProductListCreatorList,
        children: [],
        icon:'https://upload.wikimedia.org/wikipedia/vi/thumb/a/a1/Man_Utd_FC_.svg/2021px-Man_Utd_FC_.svg.png',
        nameDescription:'Lập danh sách sản phẩm',
    },
    //#endregion
    // {
    //     name: 'item3',
    //     component: DashboardScreen,
    //     children: [],
    //     icon:'https://upload.wikimedia.org/wikipedia/vi/thumb/a/a1/Man_Utd_FC_.svg/2021px-Man_Utd_FC_.svg.png',
    //     nameDescription:'In tem sản phẩm',
    // },
    // {
    //     name: 'item4',
    //     component: DashboardScreen,
    //     children: [],
    //     icon:'https://upload.wikimedia.org/wikipedia/vi/thumb/a/a1/Man_Utd_FC_.svg/2021px-Man_Utd_FC_.svg.png',
    //     nameDescription:'Lập danh sách hàng hóa',
    // },


    //#region END SHIFT
    {
        name: ENUM_SCREEN_NAME.END_SHIFT_SCREEN,
        component: EndShiftScreen,
        children: [],
        nameDescription:'Đóng ca bán hàng',
        subTitle:'Danh sách đơn hàng'
    },
   //#endregion

    


]
