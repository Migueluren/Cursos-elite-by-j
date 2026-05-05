import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, PLATFORM_ID, computed, inject, signal, ViewChild, ElementRef } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { PlatformService } from '../../services/platform';
import { Course, Lesson } from '../../models/types';
import { CATALOG_COURSES, COURSE_LESSONS, createCourseSlug } from '../../data/catalog-courses';

@Component({
  selector: 'app-lesson-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, MatButtonModule, MatIconModule],
  template: `
    <div class="min-h-[calc(100vh-4rem)]">
      @if (lesson(); as selectedLesson) {
        <header class="frosted-glass px-4 py-6 border-b border-white/10">
          <div class="max-w-7xl mx-auto flex items-center justify-between gap-6">
            <div class="flex items-center gap-5">
              <a [routerLink]="['/courses/category', categorySlug()]" class="w-28 h-28 rounded-full bg-slate-950 border-[6px] border-slate-700 shadow-[0_8px_22px_rgba(0,0,0,0.45)] p-2 shrink-0">
                <div class="w-full h-full rounded-full bg-rose-500 flex items-center justify-center">
                  <mat-icon class="!text-5xl !w-auto !h-auto text-white">{{ courseIcon() }}</mat-icon>
                </div>
              </a>
              <div>
                <p class="text-2xl text-rose-400">{{ course()?.categoria }}</p>
                <h1 class="text-4xl md:text-5xl font-bold text-rose-400 leading-tight">{{ course()?.nombre }}</h1>
              </div>
            </div>
            <div class="hidden md:flex items-center gap-5 text-rose-400">
              <mat-icon>grid_view</mat-icon>
              <mat-icon>format_list_bulleted</mat-icon>
              <mat-icon>share</mat-icon>
            </div>
          </div>
        </header>

        <main class="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-[420px_1fr] gap-8 py-8">
          <aside class="px-4 lg:px-0">
            <nav class="shadow-sm">
              @for (level of lessonLevels(); track level) {
                <button
                  type="button"
                  class="w-full flex items-center justify-between bg-rose-500 hover:bg-rose-600 text-white px-5 py-3 border-b border-white/30 font-semibold transition-colors text-left"
                  [class.!bg-rose-600]="level === activeLevel()"
                  (click)="openLevel(level)"
                >
                  <span>Nivel {{ level }}</span>
                  <mat-icon class="!text-xl">{{ level === activeLevel() ? 'expand_more' : 'chevron_right' }}</mat-icon>
                </button>

                @if (level === activeLevel()) {
                  <div class="bg-slate-950/95 border-x border-rose-500/30">
                    @for (item of lessonsByLevel(level); track item.id) {
                      <a
                        [routerLink]="['/courses', courseId(), 'lessons', item.id]"
                        class="flex items-center gap-3 px-5 py-3 border-b border-white/10 text-sm font-semibold text-slate-300 hover:text-white hover:bg-white/5 transition-colors"
                        [class.!bg-white/10]="item.id === lessonId()"
                        [class.!text-white]="item.id === lessonId()"
                      >
                        <mat-icon class="!text-lg !w-5 !h-5 text-rose-400">{{ activityIcon(item.tipo) }}</mat-icon>
                        <span class="flex-1">{{ item.titulo }}</span>
                        <span class="text-[0.65rem] uppercase tracking-widest text-slate-500">{{ item.duracion }}</span>
                      </a>
                    }
                  </div>
                }
              }
              <a [routerLink]="['/courses/category', categorySlug()]" class="flex items-center justify-between bg-rose-500 hover:bg-rose-600 text-white px-5 py-3 font-semibold transition-colors">
                <span>Plan de capacitacion</span>
                <mat-icon class="!text-xl">chevron_right</mat-icon>
              </a>
            </nav>

            <div class="frosted-glass mt-6 p-5 rounded-xl">
              <p class="text-xs font-black uppercase tracking-widest text-slate-400 mb-2">Actividad actual</p>
              <h2 class="text-xl font-bold text-white">{{ selectedLesson.titulo }}</h2>
              <p class="text-sm text-slate-500 mt-3">{{ selectedLesson.descripcion }}</p>
              <div class="flex items-center gap-3 mt-4 text-sm font-bold text-rose-400">
                <mat-icon class="!text-lg !w-5 !h-5">{{ activityIcon(selectedLesson.tipo) }}</mat-icon>
                <span>Nivel {{ selectedLesson.nivel }} &middot; {{ activityLabel(selectedLesson.tipo) }} &middot; {{ selectedLesson.duracion }}</span>
              </div>
            </div>
          </aside>

          <section class="px-4 lg:px-0">
            <div class="relative bg-slate-950 rounded-sm shadow-[0_2px_24px_rgba(0,0,0,0.35)] border border-white/10 overflow-hidden">
              @if (lessonVideoUrl(); as videoUrl) {
                <div class="relative aspect-video bg-slate-950">
                  <iframe
                    id="lesson-video-player"
                    class="absolute inset-0 w-full h-full"
                    [src]="videoUrl"
                    title="Video de la leccion"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowfullscreen
                  ></iframe>
                </div>
              } @else if (selectedLesson.tipo === 'video') {
                <div class="aspect-video bg-slate-900 flex items-center justify-center relative overflow-hidden">
                  <img [src]="'https://picsum.photos/seed/lesson-' + selectedLesson.id + '/1200/675'" [alt]="selectedLesson.titulo" class="w-full h-full object-cover opacity-50">
                  <div class="absolute inset-0 flex flex-col items-center justify-center gap-4 text-white">
                    <mat-icon class="!text-7xl !w-auto !h-auto text-rose-400">play_circle</mat-icon>
                    <p class="font-black uppercase tracking-widest">Video de la leccion</p>
                  </div>
                </div>
              } @else if (selectedLesson.tipo === 'tarea') {
                <div class="aspect-video bg-slate-950 flex items-center justify-center p-8">
                  <div class="max-w-xl text-center">
                    <mat-icon class="!text-7xl !w-auto !h-auto text-rose-400 mb-4">assignment</mat-icon>
                    <h3 class="text-3xl font-black text-white mb-3">Tarea practica</h3>
                    <p class="text-slate-400">Realiza una actividad corta para aplicar el contenido del nivel y reforzar tu avance.</p>
                  </div>
                </div>
              } @else if (selectedLesson.tipo === 'infografia') {
                @if (isSecretariaInfographic(selectedLesson)) {
                  <div class="bg-white text-slate-950 p-5 md:p-8 overflow-auto">
                    <div class="min-w-[980px] max-w-[1280px] mx-auto bg-[#f8f8f5] border border-slate-200 shadow-sm p-6">
                      <div class="grid grid-cols-[120px_1fr_210px] gap-5 items-start border-b-2 border-slate-300 pb-4">
                        <div class="flex items-center gap-3">
                          <div class="w-20 h-20 rounded-full bg-purple-700 text-white grid place-items-center text-4xl">
                            <mat-icon class="!text-5xl !w-auto !h-auto">support_agent</mat-icon>
                          </div>
                        </div>
                        <div>
                          <p class="text-xl font-black text-purple-800 uppercase">Secretaria recepcionista</p>
                          <div class="flex items-center gap-3">
                            <h3 class="text-3xl font-black uppercase leading-none">Y servicio al cliente</h3>
                            <span class="px-4 py-1 rounded-lg bg-purple-700 text-white text-sm font-black">Nivel 1</span>
                          </div>
                          <div class="mt-4 border-[6px] border-teal-700 rounded-2xl px-6 py-3 flex items-center gap-5">
                            <span class="text-5xl">🤝</span>
                            <p class="text-lg font-bold leading-tight">
                              Es fundamental brindar un servicio amable, eficiente y profesional, creando una experiencia positiva que genere confianza, satisfaccion y fidelizacion.
                            </p>
                          </div>
                        </div>
                        <div class="text-center">
                          <div class="text-6xl leading-none">🚀</div>
                          <p class="text-2xl font-black text-slate-800 uppercase leading-tight">Cursos Elite<br><span class="text-lg">by J</span></p>
                          <p class="text-sm font-bold mt-2">Formacion que marca<br>la diferencia.</p>
                        </div>
                      </div>

                      @for (section of secretariaInfographicSections(); track section.title) {
                        <div class="grid grid-cols-[95px_270px_1fr] gap-4 items-start border-b-2 border-slate-300 py-5">
                          <div class="w-20 h-16 rounded-lg bg-lime-200 grid place-items-center text-4xl">{{ section.icon }}</div>
                          <div class="rounded-r-full bg-purple-700 text-white px-5 py-2">
                            <h4 class="text-2xl font-black leading-tight">{{ section.title }}</h4>
                          </div>
                          <div class="grid grid-cols-5 gap-5">
                            @for (item of section.items; track item.text) {
                              <div class="text-center">
                                <div class="text-5xl leading-none mb-2">{{ item.icon }}</div>
                                <p class="text-sm font-black leading-tight whitespace-pre-line">{{ item.text }}</p>
                              </div>
                            }
                          </div>
                        </div>
                      }

                      <div class="grid grid-cols-3 gap-6 pt-5 text-center font-black">
                        <div>
                          <div class="text-4xl mb-2">💬</div>
                          <p>Habla solo lo necesario para indicarle lo que haras para ayudarlo</p>
                        </div>
                        <div>
                          <div class="text-5xl mb-2">?</div>
                          <p>Responde a las preguntas y dudas</p>
                        </div>
                        <div>
                          <div class="text-4xl mb-2">👏</div>
                          <p>Realiza tus actividades con movimientos suaves</p>
                        </div>
                      </div>
                    </div>
                  </div>
                } @else {
                  <div class="aspect-video bg-slate-950 p-8 grid place-items-center">
                    <div class="w-full max-w-3xl grid grid-cols-1 md:grid-cols-3 gap-4">
                      @for (point of infographicPoints(); track point) {
                        <div class="rounded-2xl border border-rose-400/30 bg-white/5 p-5 text-center">
                          <mat-icon class="!text-4xl !w-auto !h-auto text-rose-400 mb-3">tips_and_updates</mat-icon>
                          <p class="text-white font-bold">{{ point }}</p>
                        </div>
                      }
                    </div>
                  </div>
                }
              } @else {
                <div class="aspect-video bg-slate-950 flex items-center justify-center p-8">
                  <div class="max-w-xl text-center">
                    <mat-icon class="!text-7xl !w-auto !h-auto text-rose-400 mb-4">quiz</mat-icon>
                    <h3 class="text-3xl font-black text-white mb-3">Examen del nivel</h3>
                    <p class="text-slate-400">Responde la evaluacion breve para confirmar que dominas los puntos principales.</p>
                  </div>
                </div>
              }
            </div>

            <div class="mt-6 grid grid-cols-1 md:grid-cols-[1fr_260px] gap-6">
              <div class="frosted-glass rounded-xl p-6">
                <h2 class="text-rose-400 text-2xl font-bold mb-4">{{ selectedLesson.titulo }}</h2>
                <p class="text-slate-400 leading-relaxed">
                  En esta clase revisaras los conceptos principales, ejemplos practicos y una actividad breve para aplicar lo aprendido. Cuando termines, marca la leccion como completada para guardar tu progreso.
                </p>
              </div>

              <div class="frosted-glass rounded-xl p-6 flex flex-col gap-4">
                <button
                  mat-flat-button
                  color="primary"
                  class="!w-full !rounded-xl !py-5 !font-black uppercase tracking-widest disabled:!opacity-50 disabled:!cursor-not-allowed"
                  [disabled]="!canCompleteLesson()"
                  (click)="completeLesson()"
                >
                  {{ lessonCompleted() ? 'Leccion completada' : 'Completar leccion' }}
                </button>
                @if (nextLesson()) {
                  <button
                    mat-flat-button
                    class="!w-full !rounded-xl !py-5 !font-black uppercase tracking-widest !bg-white/10 hover:!bg-white/20 !text-white disabled:!opacity-50 disabled:!cursor-not-allowed"
                    [disabled]="!lessonCompleted()"
                    (click)="goToNextLesson()"
                  >
                    Siguiente leccion
                  </button>
                }
              </div>
            </div>
          </section>
        </main>
      } @else {
        <div class="max-w-5xl mx-auto frosted-glass rounded-[2rem] p-12 text-center">
          <mat-icon class="text-slate-600 !text-5xl !w-auto !h-auto mb-4">menu_book</mat-icon>
          <p class="text-white font-black uppercase tracking-widest">Leccion no encontrada</p>
        </div>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class LessonDetail implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private platform = inject(PlatformService);
  private sanitizer = inject(DomSanitizer);
  private platformId = inject(PLATFORM_ID);
  private videoCompletionTimer: ReturnType<typeof setTimeout> | null = null;
  private readonly handleInactivityLogout = () => this.saveCurrentLessonProgress();

  progress = signal(0);
  courseId = signal(Number(this.route.snapshot.paramMap.get('id') || 0));
  lessonId = signal(Number(this.route.snapshot.paramMap.get('lessonId') || 0));
  course = computed<Course | undefined>(() => CATALOG_COURSES.find(item => item.id === this.courseId()));
  lesson = computed(() => COURSE_LESSONS.find(item => item.id === this.lessonId() && item.cursoId === this.courseId()));
  lessonVideoUrl = computed<SafeResourceUrl | null>(() => {
    const videoUrl = this.lesson()?.videoUrl;
    if (!videoUrl) {
      return null;
    }

    const separator = videoUrl.includes('?') ? '&' : '?';
    return this.sanitizer.bypassSecurityTrustResourceUrl(`${videoUrl}${separator}rel=0`);
  });
  lessonIndex = computed(() => COURSE_LESSONS.filter(item => item.cursoId === this.courseId()).findIndex(item => item.id === this.lessonId()));
  courseLessons = computed(() => COURSE_LESSONS.filter(item => item.cursoId === this.courseId()));
  lessonLevels = computed(() => Array.from(new Set(this.courseLessons().map(item => item.nivel))));
  activeLevel = computed(() => this.lesson()?.nivel || this.lessonLevels()[0] || 1);
  nextLesson = computed(() => {
    const courseLessons = this.courseLessons();
    return courseLessons[this.lessonIndex() + 1];
  });
  videoFinished = signal(false);
  lessonCompleted = signal(false);
  canCompleteLesson = computed(() => this.lessonCompleted() || true);

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      window.addEventListener('sessionClosingByInactivity', this.handleInactivityLogout);
    }

    this.route.paramMap.subscribe(params => {
      this.courseId.set(Number(params.get('id') || 0));
      this.lessonId.set(Number(params.get('lessonId') || 0));

      if (this.redirectInvalidLesson()) {
        return;
      }

      this.videoFinished.set(false);
      this.lessonCompleted.set(false);
      this.clearVideoCompletionTimer();
      this.loadProgress();
    });
  }

  ngOnDestroy() {
    if (isPlatformBrowser(this.platformId)) {
      window.removeEventListener('sessionClosingByInactivity', this.handleInactivityLogout);
    }

    this.clearVideoCompletionTimer();
  }

  completeLesson() {
    if (!this.canCompleteLesson()) {
      return;
    }

    const finalProgress = this.getProgressAfterCurrentLesson();

    this.platform.updateProgress(this.courseId(), finalProgress).subscribe({
      next: () => {
        this.progress.set(finalProgress);
        this.lessonCompleted.set(true);
        
        // Notificar que se completó una lección para que el dashboard se actualice
        setTimeout(() => {
          if (isPlatformBrowser(this.platformId)) {
            window.dispatchEvent(new CustomEvent('lessonCompleted', { 
              detail: { courseId: this.courseId(), progress: finalProgress } 
            }));
          }
        }, 300);
      },
      error: (err) => {
        console.error('Error updating progress:', err);
      }
    });
  }

  goToNextLesson() {
    const nextLesson = this.nextLesson();

    if (!nextLesson) {
      this.router.navigate(['/courses/category', this.categorySlug()]);
      return;
    }

    this.router.navigate(['/courses', this.courseId(), 'lessons', nextLesson.id]);
  }

  openLevel(level: number) {
    const firstLevelLesson = this.lessonsByLevel(level)[0];

    if (firstLevelLesson) {
      this.router.navigate(['/courses', this.courseId(), 'lessons', firstLevelLesson.id]);
    }
  }

  lessonsByLevel(level: number): Lesson[] {
    return this.courseLessons().filter(item => item.nivel === level);
  }

  private loadProgress() {
    this.platform.getProgress().subscribe(courses => {
      const selectedCourse = courses.find(course => course.id === this.courseId());
      const progress = selectedCourse?.progreso || 0;
      this.progress.set(progress);
      this.lessonCompleted.set(progress >= this.getLessonProgressThreshold());
    });
  }

  private getLessonProgressThreshold(): number {
    const courseLessons = this.courseLessons();
    const index = Math.max(0, this.lessonIndex());
    return Math.round(((index + 1) / (courseLessons.length || 1)) * 100);
  }

  private getProgressAfterCurrentLesson(): number {
    return Math.max(this.progress(), this.getLessonProgressThreshold());
  }

  private saveCurrentLessonProgress() {
    if (!this.lesson()) {
      return;
    }

    const finalProgress = this.getProgressAfterCurrentLesson();
    this.platform.saveProgressSnapshot(this.courseId(), finalProgress);
    this.platform.updateProgress(this.courseId(), finalProgress).subscribe();
    this.progress.set(finalProgress);
    this.lessonCompleted.set(true);
  }

  courseIcon(): string {
    const name = this.course()?.nombre.toLowerCase() || '';

    if (name.includes('enfermer')) return 'medical_services';
    if (name.includes('farmacia')) return 'local_pharmacy';
    if (name.includes('bancario')) return 'account_balance';
    if (name.includes('secretaria')) return 'assignment_ind';
    if (name.includes('inform')) return 'computer';

    return 'school';
  }

  activityIcon(type: Lesson['tipo']): string {
    if (type === 'video') return 'play_circle';
    if (type === 'tarea') return 'assignment';
    if (type === 'infografia') return 'insert_chart';
    return 'quiz';
  }

  activityLabel(type: Lesson['tipo']): string {
    if (type === 'video') return 'Video';
    if (type === 'tarea') return 'Tarea';
    if (type === 'infografia') return 'Infografia';
    return 'Examen';
  }

  infographicPoints(): string[] {
    return [
      'Conceptos clave del nivel',
      'Buenas practicas profesionales',
      'Pasos para aplicar lo aprendido'
    ];
  }

  isSecretariaInfographic(lesson: Lesson): boolean {
    return (lesson as Lesson & { imageUrl?: string }).imageUrl === 'secretaria-servicio-cliente-nivel-1';
  }

  secretariaInfographicSections() {
    return [
      {
        icon: '🔔',
        title: 'Recibe con amabilidad',
        items: [
          { icon: '😄', text: 'Saluda siempre con\nuna sonrisa y contacto visual' },
          { icon: '🧍', text: 'Presentate y ofrece\ntu ayuda' },
          { icon: '📝', text: 'Escucha atentamente\ny muestra interes' },
          { icon: '🕘', text: 'Se puntual y\norganizado/a' },
          { icon: '💬', text: 'Usa un lenguaje claro,\ncortes y profesional' }
        ]
      },
      {
        icon: '📞',
        title: 'Comunicacion efectiva',
        items: [
          { icon: '🎧', text: 'Contesta llamadas\ncon un saludo formal' },
          { icon: '📝', text: 'Toma mensajes con\nclaridad y precision' },
          { icon: '👩', text: 'Brinda informacion\nveraz y actualizada' },
          { icon: '✉️', text: 'Da seguimiento a\nsolicitudes y mensajes' },
          { icon: '✅', text: 'Confirma que el cliente\nquedo satisfecho' }
        ]
      },
      {
        icon: '👥',
        title: 'Atiende con excelencia',
        items: [
          { icon: '👩‍👩‍👧‍👧', text: 'Trata a cada persona con\nrespeto y empatia' },
          { icon: '👍', text: 'Anticipa las necesidades\ndel cliente' },
          { icon: '🛡️', text: 'Manten la confidencialidad\nde la informacion' },
          { icon: '🧩', text: 'Soluciona problemas con\nactitud proactiva' },
          { icon: '❤', text: 'Despedes con amabilidad\ny agradecimiento' }
        ]
      },
      {
        icon: '⭐',
        title: 'Cuida tu imagen y entorno',
        items: [
          { icon: '👕', text: 'Usa un uniforme o vestimenta\nadecuada y presentable' },
          { icon: '🪴', text: 'Manten tu area de trabajo\nlimpia y ordenada' },
          { icon: '✨', text: 'Tu actitud positiva tambien\nes tu carta de presentacion' },
          { icon: '🏆', text: 'Pequenos detalles\nhacen grandes diferencias' },
          { icon: '⭐', text: 'Procura una experiencia\nmemorable' }
        ]
      }
    ];
  }

  categorySlug(): string {
    return createCourseSlug(this.course()?.categoria || '');
  }

  private scheduleVideoCompletion() {
    if (!isPlatformBrowser(this.platformId) || !this.lesson()?.videoUrl) {
      return;
    }

    this.videoCompletionTimer = setTimeout(() => {
      if (!this.videoFinished()) {
        this.videoFinished.set(true);
      }
      this.videoCompletionTimer = null;
    }, this.lessonDurationInMs() + 1000); // +1s de buffer
  }

  private redirectInvalidLesson(): boolean {
    if (this.lesson()) {
      return false;
    }

    const firstLesson = this.courseLessons()[0];

    if (firstLesson) {
      this.router.navigate(['/courses', this.courseId(), 'lessons', firstLesson.id], { replaceUrl: true });
      return true;
    }

    this.router.navigate(['/courses'], { replaceUrl: true });
    return true;
  }

  private clearVideoCompletionTimer() {
    if (this.videoCompletionTimer) {
      clearTimeout(this.videoCompletionTimer);
      this.videoCompletionTimer = null;
    }
  }

  private lessonDurationInMs(): number {
    const duration = this.lesson()?.duracion || '';
    const timeParts = duration.match(/^(\d+):(\d{2})$/);

    if (timeParts) {
      return (Number(timeParts[1]) * 60 + Number(timeParts[2])) * 1000;
    }

    const minutes = Number(duration.match(/\d+/)?.[0] || 1);
    return minutes * 60 * 1000;
  }
}
