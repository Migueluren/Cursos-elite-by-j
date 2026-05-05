import { ChangeDetectionStrategy, Component, inject, signal, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { PlatformService } from '../../services/platform';
import { AuditLog } from '../../models/types';

@Component({
  selector: 'app-audit',
  standalone: true,
  imports: [CommonModule, FormsModule, MatTableModule, MatInputModule, MatIconModule, MatButtonModule],
  template: `
    <div class="max-w-7xl mx-auto px-4 py-12 relative z-10">
      <header class="mb-12 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 class="text-4xl font-black tracking-tight text-white mb-2 uppercase">Registro de <span class="text-indigo-400">Seguridad</span></h1>
          <p class="text-slate-400 font-medium italic">Historial de acceso y acciones críticas del sistema</p>
        </div>
        <div class="flex flex-wrap gap-4 items-center">
          <div class="flex items-center gap-4 bg-white/5 backdrop-blur-md border border-white/10 px-6 py-3 rounded-2xl">
            <mat-icon class="text-indigo-400">security</mat-icon>
            <span class="text-[10px] font-black uppercase tracking-widest text-slate-300">Auditoría Élite v2.0</span>
          </div>
          <button (click)="printReport()" class="w-12 h-12 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-white transition-all">
            <mat-icon>print</mat-icon>
          </button>
        </div>
      </header>

      <div class="frosted-glass rounded-[2rem] overflow-hidden shadow-2xl shadow-indigo-500/5 mb-8">
        <div class="p-8 border-b border-white/5 flex flex-col md:flex-row gap-6 items-center">
          <div class="relative flex-1 w-full group">
            <mat-icon class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors">search</mat-icon>
            <input 
              type="text" 
              [(ngModel)]="searchTerm" 
              placeholder="BUSCAR EN LOS REGISTROS DE ÉLITE..."
              class="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-white font-mono text-xs uppercase tracking-widest placeholder:text-slate-600"
            >
          </div>
          <div class="flex items-center gap-3 px-6 py-4 bg-indigo-500/5 rounded-2xl border border-indigo-500/10">
             <span class="text-[10px] font-black text-indigo-400 uppercase tracking-widest">{{ filteredLogs().length }} REGISTROS ENCONTRADOS</span>
          </div>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-white/5 border-b border-white/10 uppercase tracking-[0.2em] text-[10px] font-black text-slate-500">
                <th class="px-8 py-6">Usuario</th>
                <th class="px-8 py-6">Acción</th>
                <th class="px-8 py-6">Estado / Detalle</th>
                <th class="px-8 py-6">Fecha y Hora</th>
                <th class="px-8 py-6">Terminal IP</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-white/5">
              @for (log of filteredLogs(); track log.id) {
                <tr class="group hover:bg-white/2 transition-colors">
                  <td class="px-8 py-6">
                    <div class="flex items-center gap-3">
                      <div class="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400 text-[10px] font-black border border-indigo-500/20">
                        {{ (log.usuario || 'SI').substring(0,2).toUpperCase() }}
                      </div>
                      <span class="text-xs font-bold text-white group-hover:text-indigo-400 transition-colors uppercase tracking-wider">{{ log.usuario || 'SISTEMA' }}</span>
                    </div>
                  </td>
                  <td class="px-8 py-6">
                    <span class="px-3 py-1 rounded-md text-[9px] font-black uppercase tracking-widest border" 
                      [class.bg-green-500/10]="log.accion === 'LOGIN_EXITOSO'"
                      [class.text-green-400]="log.accion === 'LOGIN_EXITOSO'"
                      [class.border-green-500/20]="log.accion === 'LOGIN_EXITOSO'"
                      [class.bg-indigo-500/10]="log.accion === 'CERTIFICADO_GENERADO'"
                      [class.text-indigo-400]="log.accion === 'CERTIFICADO_GENERADO'"
                      [class.border-indigo-500/20]="log.accion === 'CERTIFICADO_GENERADO'"
                      [class.bg-amber-500/10]="log.accion === 'CURSO_COMPLETADO'"
                      [class.text-amber-400]="log.accion === 'CURSO_COMPLETADO'"
                      [class.border-amber-500/20]="log.accion === 'CURSO_COMPLETADO'"
                    >
                      {{ log.accion.replace('_', ' ') }}
                    </span>
                  </td>
                  <td class="px-8 py-6">
                    <p class="text-xs text-slate-400 font-medium italic">{{ log.estado }}</p>
                  </td>
                  <td class="px-8 py-6">
                    <span class="text-xs font-bold text-slate-400">{{ log.fecha | date:'dd/MM HH:mm:ss' }}</span>
                  </td>
                  <td class="px-8 py-6">
                    <div class="flex flex-col">
                      <span class="font-mono text-[10px] text-slate-500 tracking-tighter">{{ log.ip }}</span>
                      <span class="text-[9px] text-slate-600 truncate max-w-[120px] uppercase font-bold">{{ log.dispositivo }}</span>
                    </div>
                  </td>
                </tr>
              }
              @if (filteredLogs().length === 0) {
                <tr>
                  <td colspan="5" class="py-32 text-center">
                    <mat-icon class="!text-5xl text-slate-800 mb-4">security_update_warning</mat-icon>
                    <p class="text-xs font-black text-slate-600 uppercase tracking-widest">Sin registros coincidentes</p>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: `
    :host { display: block; }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Audit implements OnInit {
  private platform = inject(PlatformService);
  
  logs = signal<AuditLog[]>([]);
  searchTerm = signal('');

  filteredLogs = computed(() => {
    const term = this.searchTerm().toLowerCase();
    if (!term) return this.logs();
    return this.logs().filter(log => 
      (log.usuario?.toLowerCase() || '').includes(term) ||
      log.accion.toLowerCase().includes(term) ||
      log.estado.toLowerCase().includes(term)
    );
  });

  ngOnInit() {
    this.platform.getAuditLogs().subscribe(data => {
      this.logs.set(data);
    });
  }

  printReport() {
    window.print();
  }
}
