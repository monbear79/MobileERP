import { MScreenModel } from "@/shared/models/M-Screen.model.ts";
import { LoginScreen } from "@/screens";
import { ConfigScreen } from "@/screens/p-login";
import { DashboardScreen, EndShiftScreen, HomeScreen } from "@/screens";
import { ProductDetailScreen } from "@/screens/Product";
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum.ts";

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
            name: ENUM_SCREEN_NAME.DASHBORAD_SCREEN,
            component: DashboardScreen,
            children: [],
            icon:'https://upload.wikimedia.org/wikipedia/vi/thumb/a/a1/Man_Utd_FC_.svg/2021px-Man_Utd_FC_.svg.png',
            nameDescription:'Nhận hàng điều chuyển',
        },
        {
            name: ENUM_SCREEN_NAME.DASHBORAD_SCREEN,
            component: DashboardScreen,
            children: [],
            icon:'https://upload.wikimedia.org/wikipedia/vi/thumb/a/a1/Man_Utd_FC_.svg/2021px-Man_Utd_FC_.svg.png',
            nameDescription:'Hoàn tất đóng gói (online)',
        },
        {
            name: ENUM_SCREEN_NAME.DASHBORAD_SCREEN,
            component: DashboardScreen,
            children: [],
            icon:'https://upload.wikimedia.org/wikipedia/vi/thumb/a/a1/Man_Utd_FC_.svg/2021px-Man_Utd_FC_.svg.png',
            nameDescription:'Giao hàng nhà v/chuyển (online)',
        },
        {
            name: ENUM_SCREEN_NAME.DASHBORAD_SCREEN,
            component: DashboardScreen,
            children: [],
            icon:'https://upload.wikimedia.org/wikipedia/vi/thumb/a/a1/Man_Utd_FC_.svg/2021px-Man_Utd_FC_.svg.png',
            nameDescription:'Tra cứu hàng hóa',
        },
        {
            name: ENUM_SCREEN_NAME.DASHBORAD_SCREEN,
            component: DashboardScreen,
            children: [],
            icon:'https://upload.wikimedia.org/wikipedia/vi/thumb/a/a1/Man_Utd_FC_.svg/2021px-Man_Utd_FC_.svg.png',
            nameDescription:'Kiểm kê hàng hóa',
        },
        {
            name: ENUM_SCREEN_NAME.DASHBORAD_SCREEN,
            component: DashboardScreen,
            children: [],
            icon:'https://upload.wikimedia.org/wikipedia/vi/thumb/a/a1/Man_Utd_FC_.svg/2021px-Man_Utd_FC_.svg.png',
            nameDescription:'In tem sản phẩm',
        },
        {
            name: ENUM_SCREEN_NAME.END_SHIFT_SCREEN,
            component: DashboardScreen,
            children: [],
            icon:'https://upload.wikimedia.org/wikipedia/vi/thumb/a/a1/Man_Utd_FC_.svg/2021px-Man_Utd_FC_.svg.png',
            nameDescription:'Lập danh sách hàng hóa',
        },],
        nameDescription:'Dashboard',},
    {
        name: ENUM_SCREEN_NAME.END_SHIFT_SCREEN,
        component: EndShiftScreen,
        children: [],
        nameDescription:'Đóng ca bán hàng',
        subTitle:'Danh sách đơn hàng'
    },

    // {
    //     name: ENUM_SCREEN_NAME.PRODUCT_DETAIL_SCREEN,
    //     component: ProductDetailScreen,
    //     children: [],
    // }
    // {
    //     name: ENUM_SCREEN_NAME.PRODUCT_DETAIL_SCREEN,
    //     component: ProductDetailScreen,
    //     children: [],
    //     isDrawerShow: false
    // },

   

    


]
