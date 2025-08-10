import {Response} from './response';

export interface BaseResponse<T> extends Response {
  results: T;
}
