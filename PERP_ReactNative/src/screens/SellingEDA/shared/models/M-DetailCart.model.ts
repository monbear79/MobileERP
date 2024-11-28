import { Double } from "react-native/Libraries/Types/CodegenTypes"
import MProductModel from "./M-Product.model"

export default class MDetailCartModel{
    StaffName: string = ''
    DocumentNo: string = ''
    CashPaid: number = 0
    CardPaid: number = 0
    CardTransationNo: string = ''
    VoucherPaid: { [key: string]: number } = {};
    ReturnPaid: { [key: string]: number } = {};
    Code: number = 0
    CardID: number = 0;
    CardNo: string = ''
    CardName: string = ''
    CardPhone: string = ''
    CardPoint: number = 0
    CartNo: string = ''
    CartBaseAmount:  number = 0
    CartDiscountAllocation:  number = 0
    CartDiscountAmount:  number = 0
    CartAmount:  number = 0
    CartCardDiscount:  number = 0
    CartPayment:  number = 0
    CashBack:  number = 0
    TotalSKU:  number = 0
    IsProcess: boolean = false
    TotalQuantity:  number = 0
    PowerCard: string = ''
    LastItem = new MProductModel();
}