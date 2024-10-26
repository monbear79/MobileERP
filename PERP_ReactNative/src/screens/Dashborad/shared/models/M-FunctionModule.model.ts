export default class MFunctionModuleModel {
    Code: number = null;
    ModuleID: number = null;
    Vietnamese: string = '';
    English: string = '';
    Japanese: string = '';
    Chinese: string = '';
    OrderBy: number = null;
    ImageSetting: string = '';
    ActivityID: number = null;
    DLLPackage: string = '';
    ListAPI: MFunctionAPIModel[]
}

export class MFunctionAPIModel{
    Code: number = null;
    Name: string = '';
    Variable: string = '';
    API: string = '';
}

