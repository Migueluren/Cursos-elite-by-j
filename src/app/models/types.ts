export interface User {
  id: number;
  nombre: string;
  email: string;
  role?: 'user' | 'admin';
}

export interface Course {
  id: number;
  nombre: string;
  categoria: string;
  descripcion: string;
  duracion: string;
  progreso?: number;
  completado?: number;
}

export interface Lesson {
  id: number;
  cursoId: number;
  nivel: number;
  tipo: 'video' | 'tarea' | 'infografia' | 'examen';
  titulo: string;
  descripcion: string;
  duracion: string;
  videoUrl?: string;
  imageUrl?: string;
}

export interface AuditLog {
  id: number;
  usuario: string;
  accion: string;
  estado: string;
  fecha: string;
  ip: string;
  dispositivo: string;
}

export interface Certificate {
  nombreUsuario: string;
  nombreCurso: string;
  qrCode: string;
  fecha: string;
  certificateUrl?: string;
}
