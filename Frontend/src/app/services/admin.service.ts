import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

/** Demo data, reset and export. */
@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly http = inject(HttpClient);

  /** The browser downloads the export directly from this address. */
  readonly exportUrl = '/api/export';

  loadDemoData(): Observable<{ ok: boolean }> {
    return this.http.post<{ ok: boolean }>('/api/admin/seed', {});
  }

  resetAll(confirm: string): Observable<{ ok: boolean }> {
    return this.http.post<{ ok: boolean }>('/api/admin/reset', { confirm });
  }
}
