import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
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

  searchPendingOrdersByDate(from: string, to: string,page: number, size: number) {
    return this.http.get<any[]>(`${this.baseUrl}/getPendingOrders`, {
      params: { fromDate: from, toDate: to,page,
      size }
    });
  }

  reUploadOrders(labNumbers: string[]):Observable<any[]> {
    const body = labNumbers.map(lab => ({ labNumber: lab }));

    return this.http.post<any[]>(`${this.baseUrl}/reUpload`, body);
  }

}
