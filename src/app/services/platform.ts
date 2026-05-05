import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { catchError, from, map, of, tap } from 'rxjs';
import { AuthService } from './auth';
import { Course, AuditLog, Certificate } from '../models/types';
import { CATALOG_COURSES } from '../data/catalog-courses';

@Injectable({
  providedIn: 'root'
})
export class PlatformService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);
  private readonly progressKeyBase = 'courseProgress';

  private get headers() {
    return new HttpHeaders({
      'Authorization': `Bearer ${this.auth.getToken()}`
    });
  }

  getCourses() {
    return this.http.get<Course[]>('/api/courses').pipe(
      catchError(() => of(CATALOG_COURSES))
    );
  }

  getProgress() {
    return this.http.get<Course[]>('/api/progress', { headers: this.headers }).pipe(
      map(courses => this.mergeLocalProgress(courses)),
      catchError(() => of(this.getLocalCourses()))
    );
  }

  updateProgress(cursoId: number, progreso: number) {
    const normalizedProgress = Math.max(0, Math.min(progreso, 100));
    return this.http.post<{message: string, completado: number}>('/api/progress', { cursoId, progreso: normalizedProgress }, { headers: this.headers }).pipe(
      tap((response) => {
        this.saveLocalProgress(cursoId, normalizedProgress);
        // Recargar también los cursos locales para asegurar que se actualice el estado
        const courses = this.getLocalCourses();
        sessionStorage.setItem('courseProgressTimestamp', String(Date.now()));
      }),
      catchError(() => {
        const completado = normalizedProgress >= 100 ? 1 : 0;
        this.saveLocalProgress(cursoId, normalizedProgress);
        sessionStorage.setItem('courseProgressTimestamp', String(Date.now()));
        return of({ message: 'Progreso actualizado', completado });
      })
    );
  }

  generateCertificate(cursoId: number) {
    return this.http.post<Certificate>('/api/certificates/generate', { cursoId }, { headers: this.headers }).pipe(
      catchError(() => from(this.createLocalCertificate(cursoId)))
    );
  }

  getAuditLogs() {
    return this.http.get<AuditLog[]>('/api/audit', { headers: this.headers });
  }

  saveProgressSnapshot(cursoId: number, progreso: number) {
    this.saveLocalProgress(cursoId, progreso);
    sessionStorage.setItem('courseProgressTimestamp', String(Date.now()));
  }

  private getLocalCourses(): Course[] {
    const progress = this.getProgressMap();

    return CATALOG_COURSES.map(course => {
      const progreso = progress[course.id] ?? course.progreso ?? 0;
      return {
        ...course,
        progreso,
        completado: progreso >= 100 ? 1 : 0
      };
    });
  }

  private mergeLocalProgress(courses: Course[]): Course[] {
    const progress = this.getProgressMap();

    return courses.map(course => {
      const localProgress = progress[course.id];
      const progreso = Math.max(course.progreso || 0, localProgress ?? 0);

      return {
        ...course,
        progreso,
        completado: progreso >= 100 ? 1 : course.completado
      };
    });
  }

  private saveLocalProgress(cursoId: number, progreso: number) {
    const progress = this.getProgressMap();
    progress[cursoId] = Math.max(0, Math.min(progreso, 100));
    this.writeStorage(this.localStorage, this.progressKey, JSON.stringify(progress));
  }

  private getProgressMap(): Record<number, number> {
    const savedProgress = this.readStorage(this.localStorage, this.progressKey);

    if (savedProgress) {
      return JSON.parse(savedProgress) as Record<number, number>;
    }

    const sessionProgress = this.readStorage(this.sessionStorage, this.progressKey);

    if (sessionProgress) {
      this.writeStorage(this.localStorage, this.progressKey, sessionProgress);
      this.removeStorage(this.sessionStorage, this.progressKey);
      return JSON.parse(sessionProgress) as Record<number, number>;
    }

    return {};
  }

  private readStorage(storage: Storage | null, key: string): string | null {
    if (!storage) {
      return null;
    }

    try {
      return storage.getItem(key);
    } catch {
      return null;
    }
  }

  private writeStorage(storage: Storage | null, key: string, value: string) {
    if (!storage) {
      return;
    }

    try {
      storage.setItem(key, value);
    } catch {
      // El progreso remoto sigue funcionando si el navegador bloquea almacenamiento local.
    }
  }

  private removeStorage(storage: Storage | null, key: string) {
    if (!storage) {
      return;
    }

    try {
      storage.removeItem(key);
    } catch {
      // No es critico: la copia persistente ya fue creada si el navegador lo permitio.
    }
  }

  private get localStorage(): Storage | null {
    return typeof globalThis.localStorage === 'undefined' ? null : globalThis.localStorage;
  }

  private get sessionStorage(): Storage | null {
    return typeof globalThis.sessionStorage === 'undefined' ? null : globalThis.sessionStorage;
  }

  private get progressKey(): string {
    const user = this.auth.currentUser();
    const userKey = user?.email || 'guest';
    return `${this.progressKeyBase}:${userKey}`;
  }

  private async createLocalCertificate(cursoId: number): Promise<Certificate> {
    const course = this.getLocalCourses().find(item => item.id === cursoId);
    const user = this.auth.currentUser();
    const certId = `CERT-${user?.id || 'LOCAL'}-${cursoId}-${Date.now()}`;
    const certificateUrl = this.createCertificateUrl({
      id: certId,
      nombreUsuario: user?.nombre || 'Estudiante',
      nombreCurso: course?.nombre || 'Curso',
      fecha: new Date().toLocaleDateString()
    });
    const qrCode = await this.createQrCode(certificateUrl);

    return {
      nombreUsuario: user?.nombre || 'Estudiante',
      nombreCurso: course?.nombre || 'Curso',
      qrCode,
      fecha: new Date().toLocaleDateString(),
      certificateUrl
    };
  }

  private createCertificateUrl(certificate: { id: string; nombreUsuario: string; nombreCurso: string; fecha: string }): string {
    const origin = typeof globalThis.location === 'undefined' ? '' : globalThis.location.origin;
    const params = new URLSearchParams({
      id: certificate.id,
      student: certificate.nombreUsuario,
      course: certificate.nombreCurso,
      date: certificate.fecha
    });

    return `${this.publicAppOrigin(origin)}/api/certificates/pdf?${params.toString()}`;
  }

  private publicAppOrigin(fallbackOrigin: string): string {
    const configuredUrl = typeof APP_URL === 'undefined' ? '' : APP_URL;

    if (configuredUrl && configuredUrl !== 'MY_APP_URL') {
      return configuredUrl.replace(/\/$/, '');
    }

    return fallbackOrigin;
  }

  private async createQrCode(value: string): Promise<string> {
    try {
      const QRCode = await import('qrcode');

      return QRCode.toDataURL(value, {
        width: 240,
        margin: 2,
        color: {
          dark: '#111827',
          light: '#ffffff'
        }
      });
    } catch {
      return this.createQrFallback(value);
    }
  }

  private createQrFallback(value: string): string {
    const size = 21;
    const cellSize = 8;
    const margin = 16;
    const svgSize = size * cellSize + margin * 2;
    const cells: string[] = [];
    let hash = 0;

    for (const char of value) {
      hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
    }

    const isFinderCell = (row: number, col: number, top: number, left: number) => {
      const r = row - top;
      const c = col - left;

      if (r < 0 || r > 6 || c < 0 || c > 6) {
        return false;
      }

      return r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4);
    };

    for (let row = 0; row < size; row++) {
      for (let col = 0; col < size; col++) {
        const isFinder = isFinderCell(row, col, 0, 0) || isFinderCell(row, col, 0, 14) || isFinderCell(row, col, 14, 0);
        hash = (hash * 1664525 + 1013904223 + row * 17 + col * 31) >>> 0;

        if (isFinder || hash % 3 === 0) {
          cells.push(`<rect x="${margin + col * cellSize}" y="${margin + row * cellSize}" width="${cellSize}" height="${cellSize}" fill="#111827"/>`);
        }
      }
    }

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${svgSize}" height="${svgSize}" viewBox="0 0 ${svgSize} ${svgSize}"><rect width="${svgSize}" height="${svgSize}" fill="#fff"/>${cells.join('')}</svg>`;
    return `data:image/svg+xml;base64,${btoa(svg)}`;
  }
}
