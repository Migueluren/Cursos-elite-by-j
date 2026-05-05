import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { ConfigService } from '../../services/config';

@Component({
  selector: 'app-footer',
  imports: [RouterLink, MatIconModule],
  template: `
    <footer class="mt-20 border-t border-white/10 pt-16 pb-8 bg-slate-950/50 backdrop-blur-md light:bg-slate-100 light:border-slate-200 transition-colors">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          <!-- Brading & Slogan -->
          <div class="space-y-6">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center font-bold text-xl shadow-lg shadow-indigo-500/20 text-white">É</div>
              <span class="font-bold text-xl tracking-tight text-white light:text-slate-900">{{ config.platformName() }}</span>
            </div>
            <p class="text-indigo-400 font-medium tracking-wide">Formación moderna para el mundo real</p>
            <p class="text-slate-400 light:text-slate-600 leading-relaxed max-w-sm">
              En {{ config.platformName() }} ofrecemos formación práctica y accesible para ayudarte a crecer profesionalmente y alcanzar tus metas.
            </p>
            <!-- Redes Sociales -->
            <div class="flex items-center gap-4 pt-4">
              <a href="https://www.tiktok.com/@cursoselitebyj" target="_blank" class="w-10 h-10 bg-white/5 hover:bg-slate-800 rounded-full flex items-center justify-center text-slate-400 hover:text-white transition-all border border-white/10" aria-label="TikTok">
                <svg viewBox="0 0 24 24" fill="currentColor" class="w-5 h-5"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.17-2.89-.6-4.13-1.47-.29-.2-.56-.44-.81-.7-.03 3.53.01 7.06-.01 10.59-.06 2.04-.76 4.16-2.45 5.29-1.63 1.17-3.95 1.34-5.83.67-2.6-1.12-4.1-4.11-3.6-6.85.25-2.02 1.57-3.88 3.55-4.49 1.13-.39 2.37-.36 3.5-.1v4.18c-1-.22-2.1-.11-2.95.48-.96.65-1.39 1.83-1.17 2.94.12.9.75 1.71 1.6 2.01.99.37 2.15.22 2.9-.53.71-.78.89-1.9.89-2.91-.01-4.73-.01-9.46-.01-14.19-.01-1.02.01-2.05-.02-3.11z"/></svg>
              </a>
              <a href="https://www.instagram.com/cursoselitebyj" target="_blank" class="w-10 h-10 bg-white/5 hover:bg-pink-600/20 hover:text-pink-500 rounded-full flex items-center justify-center text-slate-400 transition-all border border-white/10" aria-label="Instagram">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
              </a>
              <a href="https://www.facebook.com/cursoselitebyj" target="_blank" class="w-10 h-10 bg-white/5 hover:bg-blue-600/20 hover:text-blue-500 rounded-full flex items-center justify-center text-slate-400 transition-all border border-white/10" aria-label="Facebook">
                <svg viewBox="0 0 24 24" fill="currentColor" class="w-5 h-5"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg>
              </a>
            </div>
           </div>

          <!-- Navegación -->
          <div class="space-y-6">
            <h3 class="text-white light:text-slate-900 font-bold uppercase tracking-widest text-sm">Navegación</h3>
            <ul class="space-y-4">
              <li><a routerLink="/" class="text-slate-400 light:text-slate-600 hover:text-indigo-400 transition-colors">Inicio</a></li>
              <li><a routerLink="/about" class="text-slate-400 light:text-slate-600 hover:text-indigo-400 transition-colors">Sobre Nosotros</a></li>
            </ul>
          </div>

          <!-- Contacto -->
          <div class="space-y-6">
            <h3 class="text-white light:text-slate-900 font-bold uppercase tracking-widest text-sm">Contacto</h3>
            <div class="space-y-4 text-slate-400 light:text-slate-600">
              <p class="flex items-start gap-3">
                <mat-icon class="!text-indigo-400 !text-sm mt-1">location_on</mat-icon>
                <span>Ave. Presidente Hugo Chávez Frías<br>Santo Domingo Este 11906</span>
              </p>
              <p class="flex items-center gap-3">
                <mat-icon class="!text-indigo-400 !text-sm">phone</mat-icon>
                <span>(809) 596-7955</span>
              </p>
              <p class="flex items-center gap-3">
                <mat-icon class="!text-indigo-400 !text-sm">mail</mat-icon>
                <span>info&#64;cepva.edu.do</span>
              </p>
            </div>
          </div>

          <!-- Ubicacion -->
          <div class="space-y-6">
            <div class="flex items-center justify-between gap-3">
              <h3 class="text-white light:text-slate-900 font-bold uppercase tracking-widest text-sm">Ubicacion</h3>
              <a
                href="https://www.google.com/maps/search/?api=1&query=Ave.%20Presidente%20Hugo%20Ch%C3%A1vez%20Fr%C3%ADas%2C%20Santo%20Domingo%20Este%2011906"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-widest text-indigo-400 hover:text-white transition-colors"
              >
                Abrir
                <mat-icon class="!text-base !w-4 !h-4">open_in_new</mat-icon>
              </a>
            </div>

            <div class="rounded-xl overflow-hidden border border-white/10 bg-slate-900 shadow-lg shadow-black/20">
              <iframe
                title="Mapa de Cursos Elite by J"
                class="w-full h-48"
                loading="lazy"
                referrerpolicy="no-referrer-when-downgrade"
                src="https://maps.google.com/maps?q=Ave.%20Presidente%20Hugo%20Ch%C3%A1vez%20Fr%C3%ADas%2C%20Santo%20Domingo%20Este%2011906&t=&z=15&ie=UTF8&iwloc=&output=embed"
              ></iframe>
            </div>
          </div>
        </div>

        <div class="pt-8 border-t border-white/5 light:border-slate-200 text-center">
          <p class="text-slate-500 light:text-slate-400 text-sm">
            &copy; 2026 {{ config.platformName() }}. Todos los derechos reservados.
          </p>
        </div>
      </div>
    </footer>
  `,
  styles: []
})
export class Footer {
  config = inject(ConfigService);
}
