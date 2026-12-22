export interface ApiPage<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
}

export interface ApiListParams {
  page?: number;
  pageSize?: number;
  sort?: string;
  order?: 'asc' | 'desc';
  [filter: string]: string | number | boolean | undefined;
}
