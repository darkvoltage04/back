import { Injectable, computed, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, catchError, of, map } from 'rxjs';
import { environment } from '../../environments/environment';

export type UserRole = 'employee' | 'manager';

export interface User {
  id: string;
  username: string;
  role: UserRole;
  employeeId: string;
}

export interface LoginRequest {
  username: string;
  password: string;
  role: UserRole;
}

export interface LoginResponse {
  token: string;
  user: User;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private _currentUser = signal<User | null>(null);
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/auth`;
  private readonly TOKEN_KEY = 'auth_token';

  isAuthenticated = computed(() => !!this._currentUser());
  currentUser = this._currentUser.asReadonly();

  constructor() {
    // Check if user is already logged in
    this.loadUserFromToken();
  }

  private loadUserFromToken(): void {
    const token = this.getToken();
    if (token) {
      // Verify token with backend
      this.http.get<User>(`${this.apiUrl}/verify`).subscribe({
        next: (user) => this._currentUser.set(user),
        error: () => this.logout()
      });
    }
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  private setToken(token: string): void {
    localStorage.setItem(this.TOKEN_KEY, token);
  }

  private removeToken(): void {
    localStorage.removeItem(this.TOKEN_KEY);
  }

  login(username: string, password: string, role: UserRole): Observable<boolean> {
    const loginRequest: LoginRequest = { username, password, role };
    
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, loginRequest).pipe(
      tap(response => {
        this.setToken(response.token);
        this._currentUser.set(response.user);
      }),
      map(() => true),
      catchError(() => of(false))
    );
  }

  logout(): void {
    this.removeToken();
    this._currentUser.set(null);
    
    // Optional: notify backend about logout
    this.http.post(`${this.apiUrl}/logout`, {}).subscribe();
  }

  getCurrentEmployeeId(): string | null {
    return this._currentUser()?.employeeId || null;
  }
}
