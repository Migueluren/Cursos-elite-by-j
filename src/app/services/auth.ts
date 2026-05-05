import { Injectable, signal, inject } from '@angular/core';
import { Router } from '@angular/router';
import { User } from '../models/types';

type LoginResponse =
  | { success: true; role: 'admin' | 'user' }
  | { success: false; message: string };

const VALID_USERS: Array<User & { password: string }> = [
  {
    id: 1,
    nombre: 'Admin J',
    email: 'jendyeusebio52.eusebio@cursoselitebyj.admin',
    password: '2009.2.28',
    role: 'admin'
  }
];

const INACTIVITY_TIME_MS = 5 * 60 * 1000;

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private router = inject(Router);

  currentUser = signal<User | null>(null);
  isAuthenticated = signal<boolean>(false);

  private inactivityTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    this.checkSession();
    this.setupInactivityListener();
  }

  login(email: string, password: string): LoginResponse {
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedPassword = password.trim();
    if (!normalizedEmail || !normalizedPassword) {
      return { success: false, message: 'Todos los campos son obligatorios' };
    }

    const adminUser = VALID_USERS.find(
      user => user.email === normalizedEmail && user.password === normalizedPassword
    );

    if (adminUser) {
      const user: User = {
        id: adminUser.id,
        nombre: adminUser.nombre,
        email: adminUser.email,
        role: adminUser.role
      };

      this.saveSession(user);

      return { success: true, role: user.role ?? 'user' };
    }

    const user: User = {
      id: this.createUserId(normalizedEmail),
      nombre: this.createUserName(normalizedEmail),
      email: normalizedEmail,
      role: 'user'
    };

    this.saveSession(user);

    return { success: true, role: 'user' };
  }

  logout() {
    this.clearInactivityTimer();
    sessionStorage.removeItem('user');
    sessionStorage.removeItem('token');
    this.currentUser.set(null);
    this.isAuthenticated.set(false);
    this.router.navigate(['/login']);
  }

  isAdmin(): boolean {
    return this.currentUser()?.role === 'admin';
  }

  isLoggedIn(): boolean {
    return this.isAuthenticated();
  }

  getToken(): string | null {
    return sessionStorage.getItem('token');
  }

  private saveSession(user: User) {
    sessionStorage.setItem('user', JSON.stringify(user));
    sessionStorage.setItem('token', 'fake-token');

    this.currentUser.set(user);
    this.isAuthenticated.set(true);
    this.resetTimer();
  }

  private checkSession() {
    const savedUser = sessionStorage.getItem('user');

    if (savedUser) {
      const user = JSON.parse(savedUser) as User;
      this.currentUser.set(user);
      this.isAuthenticated.set(true);
      this.resetTimer();
    }
  }

  private setupInactivityListener() {
    window.addEventListener('mousemove', () => this.resetTimer());
    window.addEventListener('keydown', () => this.resetTimer());
    window.addEventListener('click', () => this.resetTimer());
    window.addEventListener('scroll', () => this.resetTimer());
    window.addEventListener('touchstart', () => this.resetTimer());
  }

  private resetTimer() {
    this.clearInactivityTimer();

    if (!this.isAuthenticated()) {
      return;
    }

    this.inactivityTimer = setTimeout(() => {
      window.dispatchEvent(new CustomEvent('sessionClosingByInactivity'));
      this.logout();
      alert('Sesion cerrada por inactividad');
    }, INACTIVITY_TIME_MS);
  }

  private clearInactivityTimer() {
    if (this.inactivityTimer) {
      clearTimeout(this.inactivityTimer);
      this.inactivityTimer = null;
    }
  }

  private createUserId(email: string): number {
    let hash = 0;

    for (const char of email) {
      hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
    }

    return Math.max(2, hash);
  }

  private createUserName(email: string): string {
    const name = email.split('@')[0] || 'Estudiante';
    return name
      .split(/[._-]+/)
      .filter(Boolean)
      .map(part => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ') || 'Estudiante';
  }
}
