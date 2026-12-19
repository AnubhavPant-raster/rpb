import { HttpErrorResponse, HttpParams } from '@angular/common/http';

export interface CrudOperations {

  getAll<T>(
    url: string,
    callback: (dataList: T[]) => void,
    errorCallback: (error: any) => void,
    params?: HttpParams,
    byPassExternalUrl?: boolean,
    isHisToken?: boolean
  ): void;

  getOne<T>(
    url: string,
    callback: (data: T) => void,
    errorCallback: (error: HttpErrorResponse) => void,
    params?: HttpParams,
    byPassExternalUrl?: boolean,
    isHisToken?: boolean,
    isPharmacyTokenNeeded?: boolean
  ): void;

  get<T>(
    url: string,
    callback: (data: T) => void,
    errorCallback: (error: any) => void,
    params?: HttpParams
  ): void;

  getPage<T>(
    url: string,
    callback: (data: T) => void,
    errorCallback: (error: any) => void,
    params?: HttpParams
  ): void;

  save<T>(
    url: string,
    receivedObject: T,
    callback: (data: T) => void,
    errorCallback: (error: any) => void,
    params?: HttpParams,
    byPassExternalUrl?: boolean,
    isFileUpload?: boolean,
    isHisToken?: boolean,
    isPharmacyTokenNeeded?: boolean
  ): void;
}
