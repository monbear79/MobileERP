import { MOrderModel } from "./M-Order.model";

export class MProductTransferModel{
    Code: number;
    Warehouse: number;
    TypeData: number;
    Barcode: string;
    VNName: string;
    ListOfOrders: MOrderModel[];
}