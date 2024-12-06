export default class MProductOrder {
    UnitName: string = ''
    Barcode: string = ''
    VNName: string = ''
    BasePrice: number = null
    TotalAmount: number = null
    TotalAmountWithVAT: number = null
    ConfirmedQuantity: number = null
    ImageThumb: string = ''
    Unit: number = null
    OrderDelivery: number = null
    OrderQuantity: number = null
    Product: number = null
    QuantityInvoice: number = null
    DeliveryDetail: number = null
    IsInInv: boolean = false
    ListInvName: any[]
    Code: number = null
    InvoiceID: number = null
    OrderDeliveryDetails: number = null
    Quantity:number = null
    Price: number = null
    Discount: number = null
    DiscountAmount: number = null
    VAT: number = null
    VATAmount: number = null
    ReceivedQuantity: number =null
    ReceivedBy: string = ''
    ReceivedTime: Date | string = '';
    DateMin: Date | string = '';
}