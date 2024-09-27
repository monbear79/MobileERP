import { MScreenModel } from "@/shared/models/M-Screen.model.ts";
import { HomeScreen } from "@/screens";
import { ProductDetailScreen } from "@/screens/Product";
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum.ts";

export const ScreenList: MScreenModel[] = [
    {
        name: ENUM_SCREEN_NAME.HOME_SCREEN,
        component: HomeScreen,
        children: [],
    },

    {
        name: ENUM_SCREEN_NAME.PRODUCT_DETAIL_SCREEN,
        component: ProductDetailScreen,
        children: [],
    }
]
