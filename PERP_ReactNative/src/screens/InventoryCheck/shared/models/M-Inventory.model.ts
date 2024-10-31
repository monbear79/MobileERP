export class MInventoryModel {
    LocationID: number;
    Quantity: number;
    Code: number;
    ProductID: number;
    SessionID: number;
    IME: string;
    Barcode: string;
    LocationCode: string;
    ProductName: string;

    constructor() {
        this.LocationID = 0;
        this.Quantity = 0;
        this.Code = 0;
        this.ProductID = 0;
        this.SessionID = 0;
        this.IME = "";
        this.Barcode = "";
        this.LocationCode = "";
        this.ProductName = "";
    }
}
