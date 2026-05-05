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
  selector: 'app-courses',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule, RouterLink],
  template: `
    <div class="min-h-screen pt-32 pb-20">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-20 space-y-6">
          <h1 class="text-5xl md:text-7xl font-black text-white tracking-tighter uppercase">
            Nuestros <span class="gradient-text italic">Cursos</span>
          </h1>
          <p class="text-xl text-slate-400 max-w-2xl mx-auto">
            Explora nuestra seleccion de formaciones diseñadas para llevar tu carrera al siguiente nivel profesional.
          </p>
        </div>

        <div class="frosted-glass rounded-[2.5rem] p-8 md:p-12 space-y-16">
          @for (group of groupedCourses(); track group.categoria) {
            <section class="course-category">
              <a [routerLink]="['/courses/category', categorySlug(group.categoria)]" class="inline-flex items-center gap-3 text-2xl md:text-3xl font-black text-white mb-8 tracking-tight hover:text-indigo-400 transition-colors">
                {{ group.categoria }}
                <mat-icon>arrow_forward</mat-icon>
              </a>
              <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-x-8 gap-y-12">
                @for (course of group.courses; track course.id; let index = $index) {
                  <a [routerLink]="['/courses', course.id, 'lessons', firstLessonId(course.id)]" class="group course-item flex flex-col items-center text-center">
                    <div class="w-28 h-28 md:w-32 md:h-32 rounded-full bg-slate-950 border-[6px] border-slate-700 shadow-[0_8px_22px_rgba(0,0,0,0.45)] p-2 transition-transform group-hover:-translate-y-1">
                      <div class="w-full h-full rounded-full flex items-center justify-center" [class]="courseColor(index)">
                        <mat-icon class="!text-5xl !w-auto !h-auto text-white">{{ courseIcon(course.nombre) }}</mat-icon>
                      </div>
                    </div>
                    <h3 class="mt-4 text-base leading-snug text-slate-300 group-hover:text-white transition-colors">{{ course.nombre }}</h3>
                  </a>
                }
              </div>
            </section>
          }
        </div>
      </div>
    </div>
  `,
  styles: `
    :host { display: block; }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Courses implements OnInit {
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
    setTimeout(() => {
      const items = document.querySelectorAll('.course-item');
      if (items.length > 0) {
        animate(items, { opacity: [0, 1], y: [30, 0] }, {
          delay: stagger(0.1),
          duration: 0.8,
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
