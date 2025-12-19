// Gom các DTO/type dùng cho Picking vào 1 namespace

export namespace MPicking {
  // Option dùng chung cho Dropdown
  export type Option = {
    StatusID: number; label: string; value: string 
};

  // Thông tin đơn hàng demo
  export type OrderBrief = {
    statusId: any;
    code: string;
    date: string;
    store: string;
    startAt: string;
    staff: string;
    isFirst: boolean;      // thêm để cấm chọn status 0
    
  };

  // Ô vị trí trong grid map
  export type Bin = {
    id: string;       // duy nhất
    label: string;    // text hiển thị
    code: number;  
    Code: number;   // từ pick strategy
    so: number;       // SO từ pick strategy
    arrow?: "left" | "right" | "up";
    disabled?: boolean;
    danger?: boolean;
  StatusID?: number | null;
  partial3?: boolean;           // StatusID = 3
  ZoneID?: number | null;
  LocationID?: number | null;
  OrderBy?: number | null;
  LocationCode?: string | null;
  };

  // Kho
  export type Warehouse = {
    Code: number;
    WHCode: string | null;
    ShortName: string | null;
    WHName: string | null;
    Address?: string | null;
    Province?: number | null;
    Country?: number | null;
    Phone?: string | null;
    Fax?: string | null;
    TypeOfWH?: number | null;
    Remark?: string | null;
  };

  // Bản ghi pick strategy (để vẽ grid)
  export type PickStrategyDTO = {
    Code?: number | null;
    SO: number;
    ZoneID: number;
    LocationID: number;
    StaffID: number;
    CreatedBy: string | null;
    CreatedTime: string | null;
    LastModifiedBy: string | null;
    LastModifiedTime: string | null;
    OrderBy: number;
    StatusID: number;
    StatusName: string;
    ZoneCode: string | null;
    ZoneName: string | null;
    SKU: number | null;
    LocationCode: string | null;
  };
  export type RouteParams = {
    Code: number | null;
    SO: number;
    LocationCode?: string | null;
    ZoneID?: number;
    LocationID?: number;
    NextLocationCode?: string | null;
    NextCode?: number | null;
    NextZoneID?: number | null;
    NextLocationID?: number | null;
    NoPosition?: boolean; 
    SelectedStrategy?: any;
  };
  
export type ItemRow = {
  id: string;
  img: string;
  name: string;
  barcode: string;
  orderQty: number;
  pickedQty: number;
  myPick: number;
  done?: boolean;
  pick?: number;
  date?: string;
  caseMask?: string;
  coProduct?: number | null;   
  pickingCode?: number | null;
  listCaseMask?: string[];
  caseMaskDisplay?: string; 
};
  // Zone cha & con (tầng) – dùng chung shape từ API GetListZone
  export type Zone = {
    StatusID(StatusID: any): unknown;
    IsFirst: boolean;
    Code: number;
    ZoneCode: string | null;
    ZoneName: string | null;
    COWarehouse: number | null;
    ParentID: number | null;
    Floors?: number | null;

    // các field hay gặp
    XYLocation?: string | null;
    Typedata?: number | null;
    ShelfSameLevel?: number | null;
    LevelPick?: number | null;
    OrderBy?: number | null;
    IsHasChild?: boolean | null;
    ReattachFloorNo?: number | null;
    Company?: number | null;

    CreateBy?: string | null;
    CreateTime?: string | null;
    LastModifiedBy?: string | null;
    LastModifiedTime?: string | null;
  };
}
