export class MBarcodeWarehouseModel {
    Barcode: string;
    Warehouse: number;
    ListOfWH: any[];

    constructor(Barcode: string = '', Warehouse: number = 0) {
        this.Barcode = Barcode;
        this.Warehouse = Warehouse;
        this.ListOfWH = [];
    }
}

