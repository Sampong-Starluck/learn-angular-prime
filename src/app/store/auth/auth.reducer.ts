import { createReducer, on } from '@ngrx/store';
import {loginSuccess, logoutAction} from './auth.action';

export interface AuthState {
  user: { username: string; role: string } | null;
}

export const initialState: AuthState = {
  user: null
};

export const authReducer = createReducer(
  initialState,
  on(loginSuccess, (state, { user }) => ({ ...state, user })),
  on(logoutAction, () => initialState)
);
