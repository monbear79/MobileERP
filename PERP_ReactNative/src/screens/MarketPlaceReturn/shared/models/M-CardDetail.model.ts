import MProduct from "./M-Product.model"

export default class MCartDetail{
    StaffName: string = '';
    EffDate:  Date | string = '';
    ReturnAllCart: boolean = false;
    ReturnNo: string = '';
    ReturnBaseAmount: number = 0;
    ReturnDiscountAllocation: number = 0;
    ReturnDiscountAmount: number = 0;
    ReturnAmount: number = 0;
    ReturnCardDiscount: number = 0;
    ReturnPayment: number = 0;
    ReturnTotalQuantity: number = 0;
    Finished: boolean = false;
    ListItems: MProduct[] = [];
    Code: number = 0;
    CardID: number = 0;
    CardNo: string = '';
    CardName: string = '';
    CardPhone: string = '';
    CardPoint: number = 0;
    CartNo: string = '';
    CartBaseAmount:  number = 0;
    CartDiscountAllocation:  number = 0;
    CartDiscountAmount:  number = 0;
    CartAmount:  number = 0;
    CartCardDiscount:  number = 0;
    CartPayment:  number = 0;
    CashBack:  number = 0;
    TotalSKU:  number = 0;
    IsProcess: boolean = false;
    TotalQuantity:  number = 0;
    PowerCard: string = '';
    LastItem = new MProduct();
    IsSaveBill: boolean = false // tự thêm
}