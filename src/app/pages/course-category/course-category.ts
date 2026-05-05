import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { PlatformService } from '../../services/platform';
import { Course } from '../../models/types';
import { COURSE_LESSONS, findCategoryBySlug } from '../../data/catalog-courses';

@Component({
  selector: 'app-course-category',
  standalone: true,
  imports: [CommonModule, RouterLink, MatButtonModule, MatIconModule],
  template: `
    <div class="min-h-[calc(100vh-4rem)] px-4 py-10">
      <div class="max-w-7xl mx-auto">
      <header class="mb-12 flex flex-col gap-5">
        <a routerLink="/courses" class="text-xs font-black uppercase tracking-widest text-rose-400 hover:text-rose-300 flex items-center gap-2 w-fit">
          <mat-icon class="!text-sm">arrow_back</mat-icon>
          Catalogo
        </a>
        <div>
          <p class="text-[10px] font-black uppercase tracking-[0.28em] text-slate-500 mb-3">Categoria</p>
          <h1 class="text-4xl md:text-6xl font-black text-white tracking-tight">{{ categoryName() || 'Cursos' }}</h1>
        </div>
      </header>

      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-x-8 gap-y-12">
        @for (course of categoryCourses(); track course.id; let index = $index) {
          <a [routerLink]="['/courses', course.id, 'lessons', firstLessonId(course.id)]" class="group flex flex-col items-center text-center">
            <div class="w-28 h-28 md:w-32 md:h-32 rounded-full bg-slate-950 border-[6px] border-slate-700 shadow-[0_8px_22px_rgba(0,0,0,0.45)] p-2 transition-transform group-hover:-translate-y-1">
              <div class="w-full h-full rounded-full flex items-center justify-center" [class]="courseColor(index)">
                <mat-icon class="!text-5xl !w-auto !h-auto text-white">{{ courseIcon(course.nombre) }}</mat-icon>
              </div>
            </div>
            <h2 class="mt-4 text-base leading-snug text-slate-300 group-hover:text-white transition-colors">{{ course.nombre }}</h2>
            <span class="mt-1 text-xs font-bold uppercase tracking-wider text-slate-400">{{ course.duracion }}</span>
          </a>
        }
      </div>

      @if (categoryCourses().length === 0) {
        <div class="frosted-glass rounded-[2rem] p-12 text-center">
          <mat-icon class="text-slate-600 !text-5xl !w-auto !h-auto mb-4">school</mat-icon>
          <p class="text-white font-black uppercase tracking-widest">No hay cursos en esta categoria</p>
        </div>
      }
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CourseCategory implements OnInit {
  private route = inject(ActivatedRoute);
  private platform = inject(PlatformService);

  courses = signal<Course[]>([]);
  categorySlug = signal(this.route.snapshot.paramMap.get('slug') || '');
  categoryName = computed(() => findCategoryBySlug(this.categorySlug()));
  categoryCourses = computed(() => {
    const category = this.categoryName();
    return this.courses().filter(course => category && course.categoria === category);
  });

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      this.categorySlug.set(params.get('slug') || '');
    });

    this.platform.getCourses().subscribe(courses => {
      this.courses.set(courses);
    });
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
