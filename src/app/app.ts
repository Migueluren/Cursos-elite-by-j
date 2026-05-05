import {ChangeDetectionStrategy, Component} from '@angular/core';
import {RouterOutlet} from '@angular/router';
import {Navbar} from './components/navbar/navbar';
import {Footer} from './components/footer/footer';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-root',
  imports: [RouterOutlet, Navbar, Footer],
  template: `
    <div class="fixed inset-0 overflow-hidden -z-10 bg-slate-950 light:bg-slate-50 transition-colors duration-500">
      <div class="bg-blur-indigo"></div>
      <div class="bg-blur-purple"></div>
    </div>
    
    <div class="min-h-screen flex flex-col relative z-10">
      <app-navbar></app-navbar>
      <main class="flex-grow pt-16">
        <router-outlet></router-outlet>
      </main>
      <app-footer></app-footer>
    </div>
  `,
  styles: `
    :host { display: block; }
  `
})
export class App {}
