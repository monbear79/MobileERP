import { MScreenModel } from "@/shared/models/M-Screen.model.ts";
import { LoginScreen } from "@/screens";
import { ConfigScreen } from "@/screens/p-login";
import { DashboardScreen, EndShiftScreen, HomeScreen } from "@/screens";
import { ProductDetailScreen } from "@/screens/Product";
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum.ts";
import { RecieveTranferDetailScreen, RecieveTranferListScreen } from "@/screens/ReceiveTransfer";
import { ProductLookupScreen } from "@/screens/ProductLookup";
import { DeliveryShippingDetailScreen, DeliveryShippingListScreen } from "@/screens/DeliveryShipping";

export const ScreenList: MScreenModel[] = [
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
    {
        name: ENUM_SCREEN_NAME.DASHBORAD_SCREEN,
        component: DashboardScreen,
        children: [
        {
            name: ENUM_SCREEN_NAME.RECIEVE_TRANFER_LIST_SCREEN,
            component: RecieveTranferListScreen,
            children: [],
            icon:'https://upload.wikimedia.org/wikipedia/vi/thumb/a/a1/Man_Utd_FC_.svg/2021px-Man_Utd_FC_.svg.png',
            nameDescription:'Nhận hàng điều chuyển',
            subTitle:'asdasd'
        },
        {
            name: 'asd',
            component: DashboardScreen,
            children: [],
            icon:'https://upload.wikimedia.org/wikipedia/vi/thumb/a/a1/Man_Utd_FC_.svg/2021px-Man_Utd_FC_.svg.png',
            nameDescription:'Hoàn tất đóng gói (online)',
        },
        {
            name: ENUM_SCREEN_NAME.DELIVERY_SHIPPING_LIST_SREEN,
            component: DeliveryShippingListScreen,
            children: [],
            icon:'https://upload.wikimedia.org/wikipedia/vi/thumb/a/a1/Man_Utd_FC_.svg/2021px-Man_Utd_FC_.svg.png',
            nameDescription:'Giao hàng nhà v/chuyển (online)',
        },
        {
            name: ENUM_SCREEN_NAME.PRODUCT_LOOKUP_SCREEN,
            component: ProductLookupScreen,
            children: [],
            icon:'https://upload.wikimedia.org/wikipedia/vi/thumb/a/a1/Man_Utd_FC_.svg/2021px-Man_Utd_FC_.svg.png',
            nameDescription:'Tra cứu hàng hóa',
        },
        {
            name: 'asd3',
            component: DashboardScreen,
            children: [],
            icon:'https://upload.wikimedia.org/wikipedia/vi/thumb/a/a1/Man_Utd_FC_.svg/2021px-Man_Utd_FC_.svg.png',
            nameDescription:'Kiểm kê hàng hóa',
        },
        {
            name: 'asd4',
            component: DashboardScreen,
            children: [],
            icon:'https://upload.wikimedia.org/wikipedia/vi/thumb/a/a1/Man_Utd_FC_.svg/2021px-Man_Utd_FC_.svg.png',
            nameDescription:'In tem sản phẩm',
        },
        {
            name: 'asd5',
            component: DashboardScreen,
            children: [],
            icon:'https://upload.wikimedia.org/wikipedia/vi/thumb/a/a1/Man_Utd_FC_.svg/2021px-Man_Utd_FC_.svg.png',
            nameDescription:'Lập danh sách hàng hóa',
        },
        {
            name: ENUM_SCREEN_NAME.RECEIVERTRANFER_DETAIL_SCREEN,
            component: RecieveTranferDetailScreen,
            children: [
                
            ],
            icon:'https://upload.wikimedia.org/wikipedia/vi/thumb/a/a1/Man_Utd_FC_.svg/2021px-Man_Utd_FC_.svg.png',
            nameDescription:'Nhận hàng điều chuyển',
            subTitle:'asdasd'
        },
        {
            name: ENUM_SCREEN_NAME.DELIVERY_SHIPPING_DETAIL_SREEN,
            component: DeliveryShippingDetailScreen,
            children: [
                
            ],
            icon:'https://upload.wikimedia.org/wikipedia/vi/thumb/a/a1/Man_Utd_FC_.svg/2021px-Man_Utd_FC_.svg.png',
            nameDescription:'Giao hàng nhà v/chuyển (online)',
            subTitle:'asdasd'
        },
    ],
        nameDescription:'Dashboard',
    },
    {
        name: ENUM_SCREEN_NAME.END_SHIFT_SCREEN,
        component: EndShiftScreen,
        children: [],
        nameDescription:'Đóng ca bán hàng',
        subTitle:'Danh sách đơn hàng'
    },
   

    


]
