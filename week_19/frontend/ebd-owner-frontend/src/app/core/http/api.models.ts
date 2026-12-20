export interface Page<T> {
  items: T[];
  totalPages: number;
  totalElements: number;
  page: number;
  size: number;
}

export type Row = Record<string, unknown> & { id: string };
