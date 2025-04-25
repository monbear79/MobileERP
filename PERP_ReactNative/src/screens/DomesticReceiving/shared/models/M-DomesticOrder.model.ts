export default class MDomesticOrder {
  Code: number = 0;
  OrderNo: string = "";
  Supplier: number = 0;
  SupplierID: string = "";
  SupplierName: string = "";
  OrderTypeName: string = "";
  StatusName: string = "";
  SKU: number = 0;
  TotalQuantity: number = 0;
  Amount: number = 0;
  VAT: number = 0;
  DeliveryDate: Date | string = "";
  DeliveryPeriod: string = "";
  RemarkFromSupplier: string = "";
  StatusID: number = null;
  OrderTypeID: number = null;
}
