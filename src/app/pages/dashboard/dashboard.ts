import { ChangeDetectionStrategy, Component, computed, inject, signal, OnInit, OnDestroy, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { PlatformService } from '../../services/platform';
import { AuthService } from '../../services/auth';
import { Course, Certificate } from '../../models/types';
import { animate, stagger } from 'motion';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, MatButtonModule, MatIconModule, MatProgressBarModule],
  template: `
    <div class="max-w-7xl mx-auto px-4 py-12 relative overflow-hidden">
      <!-- Dashboard Header -->
      <header class="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6 relative z-10 dashboard-header">
        <div>
          <h1 class="text-4xl font-black tracking-tight text-white mb-2 uppercase">
            Panel del <span class="text-indigo-400">{{ auth.currentUser()?.role === 'admin' ? 'Administrador' : 'Estudiante' }}</span>
          </h1>
          <p class="text-slate-400 font-medium">Hola, {{ auth.currentUser()?.nombre }} • Bienvenido de nuevo</p>
        </div>
        <div class="flex items-center gap-4 bg-white/5 backdrop-blur-md border border-white/10 px-6 py-3 rounded-2xl">
          <div class="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
          <span class="text-[10px] font-black uppercase tracking-widest text-slate-300">Modo Élite Activo</span>
        </div>
      </header>

      <div class="grid grid-cols-1 md:grid-cols-12 gap-8 relative z-10">
        <!-- Main Stats & Courses -->
        <div class="md:col-span-8 flex flex-col gap-8">
          <!-- Featured Stats Summary -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div class="frosted-glass rounded-3xl p-6 border-indigo-500/20 bg-indigo-500/5">
              <p class="text-[10px] font-black uppercase tracking-widest text-indigo-400 mb-4">Progreso Global</p>
              <div class="flex items-end gap-3">
                <span class="text-4xl font-black text-white">{{ globalProgress() }}%</span>
                <span class="text-xs font-bold text-slate-500 mb-1">{{ globalProgress() > 0 ? 'En progreso' : 'Sin iniciar' }}</span>
              </div>
            </div>
            <div class="frosted-glass rounded-3xl p-6">
              <p class="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-4">Cursos Activos</p>
              <div class="flex items-end gap-3">
                <span class="text-4xl font-black text-white">{{ activeCoursesCount() }}</span>
                <span class="text-xs font-bold text-slate-500 mb-1">Módulos</span>
              </div>
            </div>
            <div class="frosted-glass rounded-3xl p-6">
              <p class="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-4">Certificados</p>
                <div class="flex items-center gap-3">
                  <span class="text-4xl font-black text-white">{{ completedCount() }}</span>
                  <mat-icon class="text-indigo-400">verified</mat-icon>
                </div>
            </div>
          </div>

          <!-- Courses Grid -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-6 courses-container">
            @for (course of userCourses(); track course.id) {
              <div class="frosted-glass rounded-[2rem] p-6 frosted-glass-hover flex flex-col h-full border-white/5 dashboard-card transition-all group">
                <div class="flex justify-between items-start mb-6">
                  <span class="px-3 py-1 bg-white/5 rounded-lg text-[10px] font-black uppercase tracking-widest text-slate-400 border border-white/10 group-hover:bg-white/10 transition-colors">
                    {{ course.categoria }}
                  </span>
                  @if (course.completado) {
                    <div class="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 border border-emerald-500/30">
                       <mat-icon class="!text-sm">check</mat-icon>
                    </div>
                  }
                </div>
                
                <h3 class="text-xl font-bold text-white mb-4 leading-snug group-hover:text-indigo-400 transition-colors">{{ course.nombre }}</h3>
                <p class="text-slate-500 text-sm mb-8 line-clamp-2">{{ course.descripcion }}</p>
                
                <div class="mt-auto pt-6 border-t border-white/5">
                  @if (course.completado) {
                    <div class="flex flex-col gap-4">
                      <div class="flex justify-between items-center bg-indigo-500/10 px-4 py-2 rounded-xl border border-indigo-500/20">
                        <span class="text-[10px] font-black uppercase tracking-widest text-indigo-400 font-mono">Curso completado</span>
                        <mat-icon class="text-indigo-400 !text-sm">verified</mat-icon>
                      </div>
                      <button 
                        (click)="viewCertificate(course)" 
                        class="w-full py-4 bg-white hover:bg-slate-100 text-slate-900 text-xs font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-white/5 transition-all active:scale-95 flex items-center justify-center gap-2"
                      >
                        Generar certificado
                        <mat-icon class="!text-sm">workspace_premium</mat-icon>
                      </button>
                      <button (click)="resetProgress(course.id)" class="text-[10px] font-black text-slate-500 hover:text-red-400 transition-colors uppercase tracking-widest flex items-center justify-center gap-2">
                        <mat-icon class="!text-[10px] !w-auto !h-auto">refresh</mat-icon>
                        Reiniciar Progreso
                      </button>
                    </div>
                  } @else {
                    <div class="space-y-4">
                      <div class="flex justify-between text-[10px] font-black uppercase tracking-widest mb-2">
                         <span class="text-slate-500">Progreso actual</span>
                         <span class="text-indigo-400">{{ course.progreso || 0 }}% COMPLETADO</span>
                      </div>
                      <div class="h-2 w-full bg-white/5 rounded-full overflow-hidden border border-white/5 p-0.5">
                        <div class="h-full bg-indigo-500 rounded-full transition-all duration-1000 shadow-[0_0_10px_rgba(99,102,241,0.5)]" [style.width.%]="course.progreso || 0"></div>
                      </div>
                      <button 
                        [routerLink]="['/courses', course.id, 'lessons']" 
                        class="w-full py-5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-black uppercase tracking-widest rounded-2xl shadow-2xl shadow-indigo-500/40 transition-all active:scale-95 flex items-center justify-center gap-3"
                      >
                        Continuar clases
                        <mat-icon class="!text-sm">play_arrow</mat-icon>
                      </button>
                    </div>
                  }
                </div>
              </div>
            }
            @if (userCourses().length === 0) {
              <div class="sm:col-span-2 frosted-glass rounded-[2rem] p-10 text-center">
                <mat-icon class="text-indigo-400 !text-5xl !w-auto !h-auto mb-4">school</mat-icon>
                <h2 class="text-2xl font-black text-white mb-3">Aun no has comenzado cursos</h2>
                <p class="text-slate-500 mb-8">Explora una categoria, elige un curso y marca tus primeras clases para que aparezca aqui.</p>
                <a routerLink="/courses" class="inline-flex items-center justify-center px-8 py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-black uppercase tracking-widest transition-colors">
                  Ver catalogo
                </a>
              </div>
            }
          </div>
        </div>

        <!-- Sidebar Activity Flow -->
        <div class="md:col-span-4 flex flex-col gap-8">
           <div class="frosted-glass rounded-[2.5rem] p-8 border-white/5">
              <h2 class="text-xs font-black uppercase tracking-widest text-slate-500 mb-8 flex items-center gap-3">
                <mat-icon class="!text-[20px] text-indigo-400">insights</mat-icon>
                Actividad de Usuario
              </h2>
              <div class="space-y-10 relative">
                <div class="absolute left-1.5 top-0 bottom-0 w-px bg-white/10"></div>
                
                @if (completedCount() > 0) {
                <div class="flex gap-6 relative group">
                  <div class="w-3 h-3 rounded-full bg-green-500 ring-4 ring-green-500/20 z-10 group-hover:scale-125 transition-transform"></div>
                  <div>
                    <p class="text-[11px] font-black text-white uppercase tracking-wider">Módulo Completado</p>
                    <p class="text-[10px] text-slate-500 mt-1 mb-2">Cursos Élite {{ auth.currentUser()?.role === 'admin' ? 'Admin' : 'Usuario' }} • Hace 10 min</p>
                    <div class="px-3 py-1.5 bg-white/5 rounded-lg border border-white/10 text-[10px] font-bold text-indigo-300 w-fit">
                      SISTEMA ACTIVO
                    </div>
                  </div>
                </div>
                } @else {
                  <div class="flex gap-6 relative group">
                    <div class="w-3 h-3 rounded-full bg-slate-600 ring-4 ring-slate-600/10 z-10"></div>
                    <div>
                      <p class="text-[11px] font-black text-white uppercase tracking-wider">Sin módulos completados</p>
                      <p class="text-[10px] text-slate-500 mt-1">Aún no has finalizado ningún curso.</p>
                    </div>
                  </div>
                }

                <div class="flex gap-6 relative group">
                   <div class="w-3 h-3 rounded-full bg-indigo-500 ring-4 ring-indigo-500/20 z-10 group-hover:scale-125 transition-transform"></div>
                   <div>
                     <p class="text-[11px] font-black text-white uppercase tracking-wider">Login Exitoso</p>
                     <p class="text-[10px] text-slate-500 mt-1">Terminal {{ auth.currentUser()?.id }} • Hace 1h</p>
                   </div>
                </div>

                <div class="flex gap-6 relative opacity-30">
                   <div class="w-3 h-3 rounded-full bg-slate-700 z-10"></div>
                   <div>
                     <p class="text-[11px] font-black text-white uppercase tracking-wider italic">Evento Histórico</p>
                     <p class="text-[10px] text-slate-500 mt-1">Sincronización Exitosa</p>
                   </div>
                </div>
              </div>

              <div class="mt-12 bg-indigo-600/10 rounded-3xl p-8 border border-indigo-500/20 text-center">
                 <mat-icon class="text-indigo-400 !w-auto !h-auto !text-4xl mb-4">workspace_premium</mat-icon>
                 <p class="text-xs font-black text-white uppercase tracking-widest mb-2">Certificados</p>
                 <div class="w-full h-1 bg-white/5 rounded-full mt-4 mb-2 overflow-hidden">
                   <div class="h-full bg-indigo-400 transition-all duration-700" [style.width.%]="certificateProgress()"></div>
                 </div>
                 <p class="text-[9px] text-slate-500 uppercase tracking-widest leading-relaxed">{{ certificateProgress() }}% completado</p>
              </div>
           </div>
        </div>
      </div>

      <!-- Certificate Modal Overlay -->
      @if (selectedCertificate(); as cert) {
        <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/95 backdrop-blur-3xl" (click)="closeCertificate()" tabindex="0" (keydown.enter)="closeCertificate()">
          <div class="bg-white max-w-5xl w-full max-h-[calc(100vh-2rem)] rounded-md shadow-[0_0_100px_rgba(15,23,42,0.35)] overflow-y-auto animate-in fade-in zoom-in duration-500" (click)="$event.stopPropagation()" tabindex="0" (keydown)="$event.stopPropagation()">
             <div class="relative bg-white text-center min-h-[620px] p-10 md:p-14 overflow-hidden">
                <div class="absolute inset-10 border-[5px] border-[#b88a2a] pointer-events-none"></div>
                <div class="absolute left-0 top-0 w-56 h-40 bg-[#071936]" style="clip-path: polygon(0 0, 100% 0, 0 100%);"></div>
                <div class="absolute left-0 top-0 w-48 h-32 bg-[#102b58]" style="clip-path: polygon(0 0, 100% 0, 0 100%);"></div>
                <div class="absolute left-10 top-0 w-5 h-48 bg-[#d7a947] rotate-45 origin-top"></div>
                <div class="absolute right-0 bottom-0 w-72 h-44 bg-[#071936]" style="clip-path: polygon(100% 0, 100% 100%, 0 100%);"></div>
                <div class="absolute right-0 bottom-0 w-52 h-32 bg-[#102b58]" style="clip-path: polygon(100% 0, 100% 100%, 0 100%);"></div>
                <div class="absolute right-20 bottom-0 w-5 h-52 bg-[#d7a947] rotate-45 origin-bottom"></div>

                <div class="relative z-10 max-w-3xl mx-auto pt-2">
                  <p class="text-base font-black uppercase tracking-widest text-slate-900 mb-5">Cursos Elite by J</p>
                  <h2 class="text-5xl md:text-6xl font-black text-slate-950 uppercase tracking-tight leading-none">Certificado</h2>
                  <div class="relative mx-auto mt-3 mb-7 w-[360px] max-w-full h-14">
                    <div class="absolute inset-x-6 top-2 h-11 bg-gradient-to-r from-[#8a5a16] via-[#f5d27a] to-[#8a5a16] shadow-lg"></div>
                    <div class="absolute left-0 top-2 w-12 h-11 bg-[#6d4311]" style="clip-path: polygon(100% 0, 100% 100%, 0 65%);"></div>
                    <div class="absolute right-0 top-2 w-12 h-11 bg-[#6d4311]" style="clip-path: polygon(0 0, 100% 65%, 0 100%);"></div>
                    <span class="absolute inset-0 flex items-center justify-center text-xl font-black uppercase text-slate-950 tracking-wide">De reconocimiento</span>
                  </div>
                  <p class="font-serif text-xl text-slate-950 mb-5">Otorgado a:</p>
                  <h3 class="font-serif italic text-5xl md:text-6xl font-black text-slate-950 leading-tight">{{ cert.nombreUsuario }}</h3>
                  <div class="flex items-center justify-center gap-2 my-5">
                    <span class="h-px w-48 bg-[#b88a2a]"></span>
                    <span class="w-2 h-2 rotate-45 border border-[#b88a2a]"></span>
                    <span class="h-px w-48 bg-[#b88a2a]"></span>
                  </div>
                  <p class="max-w-xl mx-auto text-base text-slate-800 leading-relaxed">
                    Por demostrar compromiso, disciplina y dedicacion al completar exitosamente el curso de
                    <strong class="font-black uppercase">{{ cert.nombreCurso }}</strong>.
                  </p>
                </div>

                <div class="relative z-10 max-w-3xl mx-auto mt-10 grid grid-cols-3 items-end gap-8">
                  <div class="flex flex-col items-center">
                    <button (click)="downloadPDF()" class="bg-white p-2 border border-[#d7a947] shadow-sm cursor-pointer" title="Click para descargar PDF">
                      <img [src]="cert.qrCode" class="w-24 h-24" alt="Codigo QR - Click para descargar">
                    </button>
                    <p class="mt-2 text-[9px] font-black uppercase tracking-widest text-slate-500">Codigo QR</p>
                  </div>
                  <div class="text-center">
                    <div class="mx-auto mb-2 w-40 h-px bg-[#b88a2a]"></div>
                    <p class="font-black text-sm text-slate-950">Cursos Elite by J</p>
                    <p class="text-xs text-slate-700">Direccion academica</p>
                  </div>
                  <div class="text-center">
                    <div class="mx-auto w-20 h-20 rounded-full border-2 border-[#d7a947] grid place-items-center text-[#b88a2a] text-3xl">★</div>
                    <p class="mt-2 text-xs text-slate-700">Fecha: {{ cert.fecha }}</p>
                  </div>
                </div>
             </div>
          </div>
          <div class="hidden bg-white max-w-5xl w-full max-h-[calc(100vh-2rem)] rounded-lg shadow-[0_0_100px_rgba(99,102,241,0.2)] overflow-y-auto animate-in fade-in zoom-in duration-500" (click)="$event.stopPropagation()" tabindex="0" (keydown)="$event.stopPropagation()">
             <div class="relative bg-gradient-to-br from-slate-50 to-blue-50 text-center p-20 min-h-[600px] flex flex-col justify-between overflow-hidden">
                <!-- Decorative ribbon top left -->
                <div class="absolute -top-8 -left-8 w-32 h-32 bg-gradient-to-br from-blue-900 to-indigo-900 transform -skew-x-12 -skew-y-12"></div>
                
                <!-- Decorative ribbon bottom right -->
                <div class="absolute -bottom-8 -right-8 w-40 h-40 bg-gradient-to-br from-indigo-600 to-blue-600 transform skew-x-12 skew-y-12"></div>
                
                <!-- Gold border -->
                <div class="absolute inset-8 border-2 border-yellow-600/30 rounded-3xl pointer-events-none"></div>
                
                <div class="relative z-10">
                  <!-- Header decorative elements -->
                  <div class="flex justify-center gap-2 mb-6">
                    <span class="text-yellow-600 text-2xl">✦</span>
                    <span class="text-yellow-600 text-2xl">✦</span>
                    <span class="text-yellow-600 text-2xl">✦</span>
                  </div>

                  <p class="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4">CURSOS ÉLITE BY J</p>
                  
                  <h2 class="text-5xl font-black text-slate-900 mb-2 tracking-tight">CERTIFICADO</h2>
                  
                  <div class="flex justify-center items-center gap-3 mb-8">
                    <div class="w-12 h-1 bg-yellow-600"></div>
                    <span class="text-yellow-600 text-xl font-bold">DE RECONOCIMIENTO</span>
                    <div class="w-12 h-1 bg-yellow-600"></div>
                  </div>

                  <p class="text-base text-slate-600 mb-8 italic">Otorgado a:</p>
                  
                  <h3 class="text-5xl font-serif font-bold text-slate-900 mb-2 italic">{{ cert.nombreUsuario }}</h3>
                  
                  <div class="flex justify-center gap-12 my-10">
                    <div class="w-32 h-px bg-yellow-600/40"></div>
                    <div class="w-2 h-2 rounded-full bg-yellow-600"></div>
                    <div class="w-32 h-px bg-yellow-600/40"></div>
                  </div>

                  <p class="text-sm text-slate-600 mb-6 max-w-2xl mx-auto leading-relaxed">
                    Por completar exitosamente el curso:
                  </p>
                  
                  <h4 class="text-2xl font-black text-slate-800 mb-10 uppercase tracking-tight">{{ cert.nombreCurso }}</h4>

                  <p class="text-xs text-slate-500 mb-10">Fecha de emisión: {{ cert.fecha }}</p>
                </div>

                <div class="relative z-10 grid grid-cols-3 items-end gap-8 pt-8 border-t border-yellow-600/20">
                  <!-- QR Code -->
                  <div class="flex flex-col items-center">
                    <button 
                      (click)="downloadPDF()" 
                      class="bg-white p-2 border-2 border-yellow-600/20 rounded-lg hover:border-yellow-600/40 transition-all cursor-pointer mb-3"
                      title="Click para descargar PDF"
                    >
                      <img [src]="cert.qrCode" class="w-32 h-32" alt="Código QR - Click para descargar">
                    </button>
                    <p class="text-[9px] text-slate-400 font-mono tracking-widest uppercase">Escanear para descargar</p>
                  </div>
                  
                  <!-- Signature -->
                  <div class="flex flex-col items-center">
                    <div class="mb-4">
                      <svg class="w-24 h-12 mx-auto opacity-30" viewBox="0 0 100 50" xmlns="http://www.w3.org/2000/svg">
                        <path d="M10,30 Q20,10 30,30 T50,30" stroke="#1f2937" stroke-width="2" fill="none"/>
                        <path d="M55,20 Q65,15 75,25" stroke="#1f2937" stroke-width="2" fill="none"/>
                      </svg>
                    </div>
                    <div class="w-32 h-px bg-slate-400 mb-2"></div>
                    <p class="text-[10px] font-black text-slate-800 uppercase tracking-widest">Director Académico</p>
                    <p class="text-[8px] text-slate-500 uppercase tracking-widest mt-1">Cursos Élite by J</p>
                  </div>

                  <!-- Seal -->
                  <div class="flex flex-col items-center">
                    <div class="w-24 h-24 rounded-full border-2 border-yellow-600/30 flex items-center justify-center mb-2 bg-yellow-50/30">
                      <span class="text-3xl text-yellow-600">★</span>
                    </div>
                    <p class="text-[9px] text-slate-500 uppercase tracking-widest font-bold">Sello de Autenticidad</p>
                  </div>
                </div>

                <!-- Watermark -->
                <div class="absolute inset-0 flex items-center justify-center opacity-5 pointer-events-none">
                  <span class="text-9xl font-black text-slate-900 transform -rotate-45">CERTIFICADO</span>
                </div>
             </div>
          </div>
          
          <div class="fixed top-10 right-10 flex gap-4 no-print">
            <button (click)="downloadPDF()" class="w-16 h-16 rounded-full bg-green-500/20 hover:bg-green-500/30 border border-green-500/50 backdrop-blur-xl flex items-center justify-center text-green-400 transition-all shadow-2xl" title="Descargar PDF">
              <mat-icon class="!text-3xl">download</mat-icon>
            </button>
            <button (click)="closeCertificate()" class="w-16 h-16 rounded-full bg-white/10 hover:bg-red-500/20 border border-white/20 backdrop-blur-xl flex items-center justify-center text-white transition-all shadow-2xl">
              <mat-icon class="!text-3xl">close</mat-icon>
            </button>
          </div>
        </div>
      }
    </div>
  `,
  styles: `
    :host { display: block; }
    @font-face {
      font-family: 'Playfair';
      src: url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&display=swap');
    }
    @media print {
      .no-print { display: none !important; }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Dashboard implements OnInit, OnDestroy {
  private platform = inject(PlatformService);
  private platformId = inject(PLATFORM_ID);
  auth = inject(AuthService);
  
  userCourses = signal<Course[]>([]);
  completedCount = signal(0);
  startedCourses = computed(() => this.userCourses().filter(course => (course.progreso || 0) > 0 || !!course.completado));
  activeCoursesCount = computed(() => this.userCourses().filter(course => (course.progreso || 0) > 0 && !course.completado).length);
  certificateProgress = computed(() => {
    const totalCourses = this.userCourses().length;

    if (totalCourses === 0) {
      return 0;
    }

    return Math.round((this.completedCount() / totalCourses) * 100);
  });
  globalProgress = computed(() => {
    const startedCourses = this.userCourses().filter(course => (course.progreso || 0) > 0);

    if (startedCourses.length === 0) {
      return 0;
    }

    const totalProgress = startedCourses.reduce((total, course) => total + (course.progreso || 0), 0);
    return Math.round(totalProgress / startedCourses.length);
  });
  selectedCertificate = signal<Certificate | null>(null);

  ngOnInit() {
    this.loadData();
    // Recargar datos cuando vuelves al dashboard desde una lección
    if (isPlatformBrowser(this.platformId)) {
      window.addEventListener('focus', () => {
        setTimeout(() => this.loadData(), 500);
      });
      // Escuchar eventos de lecciones completadas
      window.addEventListener('lessonCompleted', () => {
        setTimeout(() => this.loadData(), 500);
      });
    }
  }

  ngOnDestroy() {
    if (isPlatformBrowser(this.platformId)) {
      window.removeEventListener('focus', () => this.loadData());
      window.removeEventListener('lessonCompleted', () => this.loadData());
    }
  }

  loadData() {
    this.platform.getProgress().subscribe(
      data => {
        // Mostrar todos los cursos que tienen progreso > 0 o están completados
        const filteredCourses = data.filter(course => (course.progreso || 0) > 0 || !!course.completado);
        this.userCourses.set(filteredCourses);
        this.completedCount.set(data.filter(c => c.completado).length);
        if (isPlatformBrowser(this.platformId)) {
          this.animateDashboard();
        }
      },
      error => {
        console.error('Error loading progress:', error);
        // Si hay error, cargar desde el estado local
        this.loadLocalCourses();
      }
    );
  }

  private loadLocalCourses() {
    // Fallback: cargar desde el estado local
    this.userCourses.set([]);
    this.completedCount.set(0);
  }

  addProgress(cursoId: number, prog: number) {
    const finalProg = Math.min(prog, 100);
    this.platform.updateProgress(cursoId, finalProg).subscribe(() => {
      this.loadData();
    });
  }

  completeCourse(cursoId: number) {
    this.platform.updateProgress(cursoId, 100).subscribe(() => {
      this.loadData();
    });
  }

  resetProgress(cursoId: number) {
    if (confirm('¿Estás seguro de reiniciar el progreso?')) {
      this.platform.updateProgress(cursoId, 0).subscribe(() => {
        this.loadData();
      });
    }
  }

  viewCertificate(course: Course) {
    this.platform.generateCertificate(course.id).subscribe(cert => {
      this.selectedCertificate.set(cert);
    });
  }

  closeCertificate() {
    this.selectedCertificate.set(null);
  }

  async downloadPDF() {
    const { jsPDF } = await import('jspdf');
    const cert = this.selectedCertificate()!;
    if (!cert) return;

    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4'
    });

    doc.setFillColor(255, 255, 255);
    doc.rect(0, 0, 297, 210, 'F');

    doc.setFillColor(7, 25, 54);
    doc.triangle(0, 0, 70, 0, 0, 55, 'F');
    doc.setFillColor(16, 43, 88);
    doc.triangle(0, 0, 56, 0, 0, 42, 'F');
    doc.setFillColor(215, 169, 71);
    doc.triangle(28, 0, 33, 0, 0, 62, 'F');

    doc.setFillColor(7, 25, 54);
    doc.triangle(297, 95, 297, 210, 178, 210, 'F');
    doc.setFillColor(16, 43, 88);
    doc.triangle(297, 125, 297, 210, 205, 210, 'F');
    doc.setFillColor(215, 169, 71);
    doc.triangle(258, 210, 264, 210, 297, 130, 'F');

    doc.setDrawColor(184, 138, 42);
    doc.setLineWidth(2);
    doc.rect(20, 12, 257, 186);

    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.text('CURSOS ELITE BY J', 148.5, 28, { align: 'center' });
    doc.setFontSize(30);
    doc.text('CERTIFICADO', 148.5, 48, { align: 'center' });

    doc.setFillColor(138, 90, 22);
    doc.triangle(93, 55, 105, 55, 105, 70, 'F');
    doc.triangle(204, 55, 192, 55, 192, 70, 'F');
    doc.setFillColor(215, 169, 71);
    doc.rect(105, 55, 87, 15, 'F');
    doc.setFontSize(13);
    doc.text('DE RECONOCIMIENTO', 148.5, 65, { align: 'center' });

    doc.setFont('times', 'normal');
    doc.setFontSize(16);
    doc.text('Otorgado a:', 148.5, 84, { align: 'center' });

    doc.setFont('times', 'italic');
    doc.setFontSize(34);
    doc.text(cert.nombreUsuario, 148.5, 106, { align: 'center' });

    doc.setDrawColor(184, 138, 42);
    doc.setLineWidth(0.5);
    doc.line(78, 113, 219, 113);
    doc.rect(147, 111.5, 3, 3);

    doc.setFont('times', 'normal');
    doc.setFontSize(13);
    const certificateText = doc.splitTextToSize(
      `Por demostrar compromiso, disciplina y dedicacion al completar exitosamente el curso de ${cert.nombreCurso.toUpperCase()}.`,
      115
    );
    doc.text(certificateText, 148.5, 127, { align: 'center' });

    doc.addImage(cert.qrCode, this.qrImageFormat(cert.qrCode), 45, 154, 28, 28);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.text('CODIGO QR', 59, 187, { align: 'center' });

    doc.setDrawColor(184, 138, 42);
    doc.line(119, 170, 178, 170);
    doc.setFontSize(10);
    doc.setTextColor(15, 23, 42);
    doc.text('Cursos Elite by J', 148.5, 177, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.text('Direccion academica', 148.5, 183, { align: 'center' });
    doc.text(`Fecha: ${cert.fecha}`, 230, 183, { align: 'center' });

    doc.save(`Certificado-${cert.nombreCurso}-${cert.nombreUsuario}.pdf`);
    return;

    // Background
    doc.setFillColor(248, 250, 252); // slate-50
    doc.rect(0, 0, 297, 210, 'F');
    
    // Border
    doc.setDrawColor(79, 70, 229); // indigo-600
    doc.setLineWidth(2);
    doc.rect(10, 10, 277, 190);
    doc.setLineWidth(0.5);
    doc.rect(12, 12, 273, 186);

    // Header
    doc.setTextColor(79, 70, 229);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text('CERTIFICADO DE EXCELENCIA ACADÉMICA', 148.5, 40, { align: 'center' });

    // Body
    doc.setTextColor(100, 116, 139); // slate-500
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(18);
    doc.text('La Honorable Academia Élite hace constar que:', 148.5, 65, { align: 'center' });

    doc.setTextColor(15, 23, 42); // slate-900
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(36);
    doc.text(cert.nombreUsuario.toUpperCase(), 148.5, 85, { align: 'center' });

    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(18);
    doc.text('Ha completado con el más alto honor el curso:', 148.5, 110, { align: 'center' });

    doc.setTextColor(30, 41, 59); // slate-800
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(28);
    doc.text(cert.nombreCurso.toUpperCase(), 148.5, 130, { align: 'center' });

    // Footer info
    doc.setFontSize(12);
    doc.text(`Fecha de Emisión: ${cert.fecha}`, 240, 180, { align: 'right' });
    doc.text('Consejo Ejecutivo', 148.5, 180, { align: 'center' });
    
    // QR Code
    doc.addImage(cert.qrCode, this.qrImageFormat(cert.qrCode), 40, 150, 40, 40);
    doc.setFontSize(8);
    doc.text('VERIFICACIÓN QR', 60, 195, { align: 'center' });

    doc.save(`Certificado-${cert.nombreCurso}-${cert.nombreUsuario}.pdf`);
  }

  private animateDashboard() {
    if (!isPlatformBrowser(this.platformId)) return;
    animate('.dashboard-header', { opacity: [0, 1], y: [-20, 0] }, { duration: 0.6 });
    setTimeout(() => {
      const cards = document.querySelectorAll('.dashboard-card');
      if (cards.length > 0) {
        animate(cards, { opacity: [0, 1], x: [-20, 0] }, { 
          delay: stagger(0.1),
          duration: 0.5,
          ease: 'easeOut'
        });
      }
    }, 50);
  }

  private qrImageFormat(qrCode: string): 'PNG' | 'SVG' {
    return qrCode.startsWith('data:image/svg+xml') ? 'SVG' : 'PNG';
  }
}
