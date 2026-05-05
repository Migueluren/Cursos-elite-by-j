import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-certificate-view',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule],
  template: `
    <main class="min-h-screen bg-slate-950 px-4 py-8">
      <div class="max-w-6xl mx-auto flex flex-col gap-6">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p class="text-xs font-black uppercase tracking-widest text-yellow-500">Cursos Elite by J</p>
            <h1 class="text-2xl font-black text-white">Certificado digital</h1>
          </div>
          <div class="flex gap-3">
            <a
              mat-flat-button
              color="primary"
              [href]="pdfUrl()"
              target="_blank"
              rel="noopener"
              [class.pointer-events-none]="!pdfUrl()"
            >
              <mat-icon>open_in_new</mat-icon>
              Abrir PDF
            </a>
            <button mat-flat-button type="button" (click)="downloadPDF()">
              <mat-icon>download</mat-icon>
              Descargar
            </button>
          </div>
        </div>

        <section class="bg-white rounded-md overflow-hidden shadow-2xl">
          <div class="relative bg-white text-center min-h-[620px] p-10 md:p-14 overflow-hidden">
            <div class="absolute inset-10 border-[5px] border-[#b88a2a] pointer-events-none"></div>
            <div class="absolute left-0 top-0 w-56 h-40 bg-[#071936]" style="clip-path: polygon(0 0, 100% 0, 0 100%);"></div>
            <div class="absolute left-0 top-0 w-48 h-32 bg-[#102b58]" style="clip-path: polygon(0 0, 100% 0, 0 100%);"></div>
            <div class="absolute left-10 top-0 w-5 h-48 bg-[#d7a947] rotate-45 origin-top"></div>
            <div class="absolute right-0 bottom-0 w-72 h-44 bg-[#071936]" style="clip-path: polygon(100% 0, 100% 100%, 0 100%);"></div>
            <div class="absolute right-0 bottom-0 w-52 h-32 bg-[#102b58]" style="clip-path: polygon(100% 0, 100% 100%, 0 100%);"></div>
            <div class="absolute right-20 bottom-0 w-5 h-52 bg-[#d7a947] rotate-45 origin-bottom"></div>

            <div class="relative z-10 max-w-3xl mx-auto pt-2">
              <p class="text-base font-black uppercase tracking-widest text-slate-900 mb-5">Cursos Elite by J</p>
              <h2 class="text-5xl md:text-6xl font-black text-slate-950 uppercase tracking-tight leading-none">Certificado</h2>
              <div class="relative mx-auto mt-3 mb-7 w-[360px] max-w-full h-14">
                <div class="absolute inset-x-6 top-2 h-11 bg-gradient-to-r from-[#8a5a16] via-[#f5d27a] to-[#8a5a16] shadow-lg"></div>
                <div class="absolute left-0 top-2 w-12 h-11 bg-[#6d4311]" style="clip-path: polygon(100% 0, 100% 100%, 0 65%);"></div>
                <div class="absolute right-0 top-2 w-12 h-11 bg-[#6d4311]" style="clip-path: polygon(0 0, 100% 65%, 0 100%);"></div>
                <span class="absolute inset-0 flex items-center justify-center text-xl font-black uppercase text-slate-950 tracking-wide">De reconocimiento</span>
              </div>
              <p class="font-serif text-xl text-slate-950 mb-5">Otorgado a:</p>
              <h3 class="font-serif italic text-5xl md:text-6xl font-black text-slate-950 leading-tight">{{ student() }}</h3>
              <div class="flex items-center justify-center gap-2 my-5">
                <span class="h-px w-48 bg-[#b88a2a]"></span>
                <span class="w-2 h-2 rotate-45 border border-[#b88a2a]"></span>
                <span class="h-px w-48 bg-[#b88a2a]"></span>
              </div>
              <p class="max-w-xl mx-auto text-base text-slate-800 leading-relaxed">
                Por demostrar compromiso, disciplina y dedicacion al completar exitosamente el curso de
                <strong class="font-black uppercase">{{ course() }}</strong>.
              </p>
            </div>

            <div class="relative z-10 max-w-3xl mx-auto mt-10 grid grid-cols-2 items-end gap-8">
              <div class="text-center">
                <div class="mx-auto mb-2 w-40 h-px bg-[#b88a2a]"></div>
                <p class="font-black text-sm text-slate-950">Cursos Elite by J</p>
                <p class="text-xs text-slate-700">Direccion academica</p>
              </div>
              <div class="text-center">
                <div class="mx-auto w-20 h-20 rounded-full border-2 border-[#d7a947] grid place-items-center text-[#b88a2a] text-3xl">★</div>
                <p class="mt-2 text-xs text-slate-700">Fecha: {{ date() }}</p>
              </div>
            </div>
          </div>
        </section>

        @if (safePdfUrl()) {
          <iframe class="w-full h-[70vh] rounded-md bg-white" [src]="safePdfUrl()" title="PDF del certificado"></iframe>
        }
      </div>
    </main>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CertificateView implements OnInit {
  private route = inject(ActivatedRoute);
  private sanitizer = inject(DomSanitizer);

  student = signal('Estudiante');
  course = signal('Curso');
  date = signal(new Date().toLocaleDateString());
  certificateId = signal('CERTIFICADO');
  pdfUrl = signal('');
  safePdfUrl = computed<SafeResourceUrl | null>(() => {
    const url = this.pdfUrl();
    return url ? this.sanitizer.bypassSecurityTrustResourceUrl(url) : null;
  });

  async ngOnInit() {
    const params = this.route.snapshot.queryParamMap;
    this.student.set(params.get('student') || 'Estudiante');
    this.course.set(params.get('course') || 'Curso');
    this.date.set(params.get('date') || new Date().toLocaleDateString());
    this.certificateId.set(params.get('id') || 'CERTIFICADO');

    const doc = await this.createCertificatePdf();
    const pdfUrl = URL.createObjectURL(doc.output('blob'));
    this.pdfUrl.set(pdfUrl);

    if (this.opensPdfDirectly()) {
      globalThis.location.href = pdfUrl;
    }
  }

  async downloadPDF() {
    const doc = await this.createCertificatePdf();
    doc.save(`Certificado-${this.course()}-${this.student()}.pdf`);
  }

  private async createCertificatePdf() {
    const { jsPDF } = await import('jspdf');
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4'
    });

    this.drawCertificate(doc, await this.createQrCode(globalThis.location?.href || this.certificateId()));
    return doc;
  }

  private drawCertificate(doc: any, qrCode: string) {
    doc.setFillColor(255, 255, 255);
    doc.rect(0, 0, 297, 210, 'F');

    doc.setFillColor(7, 25, 54);
    doc.triangle(0, 0, 70, 0, 0, 55, 'F');
    doc.setFillColor(16, 43, 88);
    doc.triangle(0, 0, 56, 0, 0, 42, 'F');
    doc.setFillColor(215, 169, 71);
    doc.triangle(28, 0, 33, 0, 0, 62, 'F');
    doc.setFillColor(7, 25, 54);
    doc.triangle(297, 95, 297, 210, 178, 210, 'F');
    doc.setFillColor(16, 43, 88);
    doc.triangle(297, 125, 297, 210, 205, 210, 'F');
    doc.setFillColor(215, 169, 71);
    doc.triangle(258, 210, 264, 210, 297, 130, 'F');

    doc.setDrawColor(184, 138, 42);
    doc.setLineWidth(2);
    doc.rect(20, 12, 257, 186);

    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.text('CURSOS ELITE BY J', 148.5, 28, { align: 'center' });
    doc.setFontSize(30);
    doc.text('CERTIFICADO', 148.5, 48, { align: 'center' });

    doc.setFillColor(138, 90, 22);
    doc.triangle(93, 55, 105, 55, 105, 70, 'F');
    doc.triangle(204, 55, 192, 55, 192, 70, 'F');
    doc.setFillColor(215, 169, 71);
    doc.rect(105, 55, 87, 15, 'F');
    doc.setFontSize(13);
    doc.text('DE RECONOCIMIENTO', 148.5, 65, { align: 'center' });

    doc.setFont('times', 'normal');
    doc.setFontSize(16);
    doc.text('Otorgado a:', 148.5, 84, { align: 'center' });
    doc.setFont('times', 'italic');
    doc.setFontSize(34);
    doc.text(this.student(), 148.5, 106, { align: 'center' });

    doc.setDrawColor(184, 138, 42);
    doc.setLineWidth(0.5);
    doc.line(78, 113, 219, 113);
    doc.rect(147, 111.5, 3, 3);

    doc.setFont('times', 'normal');
    doc.setFontSize(13);
    const text = doc.splitTextToSize(
      `Por demostrar compromiso, disciplina y dedicacion al completar exitosamente el curso de ${this.course().toUpperCase()}.`,
      115
    );
    doc.text(text, 148.5, 127, { align: 'center' });

    doc.addImage(qrCode, 'PNG', 45, 154, 28, 28);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.text('CODIGO QR', 59, 187, { align: 'center' });
    doc.line(119, 170, 178, 170);
    doc.setFontSize(10);
    doc.text('Cursos Elite by J', 148.5, 177, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.text('Direccion academica', 148.5, 183, { align: 'center' });
    doc.text(`Fecha: ${this.date()}`, 230, 183, { align: 'center' });
  }

  private async createQrCode(value: string): Promise<string> {
    const QRCode = await import('qrcode');
    return QRCode.toDataURL(value, { width: 180, margin: 2 });
  }

  private opensPdfDirectly(): boolean {
    return typeof globalThis.location !== 'undefined' && globalThis.location.pathname.endsWith('/certificate.pdf');
  }
}
