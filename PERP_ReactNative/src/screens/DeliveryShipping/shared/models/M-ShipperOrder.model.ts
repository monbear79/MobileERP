export default class MShipperOrder{
    Code: number = null;
    StaffID: number = null; 
    Shipper: number = null; 
    NoOfOrders: number = 0;
    ReceiptNo: string = '';
    ReceiptBy: string = '';
    Signature: string = '';
    ReceiptFromDate: string = '';
    ReceiptFromTime: string = '';
    ReceiptFrom: Date | string = '';
    ReceiptTo: Date | string = '';
}