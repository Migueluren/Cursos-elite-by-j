import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import { COURSE_LESSONS } from '../../data/catalog-courses';

@Component({
  selector: 'app-course-lessons',
  standalone: true,
  template: ``,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CourseLessons implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  ngOnInit() {
    const courseId = Number(this.route.snapshot.paramMap.get('id') || 0);
    const firstLesson = COURSE_LESSONS.find(lesson => lesson.cursoId === courseId);

    if (firstLesson) {
      this.router.navigate(['/courses', courseId, 'lessons', firstLesson.id], { replaceUrl: true });
      return;
    }

    this.router.navigate(['/courses'], { replaceUrl: true });
  }
}
