import {
  HttpClient,
  HttpErrorResponse,
  HttpHeaders,
  HttpParams,
  HttpResponse
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import {
  Observable,
  catchError,
  map,
  throwError,
  timeout,
  firstValueFrom
} from 'rxjs';

import {
  isPresent,
  mapToHttpParams,
  processError
} from '../utils/raster-utils';
import { CrudOperations } from '../utils/crud-operations';
import { Page } from '../models/page';

@Injectable({
  providedIn: 'root'
})
export class HttpCoreApiService implements CrudOperations {

  constructor(private http: HttpClient) {}

  /* ===================== GET ALL ===================== */


  update<T>(
    url: string,
    receivedObject: T,
    callback: (data: T) => void,
    errorCallback: (error: HttpErrorResponse) => void,
    params?: HttpParams
  ): void {
    this.http.put<T>(url, JSON.stringify(receivedObject), {
      headers: this.setTokenInHeaders(),
      params
    }).subscribe({
      next: callback,
      error: err => this.handleHttpError(errorCallback, err)
    });
  }

  delete<T>(
    url: string,
    callback: () => void,
    errorCallback: (error: HttpErrorResponse) => void,
    params?: HttpParams
  ): void {
    this.http.delete(url, {
      headers: this.setTokenInHeaders(),
      params
    }).subscribe({
      next: () => callback(),
      error: err => this.handleHttpError(errorCallback, err)
    });
  }



  getAll<T>(
    url: string,
    callback: (dataList: T[]) => void,
    errorCallback: (error: any) => void,
    params?: HttpParams,
    byPassExternalUrl = false,
    isHisToken = false
  ): void {
    this.http.get<T[]>(url, {
      headers: this.setTokenInHeaders(byPassExternalUrl, false, isHisToken),
      params
    }).subscribe({
      next: callback,
      error: err => this.handleHttpError(errorCallback, err)
    });
  }

  /* ===================== GET ONE ===================== */

  getOne<T>(
    url: string,
    callback: (data: T) => void,
    errorCallback: (error: HttpErrorResponse) => void,
    params?: HttpParams,
    byPassExternalUrl = false,
    isHisToken = false,
    isPharmacyTokenNeeded = true
  ): void {
    this.http.get<T>(url, {
      headers: this.setTokenInHeaders(
        byPassExternalUrl,
        false,
        isHisToken,
        isPharmacyTokenNeeded
      ),
      params
    }).subscribe({
      next: callback,
      error: err => this.handleHttpError(errorCallback, err)
    });
  }

  /* ===================== BASIC GET ===================== */

  get<T>(
    url: string,
    callback: (data: T) => void,
    errorCallback: (error: any) => void,
    params?: HttpParams
  ): void {
    this.http.get<T>(url, {
      headers: this.setTokenInHeaders(),
      params,
      responseType: 'text' as 'json'
    }).subscribe({
      next: callback,
      error: err => this.handleHttpError(errorCallback, err)
    });
  }

  /* ===================== PAGED GET ===================== */

  getPage<T>(
    url: string,
    callback: (data: T) => void,
    errorCallback: (error: any) => void,
    params?: HttpParams
  ): void {
    this.http.get<T>(url, {
      headers: this.setTokenInHeaders(),
      params
    }).subscribe({
      next: callback,
      error: err => this.handleHttpError(errorCallback, err)
    });
  }

  /* ===================== SAVE ===================== */

  save<T>(
    url: string,
    receivedObject: T,
    callback: (data: T) => void,
    errorCallback: (error: any) => void,
    params?: HttpParams,
    byPassExternalUrl = false,
    isFileUpload = false,
    isHisToken = false,
    isPharmacyTokenNeeded = true
  ): void {
    this.http.post<T>(url, JSON.stringify(receivedObject), {
      headers: this.setTokenInHeaders(
        byPassExternalUrl,
        isFileUpload,
        isHisToken,
        isPharmacyTokenNeeded
      ),
      params
    }).pipe(
      catchError(err => throwError(() => err))
    ).subscribe({
      next: callback,
      error: err => this.handleHttpError(errorCallback, err)
    });
  }

  public saveAsFormData<T>(url: string, receivedObjectKey: string, receivedObject: T, file: File,
    callback: (data: T) => void,
    errorCallback: (error: any) => void, params?: HttpParams) {
    const formData = new FormData();
    if (receivedObjectKey && receivedObject) {
      const receivedObjAsBlob = new Blob([JSON.stringify(receivedObject)], {
        type: 'application/json',
      });
      formData.append(receivedObjectKey, receivedObjAsBlob);
    }
    if (isPresent(file)) {
      formData.append('file', file);
    }
    return this.http.post<T>(url, formData, { headers: this.setTokenInHeaders(false, true), params }).subscribe(
      (data: T) => {
        callback(data);
      },
      error => isPresent(errorCallback) ? errorCallback(error) : this.handleError(error));
  }

  /* ===================== SAVE ARRAY BUFFER ===================== */

  saveAsArrayBuffer(
    url: string,
    receivedObject: any,
    callback: (data: any) => void,
    errorCallback: (error: any) => void,
    params?: HttpParams
  ): void {
    this.http.post(url, JSON.stringify(receivedObject), {
      headers: this.setTokenInHeaders(),
      params,
      responseType: 'arraybuffer'
    }).pipe(
      catchError(err => throwError(() => err))
    ).subscribe({
      next: callback,
      error: err => this.handleHttpError(errorCallback, err)
    });
  }

  public saveAsFormDataPlain(
    url: string,
    file: File,
    callback: (data: any) => void,
    errorCallback: (error: any) => void,
    params?: HttpParams
  ) {
    const formData = new FormData();
    formData.append('file', file);

    return this.http.post(url, formData, {
        headers: this.setTokenInHeaders(false, true),
        params,
        responseType: 'text',
        observe: 'response'
      })
      .subscribe(
        (response) => callback(response),
        (error) =>
          errorCallback ? errorCallback(error) : this.handleError(error)
      );
  }

  /* ===================== TIMEOUT POST ===================== */

  timeOutInPostRequest<T>(
    url: string,
    receivedObject: T,
    callback: (data: T) => void,
    errorCallback: (error: any) => void,
    params?: HttpParams,
    byPassExternalUrl = false,
    isFileUpload = false,
    isHisToken = false,
    isPharmacyTokenNeeded = true,
    timeOutInMilliSeconds = 30000
  ): void {
    this.http.post<T>(url, JSON.stringify(receivedObject), {
      headers: this.setTokenInHeaders(
        byPassExternalUrl,
        isFileUpload,
        isHisToken,
        isPharmacyTokenNeeded
      ),
      params
    }).pipe(
      timeout(timeOutInMilliSeconds),
      catchError(err => throwError(() => err))
    ).subscribe({
      next: callback,
      error: err => this.handleHttpError(errorCallback, err)
    });
  }

  /* ===================== FORM DATA ===================== */

  updateAsFormData<T>(
    url: string,
    receivedObjectKey: string,
    receivedObject: T,
    file: File,
    callback: (data: T) => void,
    errorCallback: (error: any) => void,
    params?: HttpParams
  ): void {
    const formData = new FormData();

    if (receivedObjectKey && receivedObject) {
      formData.append(
        receivedObjectKey,
        new Blob([JSON.stringify(receivedObject)], { type: 'application/json' })
      );
    }

    if (isPresent(file)) {
      formData.append('file', file);
    }

    this.http.put<T>(url, formData, {
      headers: this.setTokenInHeaders(false, true),
      params
    }).subscribe({
      next: callback,
      error: err =>
        isPresent(errorCallback) ? errorCallback(err) : this.handleError(err)
    });
  }

  /* ===================== ASYNC FETCH ===================== */

  async fetchAsyncData(
    url: string,
    params: HttpParams
  ): Promise<any> {
    return firstValueFrom(
      this.http.get(url, {
        headers: this.setTokenInHeaders(),
        params
      })
    );
  }

  /* ===================== SEARCH ===================== */

  searchPaginationTypedDetails(
    baseUrl: string,
    mapParam: Map<string, string>,
    responseType: 'json' | 'blob' = 'json',
    byPassExternalUrl = false,
    isHmsDesktop = false
  ): Observable<any> {
    return this.http.get<any>(baseUrl, {
      observe: 'response',
      headers: this.setTokenInHeaders(byPassExternalUrl),
      params: mapToHttpParams(mapParam),
      responseType: responseType as 'json'
    }).pipe(
      map(res =>
        responseType === 'blob'
          ? res
          : !isHmsDesktop
            ? (res.body as Page)?.content
            : res.body?.data
      ),
      catchError(err => throwError(() => err))
    );
  }

  /* ===================== HEADERS ===================== */

  setTokenInHeaders(
    byPassExternalUrl = false,
    isFileUpload = false,
    isHisToken = false,
    isPharmacyTokenNeeded = true,
    isOnePayToken = false
  ): HttpHeaders {
    let headers = new HttpHeaders();

    if (!byPassExternalUrl && !isFileUpload) {
      headers = headers.set('Content-Type', 'application/json');
    }

    if (isHisToken) {
      const token = localStorage.getItem('hisToken');
      if (token) headers = headers.set('token', token);
    }

    if (isOnePayToken) {
      const token = localStorage.getItem('onePayToken');
      if (token) headers = headers.set('token', token);
    }

    if (!byPassExternalUrl && isPharmacyTokenNeeded && !isHisToken) {
      const token = localStorage.getItem('token');
      if (token) headers = headers.set('token', token);
    }

    const oauth = localStorage.getItem('oauthToken');
    if (oauth) {
      headers = headers.set('Authorization', `Bearer ${oauth}`);
    }

    return headers;
  }

  /* ===================== BLOB ===================== */

  getBlobResponse(
    url: string,
    callback: (data: HttpResponse<Blob>) => void,
    errorCallback: (error: any) => void,
    params?: HttpParams
  ): void {
    this.http.get(url, {
      headers: this.setTokenInHeaders(),
      params,
      responseType: 'blob',
      observe: 'response'
    }).subscribe({
      next: callback,
      error: err => this.handleHttpError(errorCallback, err)
    });
  }

  /* ===================== UTIL ===================== */

  getUserId(): string {
    return localStorage.getItem('userId') ?? '';
  }

  handleError(error: any): void {
    processError(error);
  }

  private handleHttpError(
    callback: any,
    error: HttpErrorResponse
  ): void {
    if (callback) {
      callback(error);
    } else {
      this.handleError(error);
    }
  }
}
