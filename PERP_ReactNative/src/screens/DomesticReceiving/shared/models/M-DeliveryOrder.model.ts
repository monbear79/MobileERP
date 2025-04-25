import MProductOrder from "./M-ProductOrder.model";

export default class MDeliveryOrder {
  StatusName: string = "";
  SKU: number = null;
  Quantity: number = null;
  TotalReceivedQuantity: number = null;
  ListProduct: MProductOrder[] = [];
  OrderMaster: number = null;
  DONo: string = "";
  Code: number = null;
  CodeSync: number = null;
  OrderDeliveryID: number = null;
  InvoiceNo: string = "";
  SerialNo: string = "";
  InvoiceDate: Date | string = "";
  AmountBeforeVAT: number = null;
  DiscountPOPercent: number = null;
  DiscountPOAmount: number = null;
  DiscountItemAmount: number = null;
  VATAmount: number = null;
  AmountAfterVAT: number = null;
  StatusID: number = null;
  OrderTypeID: number = null;
}
