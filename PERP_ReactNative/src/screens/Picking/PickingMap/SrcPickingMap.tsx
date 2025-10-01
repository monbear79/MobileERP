// SrcPickingMap.tsx
import React, { useEffect, useMemo, useState } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, useWindowDimensions, BackHandler, RefreshControl } from "react-native";
import { Dropdown } from "react-native-element-dropdown";
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum";
import { CommonActions, useFocusEffect, useNavigation, useRoute } from "@react-navigation/native";
import CCustomInput from "@/shared/components/C-CustomInput/CCustomInput";
import { zustandMMKVStorage } from "@/shared/utils/storage";
import useApiFunction from "@/shared/services/hooks/useApiFunction";
import { ENUM_FUNCTION_NAME } from "@/shared/enum/function-name.enum";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faChevronRight, faChevronLeft, faChevronDown } from "@fortawesome/free-solid-svg-icons";
import Validator from "@/shared/utils/dataValidate";
import { MPicking } from "../shared/models/M-Picking.model";
import styles, { GREEN, SKY, EDGE_COLOR } from "./SrcPickingMapStyles";
import OrderInfoSection from "../shared/components/PickingOrderHeader";

// ================= Helpers for persist (UI state per order) =================
type PersistedPickMap = {
  wh?: MPicking.Option | null;
  zoneSel?: MPicking.Option | null;
  floorSel?: MPicking.Option | null;
  selected?: string;
  modeAuto?: boolean;
  locationCode?: string;
};

const STATE_KEY = (code?: any) => `PM_STATE_${Number(code) || "default"}`;

const saveState = (key: string, data: PersistedPickMap) => {
  try {
    zustandMMKVStorage.setItem(key, JSON.stringify(data));
  } catch { }
};

const loadState = (key: string): PersistedPickMap | null => {
  try {
    const raw = zustandMMKVStorage.getItem(key);
    return raw ? (JSON.parse(raw.toString()) as PersistedPickMap) : null;
  } catch {
    return null;
  }
};

// ================== Order cache (fallback từ MMKV) ==================
const ORDER_CACHE_KEY = "PICKING.CURRENT_ORDER";
const ORDER_CODE_CACHE_KEY = "PICKING.CURRENT_CODE";

const loadCurrentOrderFromCache = (): any | null => {
  try {
    const raw = zustandMMKVStorage.getItem(ORDER_CACHE_KEY);
    return raw ? JSON.parse(raw.toString()) : null;
  } catch { return null; }
};

const loadOrderCodeFromCache = (): string | null => {
  try {
    const code = zustandMMKVStorage.getItem(ORDER_CODE_CACHE_KEY);
    if (typeof code === "string") {
      return code;
    }
    return null;
  } catch { return null; }
};

