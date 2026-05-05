import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#020617] to-[#0f172a] px-4">
      <div class="bg-white/5 backdrop-blur-xl p-10 rounded-3xl w-full max-w-md border border-white/10 shadow-2xl">
        <h1 class="text-white text-2xl font-bold text-center mb-2">
          Acceso Institucional
        </h1>

        <p class="text-slate-400 text-center text-sm mb-8">
          Inicia sesion con tu correo y contrasena
        </p>

        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="space-y-6">
          <div>
            <input
              type="email"
              formControlName="email"
              placeholder="Correo electronico"
              autocomplete="email"
              class="w-full p-4 rounded-xl bg-white/10 text-white outline-none border border-white/10 placeholder:text-slate-500"
            />
            <p *ngIf="loginForm.controls.email.touched && loginForm.controls.email.invalid" class="text-red-300 text-xs mt-2">
              Ingresa un correo valido.
            </p>
          </div>

          <div>
            <input
              type="password"
              formControlName="password"
              placeholder="Contrasena"
              autocomplete="current-password"
              class="w-full p-4 rounded-xl bg-white/10 text-white outline-none border border-white/10 placeholder:text-slate-500"
            />
            <p *ngIf="loginForm.controls.password.touched && loginForm.controls.password.invalid" class="text-red-300 text-xs mt-2">
              La contrasena es obligatoria.
            </p>
          </div>

          <button
            type="submit"
            [disabled]="loginForm.invalid || loading()"
            class="w-full py-4 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl text-white font-bold transition"
          >
            {{ loading() ? 'Validando...' : 'Entrar' }}
          </button>
        </form>

        <p *ngIf="error()" class="text-red-400 text-center mt-4 text-sm">
          {{ error() }}
        </p>
      </div>
    </div>
  `
})
export class Login {
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private auth = inject(AuthService);

  loginForm = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required])
  });

  loading = signal(false);
  error = signal<string | null>(null);

  onSubmit() {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const email = this.loginForm.value.email?.trim().toLowerCase() || '';
    const password = this.loginForm.value.password || '';

    this.loading.set(true);
    this.error.set(null);

    const res = this.auth.login(email, password);

    this.loading.set(false);

    if (res.success) {
      const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') || '/dashboard';
      this.router.navigateByUrl(returnUrl);
    } else {
      this.error.set(res.message);
    }
  }
}
