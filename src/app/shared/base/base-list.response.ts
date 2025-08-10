export interface BaseListResponse<T> extends Response {
  total?: number;
  size?: number;
  page?: number;
  totalPage?: number;
  results?: T[];
}
