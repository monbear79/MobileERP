import * as React from 'react';
import { useEffect, useState } from 'react';
import { SafeAreaView, ScrollView, Text, View } from "react-native";
import PFunctionDashboardList from '../Home/shared/components/P-FunctionDashboardList';
import SrcProductLookup from '../ProductLookup/SrcProductLookup';
import SrcDeliveryShippingDetail from '../DeliveryShipping/DeliveryShippingDetail/SrcDeliveryShippingDetail';
import SrcDeliveryShippingList from '../DeliveryShipping/DeliveryShippingList/SrcDeliveryShippingList';
import SrcRecieveTranferDetail from '../ReceiveTransfer/RecieveTransferDetail/SrcRecieveTransferDetail';

const ScrDashboard: React.FC = (() => {
    return(
         <SafeAreaView>
            {/* <PFunctionDashboardList/> */}
            <SrcRecieveTranferDetail/>
        </SafeAreaView>
    )
})

export default ScrDashboard