// ================= Component =================
const SrcPickingMap = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();

  const functionCache = zustandMMKVStorage.getItem(ENUM_FUNCTION_NAME.PICKING_FUNCTION);
  const apiFunction = useApiFunction(functionCache);
  const APIGetListPickStrategy = apiFunction.GetListPickStrategy();
  const APIGetAllWarehouse = apiFunction.GetAllWarehouse();
  const APIGetListZone = apiFunction.GetListZone();
  const APIUpdatePickStrategy = apiFunction.UpdatePickStrategy();
  const APIGetListOrderMaster = apiFunction.GetListOrderMaster();

  // ---- Fallback từ cache nếu thiếu params ----
  const cachedOrder = loadCurrentOrderFromCache();
  const cachedOrderCode = loadOrderCodeFromCache();
  const orderIdRef = React.useRef<number | null>(null);
  if (orderIdRef.current === null) {
    const fromParam = Number(route?.params?.orderCode ?? route?.params?.Code);
    const fromCache = Number(cachedOrder?.id ?? cachedOrderCode);
    orderIdRef.current = Number.isFinite(fromParam) ? fromParam
      : (Number.isFinite(fromCache) ? fromCache : null);
  }
  const orderId = orderIdRef.current;
  const APIGetListOrderMasterRef = React.useRef(APIGetListOrderMaster);
  useEffect(() => { APIGetListOrderMasterRef.current = APIGetListOrderMaster; }, [APIGetListOrderMaster]);

  const handleBack = React.useCallback(() => {
    if (navigation.canGoBack()) navigation.goBack();
    else
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: ENUM_SCREEN_NAME.PICKING_SCREEN }],
        })
      );
    return true;
  }, [navigation]);

  React.useEffect(() => {
    const backAction = () => {
      handleBack();
      return true;
    };
    const sub = BackHandler.addEventListener("hardwareBackPress", backAction);
    return () => sub.remove();
  }, [handleBack]);

  const [orderMaster, setOrderMaster] = useState<MPicking.OrderBrief | null>(null);

  const orderParam = route?.params?.order ?? cachedOrder ?? null;
  const orderCodeParam =
    route?.params?.orderCode ??
    route?.params?.Code ??
    (cachedOrder?.id ?? null) ??
    cachedOrderCode ??
    null;
  const orderBrief = {
    code: orderMaster?.code ?? (route?.params?.order?.code ?? "—"),
    date: orderMaster?.date ?? (route?.params?.order?.date ?? ""),
    store: orderMaster?.store ?? (route?.params?.order?.store ?? ""),
    startAt: orderMaster?.startAt ?? (route?.params?.order?.startAt ?? ""),
    staff: orderMaster?.staff ?? (route?.params?.order?.staff ?? ""),
  };

  const masterStatusId = Number(orderMaster?.statusId ??
    route?.params?.order?.statusId ??
    cachedOrder?.statusId ?? NaN);
  const canInteractByMaster = masterStatusId === 1;
  const ensureMasterReady = () => {
    if (!canInteractByMaster) {
      setShowDialog(true);
      setMessageDialog("Đơn hàng chưa ở trạng thái ĐANG SOẠN (StatusID = 1). Không thể thao tác.");
      return false;
    }
    return true;
  };
  const restoredRef = React.useRef(false);
  const stateKey = STATE_KEY(orderCodeParam);

  const [modeAuto, setModeAuto] = useState(true);
  const [selected, setSelected] = useState<string>("");

  const [gridItems, setGridItems] = useState<MPicking.PickStrategyDTO[]>([]);
  const [loadingGrid, setLoadingGrid] = useState<boolean>(false);
  const [noPosCount, setNoPosCount] = useState<number>(0);

  const { width, height } = useWindowDimensions();
  const isTinyW = width < 360;
  const isShortH = height < 640;

  const [zoneAll, setZoneAll] = useState<MPicking.Zone[]>([]);
  const [zoneOptions, setZoneOptions] = useState<MPicking.Option[]>([]);
  const [zoneSel, setZoneSel] = useState<MPicking.Option | null>(null);
  const [loadingZone, setLoadingZone] = useState<boolean>(false);
  const [refreshing, setRefreshing] = useState(false);
  const [order, setOrder] = useState<MPicking.OrderBrief | null>(orderParam || null);
  const normLoc = (s?: string | null) =>
    (s ?? "").toString().trim().toUpperCase();



  const COLS = 4;
  const GRID_PADDING = 8;
  const GAP = 8;

  const [gridW, setGridW] = useState(0);
  const contentW = Math.max(0, gridW - GRID_PADDING * 2);
  const cellW = contentW > 0 ? (contentW - GAP * (COLS + 1)) / COLS : 0;

  const isDone2 = (s?: number | null) => Number(s ?? 0) === 2;
  const isPartial3 = (s?: number | null) => Number(s ?? 0) === 3;
  const isClosed = (s?: number | null) => isDone2(s);

  const apiBins: MPicking.Bin[] = useMemo(() => {
    return gridItems.map((it, idx) => ({
      id: `${it.ZoneID}-${(it.LocationID ?? 0)}-${(it.OrderBy ?? idx)}`,
      label: it.LocationCode ?? `Zone ${it.ZoneID}`,
      code: it.Code,
      so: it.SO,
      disabled: false,
      danger: false,
      ZoneID: it.ZoneID,
      LocationID: it.LocationID,
      OrderBy: it.OrderBy,
      LocationCode: it.LocationCode,
      StatusID: it?.StatusID,
    })) as any;
  }, [gridItems]);

  const allStatusZero = useMemo(() => {
    return apiBins.every(b => Number(b?.StatusID ?? 0) === 0);
  }, [apiBins]);

  const hasStatus23 = useMemo(() => {
    return apiBins.some(b => {
      const s = Number(b?.StatusID ?? 0);
      return s === 2 || s === 3;
    });
  }, [apiBins]);

  const alphaNumKey = (s?: string) => {
    const t = (s ?? "")
      .toString()
      .trim()
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .toUpperCase();

    const alpha = t.match(/^[A-Z]+/)?.[0] ?? "";
    const num = parseInt(t.match(/(\d+)/)?.[1] ?? "", 10);
    return {
      alpha,
      num: Number.isFinite(num) ? num : Number.MAX_SAFE_INTEGER,
      raw: t,
    };
  };

  const alphaNumCompare = (a: MPicking.Bin, b: MPicking.Bin) => {
    const ka = alphaNumKey(a.label);
    const kb = alphaNumKey(b.label);
    if (ka.alpha !== kb.alpha) return ka.alpha.localeCompare(kb.alpha);
    if (ka.num !== kb.num) return ka.num - kb.num;
    return ka.raw.localeCompare(kb.raw);
  };

  const displayBins = useMemo(() => {
    if (modeAuto) return apiBins;
    return [...apiBins].sort(alphaNumCompare);
  }, [apiBins, modeAuto]);

  const selectedForRotation = allStatusZero ? selected : "";

  const orderedBins = useMemo(() => {
    const bins = displayBins;
    if (!selectedForRotation) return bins;
    const idx = bins.findIndex(b => b.id === selectedForRotation);
    if (idx <= 0) return bins;
    return [...bins.slice(idx), ...bins.slice(0, idx)];
  }, [displayBins, selectedForRotation]);



  const rows = useMemo(() => {
    const src = orderedBins;
    const chunks: MPicking.Bin[][] = [];
    for (let i = 0; i < src.length; i += COLS) chunks.push(src.slice(i, i + COLS));
    return chunks;
  }, [orderedBins, COLS]);

  const [whOptions, setWhOptions] = useState<MPicking.Option[]>([]);
  const [wh, setWh] = useState<MPicking.Option | null>(null);
  const [loadingWH, setLoadingWH] = useState<boolean>(false);
  const [floorOptions, setFloorOptions] = useState<MPicking.Option[]>([]);
  const [floorSel, setFloorSel] = useState<MPicking.Option | null>(null);
  const [loadingFloor, setLoadingFloor] = useState<boolean>(false);

  const [showDialog, setShowDialog] = useState(false);
  const [messageDialog, setMessageDialog] = useState("");
  const [isFocusLocation] = useState(false);
  const [isFocusShelfPosition] = useState(false);
  const [locationCode, setLocationCode] = useState<string>("");

  const DD_GAP = 10;
  const [rowW, setRowW] = useState<number>(width);
  const usable = Math.max(0, rowW - DD_GAP * 2);
  const hasWH = whOptions.length > 0;
  const hasZone = zoneOptions.length > 0;
  const hasFloor = floorOptions.length > 0;

  const visibleCount = [hasWH, hasZone, hasFloor].filter(Boolean).length;

  const baseW = visibleCount > 0 ? Math.floor(usable / visibleCount) : 0;

  const LAST_KEY = "PICK_LAST_KEY";
  const keyOf = (it: MPicking.PickStrategyDTO) =>
    `${it.ZoneID}-${it.LocationID ?? 0}-${it.OrderBy ?? 0}`;

  const getSelectedCell = () =>
    gridItems.find(it => `${it.ZoneID}-${(it.LocationID ?? 0)}-${(it.OrderBy ?? 0)}` === selected);

  const findNextItem = (
    items: MPicking.PickStrategyDTO[],
    cur: MPicking.PickStrategyDTO | undefined | null
  ): MPicking.PickStrategyDTO | null => {
    if (!cur) return null;
    const sorted = [...items]
      .filter(x => x.Code !== 0)
      .sort((a, b) => (a?.OrderBy ?? 0) - (b?.OrderBy ?? 0));

    const curIdx = sorted.findIndex(x =>
      x.ZoneID === cur.ZoneID &&
      (x.LocationID ?? 0) === (cur.LocationID ?? 0) &&
      (x.OrderBy ?? 0) === (cur.OrderBy ?? 0)
    );

    if (curIdx < 0) return null;

    for (let i = curIdx + 1; i < sorted.length; i++) {
      const it = sorted[i];
      if (!isDone2(it?.StatusID)) return it;
    }
    return null;
  };

  const getSelectedZoneID = (): number | null => {
    const floor = Number(floorSel?.value);
    const zone = Number(zoneSel?.value);
    if (Number.isFinite(floor)) return floor;
    if (Number.isFinite(zone)) return zone;
    return null;
  };

  const handleGetLoctionCodeInfo = (value: string) => setLocationCode(value?.trim());

  const goNext = () => {
    const cell = getSelectedCell();
    if (!cell) {
      setShowDialog(true);
      setMessageDialog("Vui lòng chọn vị trí trước khi tiếp tục.");
      return;
    }

    const curLocCode = (cell.LocationCode ?? "").toString().trim() || null;
    const nextItem = findNextItem(gridItems, cell);

    // ⬇️ Fallback: nếu không còn next nhưng vẫn còn noPos → nhảy thẳng NoPosition
    if (!nextItem && noPosCount > 0) {
      goNoPosition();
      return;
    }

    // Không còn next và cũng không còn noPos → thông báo
    if (!nextItem && noPosCount <= 0) {
      setShowDialog(true);
      setMessageDialog("Đã hoàn tất tất cả vị trí và không còn sản phẩm không có vị trí.");
      return;
    }

    navigation.navigate(ENUM_SCREEN_NAME.PICKING_LOCATION_SCREEN, {
      Code: cell.Code ?? null,
      SO: cell.SO,
      LocationCode: curLocCode,
      ZoneID: cell.ZoneID,
      LocationID: cell.LocationID,
      NextLocationCode: nextItem?.LocationCode ?? null,
      NextCode: nextItem?.Code ?? null,
      NextZoneID: nextItem?.ZoneID ?? null,
      NextLocationID: nextItem?.LocationID ?? null,
      SelectedStrategy: cell,
    });
  };

  const navToLocationFromBin = (cell: MPicking.Bin) => {
    const curLocCode = (cell.LocationCode ?? "").toString().trim() || null;
    const curItem = gridItems.find(it =>
      it.ZoneID === cell.ZoneID &&
      (it.LocationID ?? 0) === (cell.LocationID ?? 0) &&
      (it.OrderBy ?? 0) === (cell.OrderBy ?? 0)
    );
    const nextItem = findNextItem(gridItems, curItem);
    const makeCellId = (it: MPicking.PickStrategyDTO | MPicking.Bin) =>
      `${it.ZoneID}-${(it.LocationID ?? 0)}-${(it.OrderBy ?? 0)}`;

    navigation.navigate(ENUM_SCREEN_NAME.PICKING_LOCATION_SCREEN, {
      Code: cell.code ?? null,
      SO: cell.so,
      LocationCode: curLocCode,
      ZoneID: cell.ZoneID,
      LocationID: cell.LocationID,
      NextLocationCode: nextItem?.LocationCode ?? null,
      NextCode: nextItem?.Code ?? null,
      NextZoneID: nextItem?.ZoneID ?? null,
      NextLocationID: nextItem?.LocationID ?? null,
      SelectedStrategy: curItem ?? undefined,
    });
  };
  const fmtStartVN = (iso?: string | null) => {
    if (!iso) return "";
    const d = new Date(iso);
    if (isNaN(d.getTime())) return "";
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const yyyy = d.getFullYear();
    const hh = String(d.getHours()).padStart(2, "0");
    const mi = String(d.getMinutes()).padStart(2, "0");
    return `${dd}/${mm}/${yyyy} ${hh}:${mi}`;
  };

  const mapMasterToBrief = (it: any) => {
    // Lấy danh sách tên, hỗ trợ cả string lẫn object
    const staffNames: string[] = Array.isArray(it?.ListStaff)
      ? it.ListStaff
        .map((s: any) => {
          if (typeof s === "string") return s.trim();
          if (s && typeof s === "object") {
            return (
              s.Name ??
              s.FullName ??
              s.StaffName ??
              s.DisplayName ??
              s.UserName ??
              ""
            ).toString().trim();
          }
          return "";
        })
        .filter((x: string) => x.length > 0)
      : [];

    // ⬇️ Format theo yêu cầu
    let staff = "";
    if (staffNames.length === 1) {
      staff = staffNames[0];
    } else if (staffNames.length === 2) {
      staff = `${staffNames[0]} | ${staffNames[1]}`;
    } else if (staffNames.length >= 3) {
      const remain = staffNames.length - 1;
      staff = `${staffNames[0]} | + ${String(remain).padStart(2, "0")} nhân sự`;
    }

    return {
      id: it?.Code ?? undefined,
      code: it?.SO ?? "",
      date: it?.DeliveryDate ? new Date(it.DeliveryDate).toLocaleDateString("vi-VN") : "",
      store: Number(it?.Typedata) === 2 ? (it?.TypedataName ?? "Đơn hàng Master") : (it?.ClientName ?? ""),
      startAt: fmtStartVN(it?.StartDate),
      staff,
      statusId: Number(it?.StatusID),
    };
  };

  const refreshOrderMaster = React.useCallback(async () => {
    if (!Number.isFinite(orderId as any)) return;
    try {
      const res: any = await APIGetListOrderMasterRef.current.fetchData({
        filter: `Code~eq~${orderId}`
      });
      const list = Array.isArray(res?.ObjectReturn) ? res.ObjectReturn
        : Array.isArray(res?.Data) ? res.Data : [];
      if (list.length) {
        const updated = mapMasterToBrief(list[0]);
        setOrderMaster(prev =>
          JSON.stringify(prev) === JSON.stringify(updated) ? prev : updated
        );
        // đồng bộ cache cho màn khác (không dùng cache làm deps!)
        zustandMMKVStorage.setItem("PICKING.CURRENT_ORDER", JSON.stringify(updated));
        zustandMMKVStorage.setItem("PICKING.CURRENT_CODE", String(updated?.id ?? orderId));
      }
    } catch (e) {
      console.log("[refreshOrderMaster] error", e);
    }
  }, [orderId]);

  useFocusEffect(
    React.useCallback(() => {
      refreshOrderMaster();
      return () => { };
    }, [refreshOrderMaster])
  );

  useEffect(() => {
    if (modeAuto) return;
    const target = normLoc(locationCode);
    if (!target) return;

    const hit = apiBins.find(
      b => normLoc(b?.LocationCode) === target && Number(b?.StatusID ?? 0) !== 0
    );
    if (hit) setSelected(hit.id);
  }, [modeAuto, locationCode, apiBins]);


  // ===== API: Kho =====
  const GetAllWarehouseLabeledDropdown = async () => {
    try {
      setLoadingWH(true);
      const result: any = await APIGetAllWarehouse.fetchData({});
      let rawList: MPicking.Warehouse[] = [];
      if (Array.isArray(result)) rawList = result;
      else if (Array.isArray(result?.ObjectReturn)) rawList = result.ObjectReturn;
      else if (Array.isArray(result?.Data)) rawList = result.Data;
      else if (Array.isArray(result?.data)) rawList = result.data;
      rawList = rawList.filter(w => w.Code !== -1);
      const opts: MPicking.Option[] = rawList
        .map((w) => {
          const name = (w?.WHName ?? "").toString().trim();
          const code = w?.Code;
          return name && code !== null && code !== undefined
            ? { label: name, value: String(code) }
            : null;
        })
        .filter(Boolean) as MPicking.Option[];
      if (opts.length === 0) {
        setWhOptions([]); setWh(null);
        return;
      }
      setWhOptions(opts);
      setWh((prev) => (prev && opts.some((o) => o.value === prev.value) ? prev : opts[0]));
    } finally {
      setLoadingWH(false);
    }
  };
  const callUpdatePickStrategy = async (dto: any) => {
    try {
      setLoadingGrid(true);
      const res: any = await APIUpdatePickStrategy.fetchData(dto);
      if (res?.StatusCode === 0) {
        await fetchPickStrategy({ keepSelected: true });
      } else {
        setShowDialog(true);
        setMessageDialog(res?.ErrorString || "Cập nhật chiến lược pick thất bại.");
      }
    } catch (e: any) {
      setShowDialog(true);
      setMessageDialog(e?.message || "Không thể cập nhật chiến lược pick.");
    } finally {
      setLoadingGrid(false);
    }
  };

  // ===== API: Sơ đồ pick strategy =====
  // ⚙️ thêm tham số opts
  const fetchPickStrategy = async (opts?: { keepSelected?: boolean }) => {
    try {
      setLoadingGrid(true);

      const zoneID = getSelectedZoneID();
      if (!Number.isFinite(zoneID)) {
        setGridItems([]); setNoPosCount(0);
        return;
      }
      const codeNum = Number(orderCodeParam);
      if (!Number.isFinite(codeNum)) {
        setGridItems([]); setNoPosCount(0);
        setSelected("");
        return;
      }

      const prevSelected = selected; // lưu lại id đang chọn

      const payload = { Code: codeNum, ZoneID: Number(zoneID) };
      const res = await APIGetListPickStrategy.fetchData(payload);

      if (res?.StatusCode === 0 && Array.isArray(res.ObjectReturn)) {
        const list: MPicking.PickStrategyDTO[] = res.ObjectReturn;

        const noPos = list.filter(x => x.Code === 0)
          .reduce((s, it) => s + (Number(it?.SKU ?? 0) || 0), 0);
        setNoPosCount(noPos);

        const grid = list.filter(x => x.Code !== 0)
          .sort((a, b) => (a?.OrderBy ?? 0) - (b?.OrderBy ?? 0));
        setGridItems(grid);


        if (grid.length > 0) {
          const prevItem =
            prevSelected ? grid.find(it => makeCellId(it) === prevSelected) : null;

          if (opts?.keepSelected && prevItem) {
            const prevIsClosed = isDone2(prevItem?.StatusID);
            const prevIsPartial = isPartial3(prevItem?.StatusID);
            if (!prevIsClosed && !prevIsPartial) {
              setSelected(makeCellId(prevItem));
              return;
            }
          }

          if (prevItem && (isDone2(prevItem?.StatusID) || isPartial3(prevItem?.StatusID))) {
            const next = findNextItem(grid, prevItem);
            if (next) {
              setSelected(makeCellId(next));
              return;
            }
          }

          // Fallback: chọn cell đầu tiên KHÔNG DONE (status != 2), nếu không có thì lấy cell đầu
          const first = grid.find(x => !isDone2(x.StatusID)) ?? grid[0];
          setSelected(makeCellId(first));
        } else {
          setSelected("");
        }
      } else {
        setGridItems([]); setNoPosCount(0); setSelected("");
      }
    } catch {
      setGridItems([]); setNoPosCount(0); setSelected("");
    } finally {
      setLoadingGrid(false);
    }
  };
  const makeCellId = (it: MPicking.PickStrategyDTO | MPicking.Bin) =>
    `${it.ZoneID}-${(it.LocationID ?? 0)}-${(it.OrderBy ?? 0)}`;
  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    try {
      await fetchPickStrategy();
      await refreshOrderMaster();
    } finally {
      setRefreshing(false);
    }
  }, [fetchPickStrategy]);

  // ===== API: Zone cha (parent) =====
  const GetListZoneParents = async () => {
    try {
      setLoadingZone(true);
      const payload = { filter: "ParentID~eq~null~and~TypeData~eq~1" };
      const res: any = await APIGetListZone.fetchData(payload);
      let raw: MPicking.Zone[] = [];
      if (Array.isArray(res)) raw = res as MPicking.Zone[];
      else if (Array.isArray(res?.ObjectReturn?.Data)) raw = res.ObjectReturn.Data as MPicking.Zone[];
      else if (Array.isArray(res?.Data)) raw = res.Data as MPicking.Zone[];
      else if (Array.isArray(res?.data)) raw = res.data as MPicking.Zone[];
      setZoneAll(raw || []);
    } catch {
      setZoneAll([]);
    } finally {
      setLoadingZone(false);
    }
  };

  // SrcPickingMap.tsx
  const goToOrder = (target: "not_picked" | "partial" | "done") => {
    const codeNum = Number(orderCodeParam);
    if (!Number.isFinite(codeNum)) return;

    const initialSection =
      target === "done" ? "done" :
        target === "partial" ? "partial" :
          "notPicked";

    navigation.navigate(ENUM_SCREEN_NAME.PICKING_ORDER_SCREEN, {
      SO: codeNum,
      order: orderParam,
      initialSection,
    });
  };


  const goNoPosition = () => {
    const soNum = Number(orderCodeParam);
    if (!Number.isFinite(soNum) || noPosCount <= 0) return;

    const zoneId = getSelectedZoneID();

    navigation.navigate(ENUM_SCREEN_NAME.PICKING_LOCATION_SCREEN, {
      Code: null,
      SO: soNum,
      LocationCode: null,
      ZoneID: zoneId,
      LocationID: null,
      NextLocationCode: null,
      NextCode: null,
      NextZoneID: null,
      NextLocationID: null,
      SelectedStrategy: {
        Code: 0,
        SO: soNum,
        ZoneID: zoneId ?? undefined,
        LocationID: null,
        OrderBy: 0,
        LocationCode: null,
        StatusID: 0,
      },
      NoPosition: true,
    });
  };

  const makePickDtoFromBin = (bin: MPicking.Bin, opts?: { strategy?: boolean }) => {
    const it = findItemByBin(bin) ?? ({} as any);
    // map lại Code/SO vì bin dùng field khác tên
    it.Code = bin?.code ?? it?.Code ?? null;
    it.SO = bin?.so ?? it?.SO ?? Number(orderCodeParam) ?? null;
    it.ZoneID = bin?.ZoneID ?? it?.ZoneID ?? null;
    it.LocationID = bin?.LocationID ?? it?.LocationID ?? null;
    it.OrderBy = bin?.OrderBy ?? it?.OrderBy ?? 0;
    it.LocationCode = bin?.LocationCode ?? it?.LocationCode ?? null;

    return buildPickDtoFromItem(it, { strategy: opts?.strategy });
  };


  const applyOrderStrategy = async (strategy: boolean) => {
    const base = getSelectedCell() ?? gridItems[0];
    if (!base) return;
    const dto = buildPickDtoFromItem(base, { strategy });
    await callUpdatePickStrategy(dto);
  };

  const findItemByBin = (bin: MPicking.Bin) =>
    gridItems.find(it =>
      it.ZoneID === bin.ZoneID &&
      (it.LocationID ?? 0) === (bin.LocationID ?? 0) &&
      (it.OrderBy ?? 0) === (bin.OrderBy ?? 0)
    );
  const staffId = (() => {
    const v = Number(zustandMMKVStorage.getItem("STAFF_ID"));
    return Number.isFinite(v) ? v : null;
  })();
  const staffName = ((): string | null => {
    // nếu có key STAFF_NAME thì dùng, fallback sang tên hiển thị trên đơn
    const n = zustandMMKVStorage.getItem("STAFF_NAME");
    if (typeof n === "string" && n.trim()) return n.trim();
    const s = (orderParam?.staff ?? "").toString().trim();
    return s || null;
  })();

  // strategy: boolean → API yêu cầu true/false
  const buildPickDtoFromItem = (
    it: Partial<MPicking.PickStrategyDTO> & { Code?: number | null; SO?: number | null },
    opts?: { strategy?: boolean }
  ) => {
    const statusId = Number(it?.StatusID ?? 0);
    return {
      Code: it?.Code ?? null,
      SO: it?.SO ?? Number(orderCodeParam) ?? null,
      ZoneID: it?.ZoneID ?? null,
      LocationID: it?.LocationID ?? null,
      StaffID: staffId,
      CreatedBy: (it as any)?.CreatedBy ?? staffName,
      CreatedTime: (it as any)?.CreatedTime ?? new Date().toISOString(),
      LastModifiedBy: (it as any)?.LastModifiedBy ?? null,
      LastModifiedTime: (it as any)?.LastModifiedTime ?? null,
      OrderBy: 1,                    // 👈 luôn = 1
      StatusID: statusId,
      StatusName: (it as any)?.StatusName ?? (statusId === 0 ? "Chưa soạn" : undefined),
      ZoneCode: (it as any)?.ZoneCode ?? null,
      ZoneName: (it as any)?.ZoneName ?? null,
      SKU: (it as any)?.SKU ?? null,
      LocationCode: (it as any)?.LocationCode ?? null,
      OrderStrategy: typeof opts?.strategy === "boolean" ? opts.strategy : false,
    };
  };
  // Khi chọn zone cha -> load children (tầng/lầu)
  useEffect(() => {
    const parentId = Number(zoneSel?.value);
    if (!Number.isFinite(parentId)) {
      setFloorOptions([]); setFloorSel(null);
      return;
    }
    (async () => {
      try {
        setLoadingFloor(true);
        const payload = { filter: `ParentID~eq~${parentId}~and~TypeData~eq~1` };
        const res: any = await APIGetListZone.fetchData(payload);
        let arr: any[] = [];
        if (Array.isArray(res)) arr = res;
        else if (Array.isArray(res?.ObjectReturn?.Data)) arr = res.ObjectReturn.Data;
        else if (Array.isArray(res?.Data)) arr = res.Data;
        else if (Array.isArray(res?.data)) arr = res.data;
        arr = (arr || []).filter(it => Number(it?.ParentID) === Number(parentId));
        const opts: MPicking.Option[] = arr
          .sort((a, b) => (a?.OrderBy ?? 0) - (b?.OrderBy ?? 0))
          .map((it, idx) => {
            const name = (it?.ZoneName ?? it?.ZoneCode ?? `Tầng ${idx + 1}`).toString().trim();
            return it?.Code != null ? { label: name, value: String(it.Code) } : null;
          })
          .filter(Boolean) as MPicking.Option[];
        setFloorOptions(opts);
        setFloorSel(prev => (prev && opts.some(o => o.value === prev.value)) ? prev : (opts[0] ?? null));
      } finally {
        setLoadingFloor(false);
      }
    })();
  }, [zoneSel]);

  useEffect(() => {
    GetAllWarehouseLabeledDropdown();
    GetListZoneParents();
    fetchPickStrategy();
  }, []);

  // Lọc zone theo kho
  useEffect(() => {
    const whCode = Number(wh?.value);
    if (!whCode || !Number.isFinite(whCode)) {
      setZoneOptions([]); setZoneSel(null);
      return;
    }
    const filtered = zoneAll.filter(z => Number(z?.COWarehouse) === whCode);
    const opts: MPicking.Option[] = filtered
      .map(z => {
        const name = (z?.ZoneName ?? z?.ZoneCode ?? "").toString().trim();
        return name && z?.Code != null ? { label: name, value: String(z.Code) } : null;
      })
      .filter(Boolean) as MPicking.Option[];
    setZoneOptions(opts);
    setZoneSel(prev => (prev && opts.some(o => o.value === prev.value)) ? prev : (opts[0] ?? null));
  }, [wh, zoneAll]);

  // Lấy lại persisted UI state khi màn focus
  useFocusEffect(
    React.useCallback(() => {
      const persisted = loadState(stateKey);
      if (persisted && !restoredRef.current) {
        if (persisted.wh) setWh(persisted.wh);
        if (persisted.zoneSel) setZoneSel(persisted.zoneSel);
        if (persisted.floorSel) setFloorSel(persisted.floorSel);
        if (persisted.selected) setSelected(persisted.selected);
        if (typeof persisted.modeAuto === "boolean") setModeAuto(persisted.modeAuto);
        if (typeof persisted.locationCode === "string") setLocationCode(persisted.locationCode);
        restoredRef.current = true;
      }
      return () => { };
    }, [stateKey])
  );

  const readyToFetch = !!((floorSel || zoneSel) && wh);

  useEffect(() => {
    if (readyToFetch) fetchPickStrategy();
  }, [readyToFetch, orderCodeParam, zoneSel, floorSel]);

  // Tự lưu UI state mỗi khi thay đổi
  useEffect(() => {
    saveState(stateKey, { wh, zoneSel, floorSel, selected, modeAuto, locationCode });
  }, [stateKey, wh, zoneSel, floorSel, selected, modeAuto, locationCode]);

  // Đồng bộ lại cache nếu mở Map bằng deep link/refresh
  useEffect(() => {
    try {
      if (orderParam) {
        zustandMMKVStorage.setItem(ORDER_CACHE_KEY, JSON.stringify(orderParam));
      }
      if (orderCodeParam != null) {
        zustandMMKVStorage.setItem(ORDER_CODE_CACHE_KEY, String(orderCodeParam));
      }
    } catch { }
  }, [orderParam, orderCodeParam]);

  const footerIsAbsolute = !(isTinyW || isShortH);
  return (
    <View style={[styles.wrap, footerIsAbsolute ? { paddingBottom: 60 } : { paddingBottom: 10 }]}>
      <ScrollView contentContainerStyle={{ paddingBottom: footerIsAbsolute ? 0 : 12 }} keyboardShouldPersistTaps="handled" refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }>
     <OrderInfoSection
  orderBrief={orderBrief}
  isTinyW={isTinyW}
  goToOrder={goToOrder}
  // Tuỳ nhu cầu từng màn:
  // 1) Tắt chỉ rowLink bên trái:
  // showLeftLink={false}

  // 2) Tắt cả cụm link bên phải:
  // showRightLinks={false}

  // 3) Tắt hết link (trái + phải):
  // showLeftLink={false}
  // showRightLinks={false}
  //
  // 4) Chèn thêm gì đó ở cột phải (tuỳ chọn):
  // rightExtra={<MyBadge status="..." />}
