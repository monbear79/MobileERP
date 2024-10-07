import React from "react";

export class MScreenModel {
    name: string = '';
    component: React.FC | null = null;
    children: MScreenModel[] = [];
    isDrawerShow?: boolean = true;
    icon?: string = '';
    nameDescription?: string ='';
    subTitle?:string = ''
}
