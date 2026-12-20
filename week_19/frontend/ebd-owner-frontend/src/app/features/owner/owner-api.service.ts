import { Injectable, inject } from '@angular/core';
import { ApiService } from '../../core/http/api.service';
import { Row } from '../../core/http/api.models';

@Injectable({ providedIn: 'root' })
export class OwnerApiService {
  private readonly api = inject(ApiService);

  getCurrent(): Promise<Row> {
    return this.api.get<Row>('/property-owners/me');
  }

  update(id: string, body: Record<string, unknown>): Promise<unknown> {
    return this.api.send('PUT', '/property-owners/' + id, body);
  }

  submit(id: string): Promise<unknown> {
    return this.api.send('PATCH', '/property-owners/' + id + '/submit');
  }
}