/>
        {/* 2. Sơ đồ quầy kệ */}
        <View style={[styles.section, isTinyW && styles.sectionTiny]}>
          <View style={styles.sectionHeaderBar}>
            <Text style={[styles.sectionTitle, isTinyW && styles.sectionTitleTiny]}>2. SƠ ĐỒ QUẦY KỆ</Text>
            <View style={styles.modeSwitchRow}>
              <Radio checked={modeAuto} onPress={() => setModeAuto(true)} label="Tự động  " />
              <Radio
                checked={!modeAuto}
                onPress={async () => {
                  if (!ensureMasterReady()) return;

                  if (hasStatus23) {
                    setShowDialog(true);
                    setMessageDialog(
                      "Không thể chuyển sang Bằng tay vì có vị trí đã HOÀN TẤT (2) hoặc PICK CHƯA ĐỦ (3)."
                    );
                    return;
                  }
                  if (modeAuto) {
                    setModeAuto(false);
                    const cur = gridItems.find(
                      it => `${it.ZoneID}-${(it.LocationID ?? 0)}-${(it.OrderBy ?? 0)}` === selected
                    );
                    if (cur?.LocationCode) setLocationCode(cur.LocationCode);
                    await applyOrderStrategy(true); // auto=false → manual=true
                  }
                }}
                label="Bằng tay"
              />
            </View>
          </View>
          {/* Dropdowns */}
          <View style={styles.dropDown}>
            <View style={styles.dropDownRow} onLayout={(e) => setRowW(e.nativeEvent.layout.width)}>
              {hasWH && (
                <LabeledDropdown
                  label="Kho hàng"
                  data={whOptions}
                  value={wh?.value ?? ""}
                  onChange={setWh}
                  wPx={baseW}
                />
              )}
              {hasZone && (
                <LabeledDropdown
                  label="Khu vực (zone)"
                  data={zoneOptions}
                  value={zoneSel?.value ?? ""}
                  onChange={setZoneSel}
                  wPx={baseW}
                />
              )}
              {hasFloor && (
                <LabeledDropdown
                  label="Tầng/Lầu"
                  data={floorOptions}
                  value={floorSel?.value ?? ""}
                  onChange={setFloorSel}
                  wPx={baseW}
                />
              )}
            </View>
          </View>
          {/* Grid bins */}
          <View
            style={[styles.gridWrap, { paddingHorizontal: GRID_PADDING, flexDirection: "row", flexWrap: "wrap" }]}
            onLayout={(e) => setGridW(e.nativeEvent.layout.width)}
          >
            {/* {loadingGrid && <Text style={{ color: "#607d8b", fontStyle: "italic", marginBottom: 8 }}>Đang tải sơ đồ vị trí…</Text>}
            {!loadingGrid && displayBins.length === 0 && <Text style={{ color: "#c62828", marginBottom: 8 }}>Không có dữ liệu vị trí.</Text>} */}

            {rows.map((row, rIdx) => {
              const targetIdx = Math.min(COLS, row.length) - 1;
              const targetCell = row[targetIdx];
              const visibleRow = rIdx % 2 === 0 ? row : [...row].reverse();

              return visibleRow.map((b, cIdx) => {
                const isSelected = b.id === selected;
                const isLocked =
                  !canInteractByMaster || (Number(b?.StatusID ?? 0) === 0 && !allStatusZero);
                // const rawStatus = b?.StatusID;
                const rawStatus = Number(b?.StatusID ?? 0);
                const isStatus23 = rawStatus === 2 || rawStatus === 3;
                const isLockedForSelect =
                  !canInteractByMaster || (Number(b?.StatusID ?? 0) === 0 && !allStatusZero);
                const hasStatus = rawStatus !== null && rawStatus !== undefined;
                const status = hasStatus ? Number(rawStatus) : NaN;
                const lockedByCell = Number(b?.StatusID ?? 0) === 0;
                const lockedByMaster = !canInteractByMaster;
                const locked = lockedByCell || lockedByMaster;
                const closedBg = status === 2;
                const isPartial = status === 3;
                const isEdge = cIdx === 0 || cIdx === visibleRow.length - 1;
                const boxStyle = isSelected
                  ? styles.cellSelected
                  : closedBg
                    ? styles.cellDisabled
                    : styles.cellNormal;

                const labelStyle = [
                  isSelected
                    ? styles.cellTextSelected
                    : isPartial
                      ? { color: "#FD7676", fontWeight: "700" }
                      : closedBg
                        ? styles.cellTextDisabled
                        : styles.cellText,

                  // 2) Kích thước chữ
                  { fontSize: isTinyW ? 11 : 13 },

                  isEdge && !isSelected && !isPartial && { color: EDGE_COLOR },
                ].filter(Boolean);


                const isTarget = targetCell && b.id === targetCell.id;
                const isEvenRow = rIdx % 2 === 0;
                const icon = isTarget ? faChevronDown : isEvenRow ? faChevronRight : faChevronLeft;

                let iconColor = "#1d7a44";
                if (closedBg) iconColor = "#9aa9b1";
                else if (isSelected) iconColor = "#fff";
                else if (isTarget) iconColor = SKY;
                if (isEdge) iconColor = EDGE_COLOR;

                return (
                  <TouchableOpacity
                    key={`${b.id}-${rIdx}-${cIdx}`}
                    disabled={isLockedForSelect && !isStatus23}
                    activeOpacity={(isLockedForSelect && !isStatus23) ? 1 : 0.8}
                    onPress={async () => {
                      if (isStatus23) {
                        navToLocationFromBin(b);
                        return;
                      }
                      if (isLockedForSelect) {
                        if (!canInteractByMaster) ensureMasterReady();
                        return;
                      }
                      setSelected(b.id);
                      if (!modeAuto) setLocationCode((b.LocationCode ?? "").toString());
                      if (allStatusZero) {
                        const dto = makePickDtoFromBin(b, { strategy: !modeAuto ? true : false }); // auto=false → manual=true
                        await callUpdatePickStrategy(dto);
                      }

                    }}
                    style={[
                      styles.cellBase,
                      boxStyle,
                      { width: cellW, height: Math.max(56, cellW * 0.9), marginLeft: GAP, marginBottom: GAP },
                      isEdge && { borderWidth: 1, borderColor: EDGE_COLOR },
                    ]}
                  >
                    <Text style={labelStyle as any} numberOfLines={2}>{b.label}</Text>

                    {modeAuto && (() => {
                      const isTarget = targetCell && b.id === targetCell.id;
                      const isEvenRow = rIdx % 2 === 0;
                      const icon = isTarget ? faChevronDown : (isEvenRow ? faChevronRight : faChevronLeft);

                      const iconColor =
                        isSelected ? "#fff"
                          : isEdge ? EDGE_COLOR
                            : closedBg ? "#9aa9b1"
                              : isTarget ? SKY
                                : "#1d7a44";

                      return (
                        <View style={{ marginTop: 6 }}>
                          <FontAwesomeIcon icon={icon} size={18} color={iconColor} />
                        </View>
                      );
                    })()}


                  </TouchableOpacity>
                );
              });
            })}

            <View style={{ width: "100%" }}>
              <TouchableOpacity
                activeOpacity={noPosCount > 0 ? 0.8 : 1}
                onPress={goNoPosition}
                disabled={noPosCount <= 0}
                style={[
                  styles.noPosBox,
                  { marginLeft: GAP, marginRight: GAP },

                ]}
              >
                <Text style={[styles.noPosCount, isTinyW && styles.tiny12]}>
                  {String(noPosCount).padStart(2, "0")}
                </Text>
                <Text style={[styles.noPosText, isTinyW && styles.tiny12]} numberOfLines={1}>
                  {" "}SẢN PHẨM KHÔNG CÓ VỊ TRÍ
                </Text>
              </TouchableOpacity>
            </View>

          </View>
        </View>

        {!modeAuto && (
          <View style={[styles.manualRow, isTinyW && { marginHorizontal: 8, marginTop: 8 }]}>
            <View style={{ flex: 1 }}>
              <CCustomInput
                showSoftInputOnFocus={false}
                selectTextOnFocus={true}
                requestFocus={isFocusLocation}
                isFocus={isFocusShelfPosition}
                value={locationCode}
                onChangeValue={(v: string) => setLocationCode(v)}
                onBlurValue={(v: string) => handleGetLoctionCodeInfo(v)}
                height={isTinyW ? 60 : 62}
                showScanButton={true}
                label=""
                placeholder="Nhập hoặc quét mã vị trí"
              />
            </View>
          </View>
        )}
      </ScrollView>

      {/* Footer buttons */}
      <View style={[styles.footerBtns, !footerIsAbsolute && { position: "relative" }]}>
        <TouchableOpacity
          style={[styles.btn, styles.btnOutline]}
          onPress={handleBack}
        >
          <Text style={[styles.btnText, styles.btnTextOutline, isTinyW && styles.tiny12]}>QUAY VỀ</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.btn, styles.btnPrimary]} onPress={goNext}>
          <Text style={[styles.btnText, { color: "#fff" }, isTinyW && styles.tiny12]}>TIẾP TỤC PICK HÀNG</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const Radio = ({ checked, onPress, label }: { checked: boolean; onPress: () => void; label: string }) => (
  <TouchableOpacity style={styles.radioWrap} onPress={onPress} activeOpacity={0.7}>
    <View style={[styles.radioOuter, checked && { borderColor: GREEN }]}>{checked && <View style={styles.radioInner} />}</View>
    <Text style={[styles.radioLabel]}>{label}</Text>
  </TouchableOpacity>
);

const LabeledDropdown = ({
  label,
  data,
  value,
  onChange,
  wPx,
}: {
  label: string;
  data: MPicking.Option[];
  value: string;
  onChange: (item: MPicking.Option) => void;
  wPx: number;
}) => {
  return (
    <View style={[styles.ddField, { width: wPx }]}>
      <Text style={styles.ddLabel} numberOfLines={1}>{label}</Text>
      <Dropdown
        style={[styles.ddInput, { width: "100%" }]}
        containerStyle={styles.ddMenu}
        itemTextStyle={styles.ddItemText}
        selectedTextStyle={styles.ddValue}
        selectedTextProps={{ numberOfLines: 1, ellipsizeMode: "tail" } as any}
        placeholderStyle={styles.ddPlaceholder}
        iconStyle={styles.ddIcon}
        data={data}
        labelField="label"
        valueField="value"
        value={value}
        placeholder=" "
        maxHeight={240}
        renderRightIcon={() => <Text style={styles.ddChev}>{"\u25BE"}</Text>}
        onChange={(item: MPicking.Option) => onChange(item)}
      />
    </View>
  );
};

export default SrcPickingMap;
