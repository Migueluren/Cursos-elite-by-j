import { ChangeDetectionStrategy, Component, computed, inject, signal, OnInit, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { animate, stagger } from 'motion';
import { PlatformService } from '../../services/platform';
import { Course } from '../../models/types';
import { COURSE_CATEGORY_ORDER, COURSE_LESSONS, createCourseSlug } from '../../data/catalog-courses';

interface CourseCategoryGroup {
  categoria: string;
  courses: Course[];
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule, RouterLink],
  template: `
    <div class="relative overflow-hidden">
      <section class="relative pt-20 pb-32 overflow-hidden">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center hero-content">
          <span class="inline-block px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-bold uppercase tracking-widest mb-8 animate-pulse">
            Formacion profesional a tu ritmo
          </span>
          <div class="mb-8 flex flex-col items-center">
            <div class="w-28 h-28 md:w-36 md:h-36 rounded-full bg-slate-950 border-[6px] border-slate-700 shadow-[0_14px_36px_rgba(0,0,0,0.45)] flex items-center justify-center mb-6">
              <mat-icon class="!text-7xl md:!text-8xl !w-auto !h-auto text-amber-400">rocket_launch</mat-icon>
            </div>
            <h1 class="text-5xl md:text-7xl font-black tracking-tight text-white leading-none">
              Cursos &Eacute;lite
              <span class="block text-3xl md:text-5xl mt-3 text-amber-400">by J</span>
            </h1>
            <p class="mt-5 text-lg md:text-xl text-slate-300 font-medium tracking-wide">formaci&oacute;n que marca la diferencia</p>
          </div>
          <div class="flex flex-wrap justify-center gap-6">
            <button mat-flat-button color="primary" routerLink="/login" class="!px-10 !py-7 !text-lg !rounded-2xl !font-black shadow-2xl shadow-indigo-500/40 hover:scale-105 transition-transform active:scale-95">
              EMPEZAR AHORA
            </button>
          </div>
        </div>
      </section>

      <section class="py-20">
        <div class="max-w-7xl mx-auto px-4">
        <div class="frosted-glass rounded-[2.5rem] p-8 md:p-12">
          <div class="flex flex-col md:flex-row justify-between items-start md:items-end mb-16 gap-4">
            <div>
              <h2 class="text-4xl font-bold text-white mb-2">Explora el Catálogo</h2>
              <p class="text-slate-500">Diseñados para convertirte en un profesional altamente competitivo.</p>
            </div>
          </div>

          <div class="space-y-16 courses-grid">
            @for (group of groupedCourses(); track group.categoria) {
              <section class="course-category">
                <a [routerLink]="['/courses/category', categorySlug(group.categoria)]" class="inline-flex items-center gap-3 text-2xl md:text-3xl font-black text-white mb-8 tracking-tight hover:text-indigo-400 transition-colors">
                  {{ group.categoria }}
                  <mat-icon>arrow_forward</mat-icon>
                </a>
                <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-x-8 gap-y-12">
                  @for (course of group.courses; track course.id; let index = $index) {
                    <a [routerLink]="['/courses', course.id, 'lessons', firstLessonId(course.id)]" class="group course-card flex flex-col items-center text-center">
                      <div class="w-28 h-28 md:w-32 md:h-32 rounded-full bg-slate-950 border-[6px] border-slate-700 shadow-[0_8px_22px_rgba(0,0,0,0.45)] p-2 transition-transform group-hover:-translate-y-1">
                        <div class="w-full h-full rounded-full flex items-center justify-center" [class]="courseColor(index)">
                          <mat-icon class="!text-5xl !w-auto !h-auto text-white">{{ courseIcon(course.nombre) }}</mat-icon>
                        </div>
                      </div>
                      <h4 class="mt-4 text-base leading-snug text-slate-300 group-hover:text-white transition-colors">{{ course.nombre }}</h4>
                    </a>
                  }
                </div>
              </section>
            }
          </div>
        </div>
        </div>
      </section>
    </div>
  `,
  styles: `
    :host { display: block; }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home implements OnInit {
  private platformService = inject(PlatformService);
  private platformId = inject(PLATFORM_ID);

  courses = signal<Course[]>([]);
  groupedCourses = computed<CourseCategoryGroup[]>(() => this.groupCoursesByCategory(this.courses()));

  ngOnInit() {
    this.platformService.getCourses().subscribe(data => {
      this.courses.set(data);
      if (isPlatformBrowser(this.platformId)) {
        this.animateEntrance();
      }
    });
  }

  private animateEntrance() {
    if (!isPlatformBrowser(this.platformId)) return;

    animate('.hero-content', { opacity: [0, 1], y: [40, 0] }, { duration: 0.8, ease: 'easeOut' });

    setTimeout(() => {
      const cards = document.querySelectorAll('.course-card');
      if (cards.length > 0) {
        animate(cards, { opacity: [0, 1], y: [20, 0] }, {
          delay: stagger(0.1),
          duration: 0.6,
          ease: 'easeOut'
        });
      }
    }, 100);
  }

  private groupCoursesByCategory(courses: Course[]): CourseCategoryGroup[] {
    return COURSE_CATEGORY_ORDER
      .map(categoria => ({
        categoria,
        courses: courses.filter(course => course.categoria === categoria)
      }))
      .filter(group => group.courses.length > 0);
  }

  categorySlug(category: string): string {
    return createCourseSlug(category);
  }

  courseIcon(name: string): string {
    const normalized = name.toLowerCase();

    if (normalized.includes('enfermer')) return 'medical_services';
    if (normalized.includes('farmacia')) return 'local_pharmacy';
    if (normalized.includes('bancario')) return 'account_balance';
    if (normalized.includes('secretaria')) return 'assignment_ind';
    if (normalized.includes('barber')) return 'content_cut';
    if (normalized.includes('maquillaje')) return 'face';
    if (normalized.includes('uñas') || normalized.includes('unas')) return 'back_hand';
    if (normalized.includes('cejas')) return 'visibility';
    if (normalized.includes('inform')) return 'computer';
    if (normalized.includes('celulares')) return 'phone_iphone';
    if (normalized.includes('ingl')) return 'translate';

    return 'school';
  }

  courseColor(index: number): string {
    const colors = ['bg-rose-500', 'bg-amber-500', 'bg-teal-500', 'bg-lime-500', 'bg-orange-500', 'bg-sky-500'];
    return colors[index % colors.length];
  }

  firstLessonId(courseId: number): number | undefined {
    return COURSE_LESSONS.find(lesson => lesson.cursoId === courseId)?.id;
  }
}
