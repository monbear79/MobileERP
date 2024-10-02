import { MScreenModel } from "@/shared/models/M-Screen.model.ts";
import { LoginScreen } from "@/screens";
import { ConfigScreen } from "@/screens/p-login";
import { ProductDetailScreen } from "@/screens/Product";
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum.ts";

export const ScreenList: MScreenModel[] = [
    {
        name: ENUM_SCREEN_NAME.LOGIN_SCREEN,
        component: LoginScreen,
        children: [],
    },
    {
        name: ENUM_SCREEN_NAME.CONFIG_SCREEN,
        component: ConfigScreen,
        children: [],
    },

    // {
    //     name: ENUM_SCREEN_NAME.PRODUCT_DETAIL_SCREEN,
    //     component: ProductDetailScreen,
    //     children: [],
    // }
]
