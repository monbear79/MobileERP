import {RouteProp } from "@react-navigation/native";
import React from "react";

export class MScreenModel {
    name: string = '';
    component: React.FC<{ route: RouteProp<any, string>; navigation: any }> | null = null;
    children: MScreenModel[] = [];
    isDrawerShow?: boolean = true;
    icon?: string = '';
    nameDescription?: string ='';
    subTitle?:string = ''
}
