import { Injectable, signal } from '@angular/core';
import { Store } from '@ngrx/store';
import { AuthState } from '../../store/auth/auth.reducer';
import {loginSuccess, logoutAction} from '../../store/auth/auth.action';
import { ApiService } from './api.service';
import { from, Observable, shareReplay, switchMap, tap } from 'rxjs';
import { LoginResponse } from '../../shared/dto/response/LoginResponse';
import { IdleService } from './idle.service';
import { AesUtil } from '../../shared/util/aes.util';
import {BaseResponse} from '../../shared/base/base.response';
import {LoginRequest} from '../../shared/dto/request/LoginRequest';
// import { User } from '../../shared/models/user.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  // ✅ Signal for login state
  private _isLoggedIn = signal(false);
  isLoggedIn = this._isLoggedIn.asReadonly();

  loginData: LoginRequest = {
    username: '',
    password: ''
  };

  private aes = AesUtil();

  // ✅ Cache for login and user info
  private loginRequest$?: Observable<BaseResponse<LoginResponse>>;
  // private userRequest$?: Observable<User>;

  constructor(
    private store: Store<{ auth: AuthState }>,
    private api: ApiService,
    private idleService: IdleService
  ) {
    const token = localStorage.getItem('access_token');
    this._isLoggedIn.set(!!token && !this.isTokenExpired());
  }

  // ✅ Login with password encryption & caching
  login(username: string, password: string): Observable<BaseResponse<LoginResponse>> {
    if (!this.loginRequest$) {
      this.loginRequest$ = from(this.aes.encrypt(password)).pipe(
        switchMap(encPassword => {
          this.loginData = {
            username,
            password: encPassword
          };
          return this.api.post<BaseResponse<LoginResponse>>(
            '/v1/api/web/auth/login',
            this.loginData
          );
        }),
        tap(async (res) => {
          const { token, expireIn } = res.results;
          localStorage.setItem('access_token', token);
          localStorage.setItem('expire_in', expireIn.toString());
          this.store.dispatch(loginSuccess({ user: {username: username, role: 'admin'} }));
          this._isLoggedIn.set(true);

          // Optional: store encrypted login data for refresh
          localStorage.setItem('enc_data', await this.aes.encrypt(JSON.stringify(this.loginData)));
        }),
        shareReplay(1) // ✅ cache for multiple subscribers
      );
    }
    return this.loginRequest$;
  }

  // ✅ Fetch user info once per session
  // getUser(): Observable<User> {
  //   if (!this.userRequest$) {
  //     this.userRequest$ = this.api.get<User>('/v1/api/web/auth/me').pipe(
  //       tap(() => this._isLoggedIn.set(true)),
  //       shareReplay(1) // ✅ cache result
  //     );
  //   }
  //   return this.userRequest$;
  // }

  // ✅ Logout
  logout() {
    this._isLoggedIn.set(false);
    this.loginRequest$ = undefined;
    // this.userRequest$ = undefined;
    localStorage.removeItem('access_token');
    localStorage.removeItem('expire_in');
    this.store.dispatch(logoutAction());
  }

  // ✅ Token helpers
  getToken(): string | null {
    return localStorage.getItem('access_token');
  }

  isTokenExpired(): boolean {
    const expireIn = localStorage.getItem('expire_in');
    if (!expireIn) return true;
    return Date.now() > parseInt(expireIn, 10);
  }

  isTokenNearExpiry(minutes = 2): boolean {
    const expireIn = localStorage.getItem('expire_in');
    if (!expireIn) return true;
    const expireTime = parseInt(expireIn, 10);
    return expireTime - Date.now() <= minutes * 60 * 1000;
  }

  refreshToken() {
    const encPayload = localStorage.getItem('enc_data');
    if (!encPayload) {
      throw new Error('No stored encrypted login payload');
    }

    return from(this.aes.decrypt(encPayload)).pipe(
      switchMap((reqString) => {
        const loginData = JSON.parse(reqString) as LoginRequest;
        return this.api.post<BaseResponse<LoginResponse>>(
          '/v1/api/web/auth/login',
          loginData
        );
      }),
      tap((res) => {
        const { token, expireIn } = res.results;
        localStorage.setItem('access_token', token);
        localStorage.setItem('expire_in', expireIn.toString());
        this._isLoggedIn.set(true);
      })
    );
  }

  // ✅ Idle state
  getIdleState() {
    return this.idleService.getIdleState();
  }
}
