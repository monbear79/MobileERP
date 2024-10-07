import { SafeAreaView, ScrollView, Text, View } from "react-native";
import CSectionTitle from "@/shared/components/C-SectionTitle/C-SectionTitle.tsx";
import { useTheme } from "@/theme";
import * as React from 'react';
import { useEffect, useState } from 'react';
import IconSeeMore from "@/assets/icons/IconSeeMore.ts";
import useApiHook from "@/shared/services/axios-service.ts";
import { productMockData } from "../../shared/constant/productMockupData.const.ts";
import { CardProductList } from "../Product";
import { API_LIST } from "@/shared/constant/api-list.const.ts";
import { API_METHOD_ENUM } from "@/shared/enum/api-method.enum.ts";
import { zustandMMKVStorage } from "@/shared/utils/storage.ts";
import PFunctionDashboardItem from "./shared/components/P-FunctionDashboardItem.tsx";
import PFunctionDashboardList from "./shared/components/P-FunctionDashboardList.tsx";



const ScrHome: React.FC = (() => {

    const { gutters, layout, backgrounds, fonts, } = useTheme()

    const [formData, setFormData] = useState(() => {
        const data = new FormData();
        data.append('client_id', 'user');
        data.append('client_secret', 'jssecret');
        data.append('grant_type', 'password');
        data.append('scope', 'userapi offline_access');
        data.append('username', '1234567891');
        data.append('password', '1234567891');
        return data;
    })
    const [loginData, setLoginData] = useState(null);

    // Test Call API
    const data = useApiHook<{ access_token: string, expires_in: number, token_type: string, refresh_token: string }>({
        url: API_LIST.Login,
        method: API_METHOD_ENUM.POST,
        formData: formData
    }).data;


    useEffect(() => {
        console.log('.....', data)
        if (data) {
            const token = data?.access_token;
            // const refreshToken = data?.refresh_token;
            zustandMMKVStorage.setItem('token', token);
            zustandMMKVStorage.setItem('refreshToken', token);
            setLoginData(token);
            console.log('in ra token', token);
            console.log('in ra data login', loginData);
        }
    }, [data]);

    // Test Call Api
    const user = useApiHook<{ fullName: string, userName: string, email: string, phoneNumber: string, memberID: string }>({
        url: API_LIST.GetUserInfo,
        method: API_METHOD_ENUM.GET
    })

    //#endregion
    return (
        // <View style={[layout.flex_1, backgrounds.white]}>
        //     {/* <Text>{user.data ? user.data.fullName : user.error}</Text> */}
        //     <ScrollView style={[gutters.paddingHorizontal_14, layout.flex_1,]}>
        //         <Text style={[fonts.family_medium, fonts.size_8]}></Text>
        //         <View style={[gutters.marginTop_14]}>
        //             <CSectionTitle title='Sản phẩm đã xem' suffixIcon={IconSeeMore} />
        //             <View style={[gutters.marginTop_14]}><CardProductList dataProduct={productMockData} /></View>
        //         </View>

        //     </ScrollView>
        // </View>
        <SafeAreaView>
            <PFunctionDashboardList/>
        </SafeAreaView>
    )

})


export default ScrHome;
