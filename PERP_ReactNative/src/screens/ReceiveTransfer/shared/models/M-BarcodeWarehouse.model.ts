export class MBarcodeWarehouseModel{
    Barcode: string
    Warehouse: number
    ListOfWH: []

    constructor(Barcode: string, Warehouse: number) {
        this.Barcode = Barcode;
        this.Warehouse = Warehouse;
        this.ListOfWH = []
    }
}