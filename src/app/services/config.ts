import { Injectable, signal, effect } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ConfigService {
  platformName = signal<string>('Cursos Élite by J');
  theme = signal<'light' | 'dark'>('dark');

  constructor() {
    this.loadConfig();
    
    // Persist config changes
    effect(() => {
      if (typeof window !== 'undefined') {
        localStorage.setItem('platformName', this.platformName());
        localStorage.setItem('theme', this.theme());
        
        if (this.theme() === 'dark') {
          document.documentElement.classList.add('dark');
          document.documentElement.classList.remove('light');
        } else {
          document.documentElement.classList.add('light');
          document.documentElement.classList.remove('dark');
        }
      }
    });
  }

  toggleTheme() {
    this.theme.update(t => t === 'light' ? 'dark' : 'light');
  }

  private loadConfig() {
    if (typeof window !== 'undefined') {
      const savedName = localStorage.getItem('platformName');
      const savedTheme = localStorage.getItem('theme') as 'light' | 'dark';
      
      if (savedName) this.platformName.set(savedName);
      if (savedTheme) this.theme.set(savedTheme);
      else {
        // Default to dark for this app's aesthetic
        this.theme.set('dark');
      }
    }
  }
}
