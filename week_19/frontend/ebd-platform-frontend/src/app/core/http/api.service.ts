import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly basePath = '/api/v1';

  get<T>(path: string): Promise<T> {
    return firstValueFrom(this.http.get<T>(this.basePath + path));
  }

  send<T>(method: string, path: string, body: unknown = null): Promise<T> {
    return firstValueFrom(this.http.request<T>(method, this.basePath + path, { body }));
  }
}
