import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private api = 'http://localhost:3000/api';

  constructor(private http: HttpClient) {}

  login(data: { email: string; password: string }) {
    return this.http.post(`${this.api}/login`, data);
  }

  logout() {
    sessionStorage.removeItem('user');
  }

  getUser() {
    return JSON.parse(sessionStorage.getItem('user') || 'null');
  }

  isLoggedIn() {
    return !!sessionStorage.getItem('user');
  }
}