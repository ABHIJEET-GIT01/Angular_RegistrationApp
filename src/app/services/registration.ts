import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { RegistrationModel, ApiResponse, PaginationData } from '../models/registration';

@Injectable({
  providedIn: 'root'
})
export class RegistrationService {
  private apiUrl = 'https://localhost:7278/api/home';

  constructor(private http: HttpClient) { }

  createRegistration(data: RegistrationModel): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.apiUrl}/CreateRegistration`, data);
  }

  getAllRegistrations(page: number = 1, pageSize: number = 10): Observable<PaginationData> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());
    return this.http.get<PaginationData>(`${this.apiUrl}/GetAllRegistrations`, { params });
  }

  getRegistrationById(id: number): Observable<RegistrationModel> {
    return this.http.get<RegistrationModel>(`${this.apiUrl}/GetRegistrationById/${id}`);
  }

  updateRegistration(id:number, data: RegistrationModel): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.apiUrl}/UpdateRegistration/${id}`, data);
  }

  deleteRegistration(id: number): Observable<ApiResponse> {
    return this.http.delete<ApiResponse>(`${this.apiUrl}/DeleteRegistration/${id}`);
  }
}