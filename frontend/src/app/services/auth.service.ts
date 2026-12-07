
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {
  Observable,
  tap,
  BehaviorSubject,
  switchMap,
  of,
  catchError,
  throwError
} from 'rxjs';

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
}

export interface RegisterResponse {
  message: string;
  userId: string;
  fullName: string;
  email: string;
  role: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  tokenType: string;
  accessToken: string;
  expiresIn: number;
  refreshToken?: string;
}

export interface UserProfile {
  message: string;
  email: string | null;
  isAdmin: boolean;
  roles: string[];
  claims?: {
    type: string;
    value: string;
  }[];
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private apiUrl = 'http://localhost:5051/api/auth';
  private identityUrl = 'http://localhost:5051';

  private currentUserSubject =
    new BehaviorSubject<UserProfile | null>(null);

  currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient) {}

  // REGISTRATION
  register(data: RegisterRequest): Observable<RegisterResponse> {
    return this.http.post<RegisterResponse>(
      `${this.apiUrl}/register`,
      data
    );
  }

  // LOGIN AND RETRIEVE USER PROFILE
  login(data: LoginRequest): Observable<UserProfile> {

    return this.http.post<LoginResponse>(
      `${this.identityUrl}/login?useCookies=false`,
      data
    ).pipe(

      tap(response => {
        sessionStorage.setItem(
          'stylehub-access-token',
          response.accessToken
        );
      }),

      switchMap(() => this.getCurrentUser()),

      catchError(error => {
        this.logout();
        return throwError(() => error);
      })

    );
  }

  // GET ACCESS TOKEN
  getToken(): string | null {
    if (typeof sessionStorage === 'undefined') {
      return null;
    }

    return sessionStorage.getItem('stylehub-access-token');
  }

  // CHECK LOGIN STATUS
  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  // GET CURRENT USER AND ROLES
  getCurrentUser(): Observable<UserProfile> {

    return this.http.get<UserProfile>(
      'http://localhost:5051/api/test-auth/protected'
    ).pipe(
      tap(user => {
        this.currentUserSubject.next(user);
      })
    );
  }

  // RESTORE USER PROFILE AFTER PAGE REFRESH
  ensureUserLoaded(): Observable<UserProfile | null> {

    if (!this.isLoggedIn()) {
      return of(null);
    }

    const currentUser = this.currentUserSubject.value;

    if (currentUser) {
      return of(currentUser);
    }

    return this.getCurrentUser().pipe(
      catchError(() => {
        this.logout();
        return of(null);
      })
    );
  }

  // CHECK ADMIN ROLE
  isAdmin(): boolean {
    return this.currentUserSubject.value?.isAdmin === true;
  }

  // CHECK SPECIFIC ROLE
  hasRole(role: string): boolean {
    return this.currentUserSubject.value?.roles
      ?.includes(role) ?? false;
  }

  // GET CURRENT USER VALUE
  getCurrentUserValue(): UserProfile | null {
    return this.currentUserSubject.value;
  }

  // LOGOUT
  logout(): void {

    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem('stylehub-access-token');
    }

    this.currentUserSubject.next(null);
  }
}
