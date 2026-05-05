import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { ConfigService } from '../../services/config';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-about',
  imports: [MatIconModule],
  template: `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
      <div class="text-center mb-16">
        <h1 class="text-4xl md:text-6xl font-bold tracking-tight text-white light:text-slate-900 mb-6 font-sans">
          Sobre <span class="text-indigo-500">Nosotros</span>
        </h1>
        <p class="text-xl text-slate-400 light:text-slate-600 max-w-3xl mx-auto leading-relaxed">
          Transformando el futuro de la educación técnica con excelencia y compromiso.
        </p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
        <div class="relative">
          <div class="aspect-square rounded-[3rem] overflow-hidden shadow-2xl shadow-indigo-500/10 border border-white/10">
            <img src="https://picsum.photos/seed/education/800/800" alt="Nosotros" class="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-700" referrerpolicy="no-referrer">
          </div>
          <!-- Decorative elements -->
          <div class="absolute -bottom-6 -right-6 w-32 h-32 bg-indigo-600 rounded-3xl -z-10 animate-pulse"></div>
          <div class="absolute -top-6 -left-6 w-32 h-32 border border-indigo-600/30 rounded-3xl -z-10"></div>
        </div>

        <div class="space-y-8">
          <div class="space-y-4">
            <h2 class="text-2xl font-bold text-white light:text-slate-900">Nuestra Misión</h2>
            <p class="text-slate-400 light:text-slate-600 leading-relaxed text-lg">
              Nuestra misión es encender la chispa del conocimiento práctico, guiando a cada mente apasionada hacia su máximo potencial profesional. No solo enseñamos habilidades; forjamos el camino hacia una carrera de éxito, con la excelencia como nuestra única brújula.
            </p>
          </div>

          <div class="space-y-4">
            <h2 class="text-2xl font-bold text-white light:text-slate-900">Nuestra Visión</h2>
            <p class="text-slate-400 light:text-slate-600 leading-relaxed text-lg">
              Nos proyectamos como el faro global de la innovación educativa, donde la tecnología y el talento humano se fusionan para crear líderes imparables. Queremos ser el primer paso de cada gran historia de éxito profesional en el mundo moderno.
            </p>
          </div>


        </div>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class About {
  config = inject(ConfigService);
}
