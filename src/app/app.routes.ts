import {Routes} from '@angular/router';
import { authGuard } from './guards/auth';

export const routes: Routes = [
  { 
    path: '', 
    loadComponent: () => import('./pages/home/home').then(m => m.Home) 
  },
  { 
    path: 'courses', 
    loadComponent: () => import('./pages/courses/courses').then(m => m.Courses) 
  },
  {
    path: 'courses/category/:slug',
    loadComponent: () => import('./pages/course-category/course-category').then(m => m.CourseCategory)
  },
  {
    path: 'courses/:id/lessons',
    loadComponent: () => import('./pages/course-lessons/course-lessons').then(m => m.CourseLessons),
    canActivate: [authGuard]
  },
  {
    path: 'courses/:id/lessons/:lessonId',
    loadComponent: () => import('./pages/lesson-detail/lesson-detail').then(m => m.LessonDetail),
    canActivate: [authGuard]
  },
  { 
    path: 'login', 
    loadComponent: () => import('./pages/login/login').then(m => m.Login) 
  },
  { 
    path: 'about', 
    loadComponent: () => import('./pages/about/about').then(m => m.About) 
  },
  { 
    path: 'contact', 
    loadComponent: () => import('./pages/contact/contact').then(m => m.Contact) 
  },
  {
    path: 'certificate',
    loadComponent: () => import('./pages/certificate-view/certificate-view').then(m => m.CertificateView)
  },
  {
    path: 'certificate.pdf',
    loadComponent: () => import('./pages/certificate-view/certificate-view').then(m => m.CertificateView)
  },
  { 
    path: 'dashboard', 
    loadComponent: () => import('./pages/dashboard/dashboard').then(m => m.Dashboard),
    canActivate: [authGuard]
  },
  { 
    path: '**', 
    redirectTo: '' 
  }
];
