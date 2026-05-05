import { Component, inject, signal } from '@angular/core';
import { ConfigService } from '../../services/config';
import { MatIconModule } from '@angular/material/icon';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [MatIconModule, ReactiveFormsModule],
  template: `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
      <div class="text-center mb-16">
        <h1 class="text-4xl md:text-6xl font-bold tracking-tight text-white light:text-slate-900 mb-6 font-sans">
          Ponte en <span class="text-indigo-500">Contacto</span>
        </h1>
        <p class="text-xl text-slate-400 light:text-slate-600 max-w-3xl mx-auto">
          ¿Tienes dudas o necesitas información adicional? Estamos aquí para ayudarte.
        </p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-16">
        <!-- Contact Info -->
        <div class="space-y-12">
          <div class="frosted-glass p-10 rounded-[2.5rem] border border-white/10 space-y-8">
            <h2 class="text-2xl font-bold text-white light:text-slate-900">Nuestras Oficinas</h2>
            
            <div class="space-y-6">
              <div class="flex gap-6">
                <div class="w-12 h-12 bg-indigo-600/20 rounded-2xl flex items-center justify-center flex-shrink-0">
                  <mat-icon class="text-indigo-400">location_on</mat-icon>
                </div>
                <div>
                  <h3 class="text-white light:text-slate-900 font-bold mb-1">Dirección Principal</h3>
                  <p class="text-slate-400 light:text-slate-600">Ave. Presidente Hugo Chávez Frías, Santo Domingo Este 11906</p>
                </div>
              </div>

              <div class="flex gap-6">
                <div class="w-12 h-12 bg-indigo-600/20 rounded-2xl flex items-center justify-center flex-shrink-0">
                  <mat-icon class="text-indigo-400">phone</mat-icon>
                </div>
                <div>
                  <h3 class="text-white light:text-slate-900 font-bold mb-1">Teléfonos</h3>
                  <p class="text-slate-400 light:text-slate-600">(809) 596-7955</p>
                </div>
              </div>

              <div class="flex gap-6">
                <div class="w-12 h-12 bg-indigo-600/20 rounded-2xl flex items-center justify-center flex-shrink-0">
                  <mat-icon class="text-indigo-400">email</mat-icon>
                </div>
                <div>
                  <h3 class="text-white light:text-slate-900 font-bold mb-1">Correo Electrónico</h3>
                  <p class="text-slate-400 light:text-slate-600">info&#64;cepva.edu.do</p>
                </div>
              </div>
            </div>

            <!-- Redes Sociales -->
            <div class="pt-10 border-t border-white/5 space-y-6">
              <h3 class="text-white light:text-slate-900 font-bold">Síguenos en nuestras redes sociales</h3>
              <div class="flex items-center gap-4">
                <a href="https://www.tiktok.com/@cursoselitebyj" target="_blank" class="w-12 h-12 bg-white/5 hover:bg-slate-800 rounded-2xl flex items-center justify-center text-slate-400 hover:text-white transition-all border border-white/10" aria-label="TikTok">
                  <svg viewBox="0 0 24 24" fill="currentColor" class="w-6 h-6"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.17-2.89-.6-4.13-1.47-.29-.2-.56-.44-.81-.7-.03 3.53.01 7.06-.01 10.59-.06 2.04-.76 4.16-2.45 5.29-1.63 1.17-3.95 1.34-5.83.67-2.6-1.12-4.1-4.11-3.6-6.85.25-2.02 1.57-3.88 3.55-4.49 1.13-.39 2.37-.36 3.5-.1v4.18c-1-.22-2.1-.11-2.95.48-.96.65-1.39 1.83-1.17 2.94.12.9.75 1.71 1.6 2.01.99.37 2.15.22 2.9-.53.71-.78.89-1.9.89-2.91-.01-4.73-.01-9.46-.01-14.19-.01-1.02.01-2.05-.02-3.11z"/></svg>
                </a>
                <a href="https://www.instagram.com/cursoselitebyj" target="_blank" class="w-12 h-12 bg-white/5 hover:bg-pink-600/20 hover:text-pink-500 rounded-2xl flex items-center justify-center text-slate-400 transition-all border border-white/10" aria-label="Instagram">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-6 h-6"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
                </a>
                <a href="https://www.facebook.com/cursoselitebyj" target="_blank" class="w-12 h-12 bg-white/5 hover:bg-blue-600/20 hover:text-blue-500 rounded-2xl flex items-center justify-center text-slate-400 transition-all border border-white/10" aria-label="Facebook">
                  <svg viewBox="0 0 24 24" fill="currentColor" class="w-6 h-6"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg>
                </a>
              </div>
            </div>
          </div>
        </div>

        <!-- Contact Form -->
        <div class="frosted-glass p-10 rounded-[2.5rem] border border-white/10">
          @if (submitted()) {
            <div class="h-full flex flex-col items-center justify-center text-center space-y-6 animate-in fade-in zoom-in duration-500">
              <div class="w-20 h-20 bg-emerald-500/20 text-emerald-500 rounded-full flex items-center justify-center">
                <mat-icon class="!text-4xl">check_circle</mat-icon>
              </div>
              <div>
                <h3 class="text-2xl font-bold text-white light:text-slate-900 mb-2">¡Mensaje Enviado!</h3>
                <p class="text-slate-400 light:text-slate-600">Gracias por contactarnos. Te responderemos en la brevedad posible.</p>
              </div>
              <button (click)="submitted.set(false)" class="text-indigo-400 font-bold hover:underline">Enviar otro mensaje</button>
            </div>
          } @else {
            <form [formGroup]="contactForm" (ngSubmit)="send()" class="space-y-6">
              @if (error()) {
                <div class="bg-red-500/10 border border-red-500/20 text-red-400 px-6 py-4 rounded-2xl flex items-center gap-3">
                  <mat-icon class="!text-red-400">error</mat-icon>
                  <span>{{ error() }}</span>
                </div>
              }

              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div class="space-y-2">
                  <label for="contact-nombre" class="text-sm font-bold text-slate-500 uppercase tracking-widest pl-1">Nombre</label>
                  <input id="contact-nombre" formControlName="nombre" type="text" class="w-full bg-white/5 light:bg-slate-100 border border-white/10 light:border-slate-300 rounded-2xl px-6 py-4 text-white light:text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all" placeholder="Juan Pérez">
                </div>
                <div class="space-y-2">
                  <label for="contact-email" class="text-sm font-bold text-slate-500 uppercase tracking-widest pl-1">Email</label>
                  <input id="contact-email" formControlName="email" type="email" class="w-full bg-white/5 light:bg-slate-100 border border-white/10 light:border-slate-300 rounded-2xl px-6 py-4 text-white light:text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all" placeholder="juan@ejemplo.com">
                </div>
              </div>

              <div class="space-y-2">
                <label for="contact-asunto" class="text-sm font-bold text-slate-500 uppercase tracking-widest pl-1">Asunto</label>
                <input id="contact-asunto" formControlName="asunto" type="text" class="w-full bg-white/5 light:bg-slate-100 border border-white/10 light:border-slate-300 rounded-2xl px-6 py-4 text-white light:text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all" placeholder="Consulta sobre cursos">
              </div>

              <div class="space-y-2">
                <label for="contact-mensaje" class="text-sm font-bold text-slate-500 uppercase tracking-widest pl-1">Mensaje</label>
                <textarea id="contact-mensaje" formControlName="mensaje" rows="4" class="w-full bg-white/5 light:bg-slate-100 border border-white/10 light:border-slate-300 rounded-2xl px-6 py-4 text-white light:text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all resize-none" placeholder="Escribe tu mensaje aquí..."></textarea>
              </div>

              <button type="submit" [disabled]="contactForm.invalid || loading()" class="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-5 rounded-2xl shadow-xl shadow-indigo-600/20 transition-all active:scale-95 flex items-center justify-center gap-3">
                @if (loading()) {
                  <mat-icon class="animate-spin">sync</mat-icon>
                  <span>Enviando...</span>
                } @else {
                  <span>Enviar Mensaje</span>
                  <mat-icon>send</mat-icon>
                }
              </button>
            </form>
          }
        </div>
      </div>
    </div>
  `,
})
export class Contact {
  config = inject(ConfigService);
  fb = inject(FormBuilder);
  http = inject(HttpClient);
  submitted = signal(false);
  loading = signal(false);
  error = signal<string | null>(null);

  contactForm = this.fb.group({
    nombre: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    asunto: ['', Validators.required],
    mensaje: ['', Validators.required]
  });

  send() {
    if (this.contactForm.valid) {
      this.loading.set(true);
      this.error.set(null);

      this.http.post('/api/contact', this.contactForm.value).subscribe({
        next: () => {
          this.submitted.set(true);
          this.loading.set(false);
          this.contactForm.reset();
        },
        error: (err) => {
          console.error('Error al enviar el mensaje:', err);
          this.error.set('Hubo un error al enviar el mensaje. Por favor intenta de nuevo.');
          this.loading.set(false);
        }
      });
    }
  }
}
