import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import db from '../database';
import QRCode from 'qrcode';
import { jsPDF } from 'jspdf';

export const getCourses = (req: AuthenticatedRequest, res: Response) => {
  const courses = db.prepare('SELECT * FROM cursos').all();
  return res.json(courses);
};

export const getUserProgress = (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user!.id;
  const progress = db.prepare(`
    SELECT
      c.id,
      c.nombre,
      c.categoria,
      c.descripcion,
      c.duracion,
      COALESCE(p.progreso, 0) as progreso,
      COALESCE(p.completado, 0) as completado
    FROM cursos c 
    LEFT JOIN progreso p ON c.id = p.curso_id AND p.usuario_id = ?
  `).all(userId);
  return res.json(progress);
};

export const updateProgress = (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user!.id;
  const { cursoId, progreso } = req.body;
  const completado = progreso >= 100 ? 1 : 0;

  const existing = db.prepare('SELECT id FROM progreso WHERE usuario_id = ? AND curso_id = ?').get(userId, cursoId) as { id: number };

  if (existing) {
    db.prepare('UPDATE progreso SET progreso = ?, completado = ? WHERE id = ?')
      .run(progreso, completado, existing.id);
  } else {
    db.prepare('INSERT INTO progreso (usuario_id, curso_id, progreso, completado) VALUES (?, ?, ?, ?)')
      .run(userId, cursoId, progreso, completado);
  }

  if (completado) {
    // Audit course completion
    const ip = req.ip || 'unknown';
    const ua = req.headers['user-agent'] || 'unknown';
    const userEmail = req.user!.email;
    db.prepare('INSERT INTO auditoria (usuario, accion, estado, ip, dispositivo) VALUES (?, ?, ?, ?, ?)')
      .run(userEmail, 'CURSO_COMPLETADO', `Curso ID: ${cursoId}`, ip, ua);
  }

  return res.json({ message: 'Progreso actualizado', completado });
};

export const generateCertificate = async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user!.id;
  const { cursoId } = req.body;

  try {
    const curso = db.prepare('SELECT nombre FROM cursos WHERE id = ?').get(cursoId) as { nombre: string };
    const usuario = db.prepare('SELECT nombre FROM usuarios WHERE id = ?').get(userId) as { nombre: string };
    const progreso = db.prepare('SELECT completado FROM progreso WHERE usuario_id = ? AND curso_id = ?').get(userId, cursoId) as { completado: number };

    if (!progreso || !progreso.completado) {
      return res.status(400).json({ message: 'Curso no completado' });
    }

    const certId = `CERT-${userId}-${cursoId}-${Date.now()}`;
    const appOrigin = process.env['APP_URL'] || req.get('origin') || `${req.protocol}://${req.get('host')}`;
    const certificateUrl = `${appOrigin.replace(/\/$/, '')}/api/certificates/pdf?${new URLSearchParams({
      id: certId,
      student: usuario.nombre,
      course: curso.nombre,
      date: new Date().toLocaleDateString()
    }).toString()}`;
    const qrCode = await QRCode.toDataURL(certificateUrl);

    db.prepare('INSERT INTO certificados (usuario_id, curso_id, codigo_qr) VALUES (?, ?, ?)')
      .run(userId, cursoId, qrCode);

    // Audit certificate generation
    const ip = req.ip || 'unknown';
    const ua = req.headers['user-agent'] || 'unknown';
    db.prepare('INSERT INTO auditoria (usuario, accion, estado, ip, dispositivo) VALUES (?, ?, ?, ?, ?)')
      .run(req.user!.email, 'CERTIFICADO_GENERADO', `Curso: ${curso.nombre}`, ip, ua);

    return res.json({
      nombreUsuario: usuario.nombre,
      nombreCurso: curso.nombre,
      qrCode,
      fecha: new Date().toLocaleDateString(),
      certificateUrl
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Error al generar certificado' });
  }
};

export const getCertificatePdf = async (req: Request, res: Response) => {
  const student = String(req.query['student'] || 'Estudiante');
  const course = String(req.query['course'] || 'Curso');
  const date = String(req.query['date'] || new Date().toLocaleDateString());
  const id = String(req.query['id'] || 'CERTIFICADO');
  const publicUrl = `${req.protocol}://${req.get('host')}${req.originalUrl}`;
  const qrCode = await QRCode.toDataURL(publicUrl, { width: 180, margin: 2 });
  const doc = createCertificatePdf({ student, course, date, id, qrCode });
  const pdf = Buffer.from(doc.output('arraybuffer'));

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `inline; filename="Certificado-${sanitizeFilename(course)}-${sanitizeFilename(student)}.pdf"`);
  res.setHeader('Content-Length', pdf.length);
  return res.send(pdf);
};

function createCertificatePdf(certificate: { student: string; course: string; date: string; id: string; qrCode: string }) {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4'
  });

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
  doc.text(certificate.student, 148.5, 106, { align: 'center' });

  doc.setDrawColor(184, 138, 42);
  doc.setLineWidth(0.5);
  doc.line(78, 113, 219, 113);
  doc.rect(147, 111.5, 3, 3);

  doc.setFont('times', 'normal');
  doc.setFontSize(13);
  const text = doc.splitTextToSize(
    `Por demostrar compromiso, disciplina y dedicacion al completar exitosamente el curso de ${certificate.course.toUpperCase()}.`,
    115
  );
  doc.text(text, 148.5, 127, { align: 'center' });

  doc.addImage(certificate.qrCode, 'PNG', 45, 154, 28, 28);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.text('CODIGO QR', 59, 187, { align: 'center' });
  doc.line(119, 170, 178, 170);
  doc.setFontSize(10);
  doc.text('Cursos Elite by J', 148.5, 177, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text('Direccion academica', 148.5, 183, { align: 'center' });
  doc.text(`Fecha: ${certificate.date}`, 230, 183, { align: 'center' });

  return doc;
}

function sanitizeFilename(value: string): string {
  return value.replace(/[\\/:*?"<>|]+/g, '-').slice(0, 80);
}

export const getAuditLogs = (req: AuthenticatedRequest, res: Response) => {
  const logs = db.prepare('SELECT * FROM auditoria ORDER BY fecha DESC').all();
  return res.json(logs);
};
