import { MScreenModel } from "@/shared/models/M-Screen.model.ts";
import { LoginScreen, ConfigScreen } from "@/screens/Login";
import { DashboardScreen } from "@/screens/Dashborad";
import { EndShiftScreen, OpenShiftScreen } from "@/screens/Shift";
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum.ts";
import {
  ReceiveTranferDetailScreen,
  ReceiveTranferListScreen,
} from "@/screens/ReceiveTransfer";
import { ProductLookupScreen } from "@/screens/ProductLookup";
import {
  DeliveryShippingDetailScreen,
  DeliveryShippingListScreen,
} from "@/screens/DeliveryShipping";
import { PackageCompletionScreen } from "@/screens/PackageCompletion";
import {
  InventoryCheckDetailScreen,
  InventoryCheckListScreen,
} from "@/screens/InventoryCheck";
import {
  ProductTagPrinterDetailScreen,
  ProductTagPrinterListScreen,
} from "@/screens/ProductTagPrinter";
import {
  ProductListCreatorDetail,
  ProductListCreatorList,
} from "@/screens/ProductListCreator";
import {
  InvoiceDetailScreen,
  MarketPlaceReturnDetailScreen,
  ReturnInvoiceListScreen,
} from "@/screens/MarketPlaceReturn";
import {
  CartCheckoutScreen,
  DeferredTransactionListScreen,
  DeferredTransactionScreen,
  LoyalCustomerScreen,
  RefundProductScreen,
  ShoppingCartDetailScreen,
  ShoppingCartScreen,
} from "@/screens/SellingEDA";
import {
  DomesticReceivingDetailScreen,
  DomesticReceivingOrderScreen,
  DomesticReceivingScreen,
  ReceivingDetailScreen,
} from "@/screens/DomesticReceiving";
import { PickingLocation, PickingMap, PickingOrder, PickingScreen } from "@/screens/Picking";
import { SplitDetails, SplitMaster, SplitPackage } from "@/screens/SplitMaster";
import { CartRepairingScreen } from "@/screens/CartRepairing";


