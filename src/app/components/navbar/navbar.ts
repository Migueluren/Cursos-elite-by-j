import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../../services/auth';
import { ConfigService } from '../../services/config';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, MatIconModule, MatButtonModule],
  template: `
    <nav class="fixed top-0 left-0 right-0 z-50 bg-white/5 backdrop-blur-xl border-b border-white/10 dark:bg-slate-950/50 light:bg-white/80 light:border-slate-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between h-16 items-center">
          <div class="flex items-center gap-3 cursor-pointer group" routerLink="/">
            <div class="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center font-bold text-xl shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform text-white">É</div>
            <span class="font-bold text-xl tracking-tight text-white dark:text-white light:text-slate-900 group-hover:text-indigo-400 transition-colors">
              {{ config.platformName() }}
            </span>
          </div>

          <div class="hidden md:flex items-center gap-6">
            <a routerLink="/" routerLinkActive="!text-white bg-white/10 shadow-inner" [routerLinkActiveOptions]="{exact: true}" class="px-4 py-2 rounded-full text-sm font-medium text-slate-400 hover:text-white hover:bg-white/5 transition-all light:text-slate-600 light:hover:text-slate-900">Inicio</a>
            <a routerLink="/about" routerLinkActive="!text-white bg-white/10 shadow-inner" class="px-4 py-2 rounded-full text-sm font-medium text-slate-400 hover:text-white hover:bg-white/5 transition-all light:text-slate-600 light:hover:text-slate-900">Sobre Nosotros</a>
            
            @if (auth.isAuthenticated()) {
              <a routerLink="/dashboard" routerLinkActive="!text-white bg-white/10 shadow-inner" class="px-4 py-2 rounded-full text-sm font-medium text-slate-400 hover:text-white hover:bg-white/5 transition-all light:text-slate-600 light:hover:text-slate-900">Mis Cursos</a>
            }

            <div class="h-4 w-px bg-white/10 light:bg-slate-200 mx-2"></div>

            <!-- Theme Toggle -->
            <button mat-icon-button (click)="config.toggleTheme()" class="!bg-white/5 hover:!bg-white/10 dark:!text-slate-400 light:!text-slate-600 transition-all" [title]="config.theme() === 'dark' ? 'Modo Claro' : 'Modo Oscuro'">
              <mat-icon>{{ config.theme() === 'dark' ? 'light_mode' : 'dark_mode' }}</mat-icon>
            </button>

            @if (auth.isAuthenticated()) {
              <div class="flex items-center gap-3 bg-white/5 pl-4 pr-1 py-1 rounded-full border border-white/10 light:border-slate-200">
                <span class="text-xs font-bold text-slate-300 light:text-slate-700 uppercase tracking-widest">{{ auth.currentUser()?.nombre }}</span>
                <button mat-icon-button (click)="auth.logout()" class="!w-8 !h-8 !bg-white/10 hover:!bg-red-500/20 transition-colors" title="Cerrar Sesión">
                  <mat-icon class="!text-sm text-slate-400">logout</mat-icon>
                </button>
              </div>
            } @else {
              <button mat-flat-button color="primary" routerLink="/login" class="!rounded-full !px-6 shadow-xl shadow-indigo-500/20 !font-bold">
                Iniciar Sesión
              </button>
            }
          </div>

          <div class="md:hidden">
             <button mat-icon-button class="!text-slate-400" (click)="config.toggleTheme()">
                <mat-icon>{{ config.theme() === 'dark' ? 'light_mode' : 'dark_mode' }}</mat-icon>
             </button>
          </div>
        </div>
      </div>
    </nav>
  `,
  styles: `
    :host { display: block; }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Navbar {
  auth = inject(AuthService);
  config = inject(ConfigService);
}
