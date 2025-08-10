import { createAction, props } from '@ngrx/store';

export const loginSuccess = createAction(
  '[Auth] Login Success',
  props<{ user: { username: string; role: string } }>()
);

export const logoutAction = createAction('[Auth] Logout');