export const ScreenList: MScreenModel[] = [
  //#region ĐĂNG NHẬP
  {
    name: ENUM_SCREEN_NAME.LOGIN_SCREEN,
    component: LoginScreen,
    children: [],
    isDrawerShow: false,
    nameDescription: "Đăng nhập",
  },
  {
    name: ENUM_SCREEN_NAME.CONFIG_SCREEN,
    component: ConfigScreen,
    children: [],
    isDrawerShow: false,
    nameDescription: "Cấu hình đăng nhập",
  },
  //#endregion

  //#region DASHBOARD
  {
    name: ENUM_SCREEN_NAME.DASHBOARD_SCREEN,
    component: DashboardScreen,
    children: [],
    nameDescription: "Dashboard",
  },
  //#endregion

  //#region NHẬN HÀNG ĐIỀU CHUYỂN
  {
    name: ENUM_SCREEN_NAME.RECIEVE_TRANFER_LIST_SCREEN,
    component: ReceiveTranferListScreen,
    children: [],
    nameDescription: "Nhận hàng điều chuyển",
    subTitle: "Chọn nơi nhận hàng",
  },
  {
    name: ENUM_SCREEN_NAME.RECEIVERTRANFER_DETAIL_SCREEN,
    component: ReceiveTranferDetailScreen,
    children: [],
    nameDescription: "Nhận hàng điều chuyển",
    subTitle: ReceiveTranferDetailScreen.prototype,
  },
  //#endregion
  {
    name: ENUM_SCREEN_NAME.PACKAGE_COMPLETION_SCREEN,
    component: PackageCompletionScreen,
    children: [],
    nameDescription: "Hoàn tất Đóng gói",
  },

  //#region GIAO HÀNG NHÀ VẬN CHUYỂN
  {
    name: ENUM_SCREEN_NAME.DELIVERY_SHIPPING_LIST_SREEN,
    component: DeliveryShippingListScreen,
    children: [],
    nameDescription: "Giao hàng Vận chuyển",
    subTitle: "Chọn đơn vị vận chuyển",
  },
  {
    name: ENUM_SCREEN_NAME.DELIVERY_SHIPPING_DETAIL_SREEN,
    component: DeliveryShippingDetailScreen,
    children: [],
    nameDescription: "Giao hàng Vận chuyển",
    subTitle: "Danh sách Đơn hàng",
  },
  //#endregion

  //#region TRA CỨU HÀNG HÓA
  {
    name: ENUM_SCREEN_NAME.PRODUCT_LOOKUP_SCREEN,
    component: ProductLookupScreen,
    children: [],
    nameDescription: "Tra cứu hàng hóa",
  },
  //#endregion

  //#region KIỂM KÊ HÀNG HÓA
  {
    name: ENUM_SCREEN_NAME.INVENTORY_CHECK_DETAIL_SCREEN,
    component: InventoryCheckDetailScreen,
    children: [],
    nameDescription: "Kiểm kê hàng hóa",
  },
  {
    name: ENUM_SCREEN_NAME.INVENTORY_CHECK_LIST_SCREEN,
    component: InventoryCheckListScreen,
    children: [],
    nameDescription: "Kiểm kê hàng hóa",
    subTitle: "Danh sách sản phẩm đã quét",
  },
  //#endregion

  //#region IN TEM SẢN PHẨM
  {
    name: ENUM_SCREEN_NAME.PRODUCT_TAG_PRINTER_DETAIL_SCREEN,
    component: ProductTagPrinterDetailScreen,
    children: [],
    nameDescription: "In tem sản phẩm",
  },
  {
    name: ENUM_SCREEN_NAME.PRODUCT_TAG_PRINTER_LIST_SCREEN,
    component: ProductTagPrinterListScreen,
    children: [],
    nameDescription: "In tem sản phẩm",
    subTitle: "Danh sách sản phẩm đã quét",
  },
  //#endregion

  //#region LẬP DANH SÁCH SẢN PHẨM
  {
    name: ENUM_SCREEN_NAME.PRODUCT_LIST_CREATOR_DETAIL_SCREEN,
    component: ProductListCreatorDetail,
    children: [],
    nameDescription: "Lập danh sách sản phẩm",
  },
  {
    name: ENUM_SCREEN_NAME.PRODUCT_LIST_CREATOR_LIST_SCREEN,
    component: ProductListCreatorList,
    children: [],
    nameDescription: "Lập danh sách sản phẩm",
    subTitle: "Danh sách sản phẩm đã quét",
  },

  //#region Shift
  //Mở ca
  {
    name: ENUM_SCREEN_NAME.OPEN_SHIFT_SCREEN,
    component: OpenShiftScreen,
    children: [],
    nameDescription: "Bán hàng trên EDA",
    subTitle: "Mở Ca Bán Hàng",
  },
  //Đóng ca
  {
    name: ENUM_SCREEN_NAME.END_SHIFT_SCREEN,
    component: EndShiftScreen,
    children: [],
    nameDescription: "Đóng ca bán hàng",
  },
  //#endregion

  //#region BÁN HÀNG TRÊN EDA
  {
    name: ENUM_SCREEN_NAME.LOYAL_CUSTOMER_SCREEN,
    component: LoyalCustomerScreen,
    children: [],
    nameDescription: "Bán hàng trên EDA",
    subTitle: "Kiểm tra mã KHTT",
  },
  //giao dịch hoãn
  {
    name: ENUM_SCREEN_NAME.DEFERRED_TRANSACTION_LIST_SCREEN,
    component: DeferredTransactionListScreen,
    children: [],
    nameDescription: "Bán hàng trên EDA",
    subTitle: "Danh sách Giao dịch hoãn",
  },
  //giỏ hàng
  {
    name: ENUM_SCREEN_NAME.SHOPPING_CART_SCREEN,
    component: ShoppingCartScreen,
    children: [],
    nameDescription: "Bán hàng trên EDA",
    subTitle: "Giỏ hàng",
  },
  //chi tiết giỏ hàng
  {
    name: ENUM_SCREEN_NAME.SHOPPING_CART_DETAIL_SCREEN,
    component: ShoppingCartDetailScreen,
    children: [],
    nameDescription: "Bán hàng trên EDA",
    subTitle: "Chi tiết Giỏ hàng",
  },
  // Hoãn đơn hàng
  {
    name: ENUM_SCREEN_NAME.DEFERRED_TRANSACTION_SCREEN,
    component: DeferredTransactionScreen,
    children: [],
    nameDescription: "Bán hàng trên EDA",
    subTitle: "Giỏ hàng",
  },
  //trả hàng
  {
    name: ENUM_SCREEN_NAME.REFUND_PRODUCT_SCREEN,
    component: RefundProductScreen,
    children: [],
    nameDescription: "Bán hàng trên EDA",
    subTitle: "Trả hàng",
  },
  //thanh toán giỏ hàng
  {
    name: ENUM_SCREEN_NAME.CART_CHECKOUT_SCREEN,
    component: CartCheckoutScreen,
    children: [],
    nameDescription: "Bán hàng trên EDA",
    subTitle: "Thanh toán Giỏ hàng",
  },

  //#endregion

  //#region TRẢ HÀNG POS
  {
    name: ENUM_SCREEN_NAME.MARKETPLACE_RETURNS_SCREEN,
    component: MarketPlaceReturnDetailScreen,
    children: [],
    nameDescription: "Trả hàng POS",
    subTitle: "Hóa đơn mua hàng",
  },
  {
    name: ENUM_SCREEN_NAME.INVOICE_DETAIL_SCREEN,
    component: InvoiceDetailScreen,
    children: [],
    nameDescription: "Trả hàng POS",
    subTitle: "Chi tiết Hóa đơn",
  },
  {
    name: ENUM_SCREEN_NAME.RETURN_INVOICE_LIST_SCREEN,
    component: ReturnInvoiceListScreen,
    children: [],
    nameDescription: "Trả hàng POS",
    subTitle: "Danh sách phiếu trả hàng",
  },
  //#endregion

  //#region Nhận hàng nội địa
  {
    name: ENUM_SCREEN_NAME.DOMESTIC_RECEIVING_ORDER_SCREEN,
    component: DomesticReceivingOrderScreen,
    children: [],
    nameDescription: "HACHI HACHI ERP-MOBILE",
    subTitle: "Nhận hàng nội địa",
  },
  {
    name: ENUM_SCREEN_NAME.DOMESTIC_RECEIVING_SCREEN,
    component: DomesticReceivingScreen,
    children: [],
    nameDescription: "HACHI HACHI ERP-MOBILE",
    subTitle: "Nhận hàng nội địa",
  },
  {
    name: ENUM_SCREEN_NAME.DOMESTIC_RECEIVING_DETAIL_SCREEN,
    component: DomesticReceivingDetailScreen,
    children: [],
    nameDescription: "HACHI HACHI ERP-MOBILE",
    subTitle: "Nhận hàng nội địa",
  },
  {
    name: ENUM_SCREEN_NAME.RECEIVING_DETAIL_SCREEN,
    component: ReceivingDetailScreen,
    children: [],
    nameDescription: "HACHI HACHI ERP-MOBILE",
    subTitle: "Chi tiết nhận hàng",
  },
  
  //#region Quét soạn hàng
    {
    name: ENUM_SCREEN_NAME.CART_REPAIRING_SCREEN,
    component: CartRepairingScreen,
    children: [],
    nameDescription: "HACHI HACHI ERP-MOBILE",
    subTitle: "Quét soạn hàng",
  },
  //end Quét soạn hàng
  //#region Picking
{
  name: ENUM_SCREEN_NAME.PICKING_SCREEN,
  component: PickingScreen,
  children: [],
  nameDescription: "HACHI HACHI ERP-MOBILE",
  subTitle: "Picking đơn hàng",
},
{
  name: ENUM_SCREEN_NAME.PICKING_MAP_SCREEN,
  component: PickingMap,
  children: [],
  nameDescription: "HACHI HACHI ERP-MOBILE",
  subTitle: "Chiến lược picking",
},
{
  name: ENUM_SCREEN_NAME.PICKING_LOCATION_SCREEN,
  component: PickingLocation,
  children: [],
  nameDescription: "HACHI HACHI ERP-MOBILE",
  subTitle: "Picking vị trí",
},
{
  name: ENUM_SCREEN_NAME.PICKING_ORDER_SCREEN,
  component: PickingOrder,
  children: [],
  nameDescription: "HACHI HACHI ERP-MOBILE",
  subTitle: "Picking vị trí",
},
//#endregion
 
  //#region SplitMaster
  {
  name: ENUM_SCREEN_NAME.SPLIT_MASTER_SCREEN,
  component: SplitMaster ,
  children: [],
  nameDescription: "HACHI HACHI ERP-MOBILE",
  subTitle: "Danh sách đơn Master",
},
 {
  name: ENUM_SCREEN_NAME.SPLIT_MASTER_DETAIL_SCREEN,
  component: SplitDetails,
  children: [],
  nameDescription: "HACHI HACHI ERP-MOBILE",
  subTitle: "Chia tiết đơn Master",
},
 {
  name: ENUM_SCREEN_NAME.SPLIT_PACKAGE_SCREEN,
  component: SplitPackage,
  children: [],
  nameDescription: "HACHI HACHI ERP-MOBILE",
  subTitle: "Chia tiết đơn Master",
},
];

