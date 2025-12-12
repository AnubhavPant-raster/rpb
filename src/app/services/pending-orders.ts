import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable,of } from 'rxjs';
import { delay } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class OrdersService {

 private baseUrl = environment.baseUrl;

  constructor(private http: HttpClient) {}

  getPendingOrders(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/getPendingOrders`);
  }

  getUploadedOrders(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/getUploadedOrders`);
  }

  searchUploadedOrders(from: string, to: string,page: number, size: number) {
    return this.http.get<any[]>(`${this.baseUrl}/getUploadedOrders`, {
      params: { fromDate: from, toDate: to ,page,
      size}
    });
  }

  searchPendingOrdersByDate(from: string, to: string,page:number,size:number) {
    return this.http.get<any[]>(`${this.baseUrl}/getPendingOrders`, {
      params: { fromDate: from, toDate: to,page:page,
        size:size
       }
    });
  }

  reUploadOrders(labNumbers: string[]):Observable<any[]> {
    const body = labNumbers.map(lab => ({ labNumber: lab }));

    return this.http.post<any[]>(`${this.baseUrl}/reUpload`, body);
  }

  getAvailableTests() {
    const url = `${this.baseUrl}/getTest`;
    console.log("Calling API:", url);
    return this.http.get<any[]>(url);
  }


  searchPendingOrdersWithTest(start: string, end: string, test: string,page:number,size:number) {
    return this.http.get<any>(`${this.baseUrl}/getPendingOrdersWithTest`, {
      params: { 
        fromDate: start, 
        toDate: end, 
        testName: test,
        page:page,
        size:size 
        
      }
    });
  }

  reUploadByTest(labNumbers: string[],params:{fromDate:string;toDate:string;testName:string}){
    const body = labNumbers.map(lab => ({ labNumber: lab }));
    return this.http.post(`${this.baseUrl}/reUpload`,body,{params});
  }

  getTestList(from:string,to:string){
    return this.http.get<any[]>(`${this.baseUrl}/getTest`,{
      params:{fromDate:from,toDate:to}
    });
  }

}
