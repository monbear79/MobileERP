import { StringDecoder } from "string_decoder"

export class MInventoryLocationModel{
    LocationID: number
    SessionID: number
    LocationCode: string

    constructor() {
        this.LocationID = 0;
        this.SessionID = 0;
        this.LocationCode = '';
    }
}