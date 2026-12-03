export type ListStatus = 'all' | 'active' | 'archive';

export interface ApiSuccessEnvelope<T> {
  code: 'success';
  message: string;
  payload: T;
}

export interface ApiErrorEnvelope {
  code: string;
  message: string;
  errors?: string[];
}

export interface PaginatedResponse<T> {
  limit: number;
  offset: number;
  count: number;
  results: T[];
  prevQuery?: string | null;
  nextQuery?: string | null;
}

export interface PaginationParams {
  search?: string;
  limit?: number;
  offset?: number;
  status?: ListStatus;
}
