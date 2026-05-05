import { Course, Lesson } from '../models/types';

export const COURSE_CATEGORY_ORDER = [
  'Administración y servicios',
  'Belleza',
  'Salud',
  'Tecnología',
  'Idiomas'
];

export const CATALOG_COURSES: Course[] = [
  {
    id: 1,
    nombre: 'Secretaria, recepcionista y servicio al cliente',
    categoria: 'Administración y servicios',
    descripcion: 'Formación práctica en gestión de oficina, atención al cliente, archivo, redacción comercial y apoyo administrativo.',
    duracion: '40 horas',
    progreso: 0
  },
  {
    id: 2,
    nombre: 'Cajero Bancario',
    categoria: 'Administración y servicios',
    descripcion: 'Aprende manejo de efectivo, cuadre de caja, servicio al cliente, procesos bancarios y prevención de errores operativos.',
    duracion: '30 horas',
    progreso: 0
  },
  {
    id: 3,
    nombre: 'Uñas Acrílicas',
    categoria: 'Belleza',
    descripcion: 'Técnicas de preparación, aplicación, decoración, mantenimiento y retiro seguro de uñas acrílicas.',
    duracion: '24 horas',
    progreso: 0
  },
  {
    id: 4,
    nombre: 'Barbería',
    categoria: 'Belleza',
    descripcion: 'Cortes clásicos y modernos, perfilado, degradados, arreglo de barba, higiene y atención profesional.',
    duracion: '32 horas',
    progreso: 0
  },
  {
    id: 5,
    nombre: 'Maquillaje',
    categoria: 'Belleza',
    descripcion: 'Bases, correcciones, maquillaje social, preparación de piel, colorimetría y técnicas para distintos rostros.',
    duracion: '28 horas',
    progreso: 0
  },
  {
    id: 6,
    nombre: 'Cejas',
    categoria: 'Belleza',
    descripcion: 'Diseño, depilación, perfilado, sombreado y cuidado de cejas según tipo de rostro.',
    duracion: '16 horas',
    progreso: 0
  },
  {
    id: 7,
    nombre: 'Auxiliar de Enfermería',
    categoria: 'Salud',
    descripcion: 'Fundamentos de cuidado al paciente, signos vitales, bioseguridad, primeros auxilios y apoyo clínico básico.',
    duracion: '120 horas',
    progreso: 0
  },
  {
    id: 8,
    nombre: 'Farmacia',
    categoria: 'Salud',
    descripcion: 'Introducción a medicamentos, dispensación responsable, inventario, atención al usuario y normas básicas de farmacia.',
    duracion: '80 horas',
    progreso: 0
  },
  {
    id: 9,
    nombre: 'Informática Básica',
    categoria: 'Tecnología',
    descripcion: 'Uso esencial de computadora, Windows, internet, correo electrónico, documentos, hojas de cálculo y seguridad digital.',
    duracion: '36 horas',
    progreso: 0
  },
  {
    id: 10,
    nombre: 'Reparación de Celulares',
    categoria: 'Tecnología',
    descripcion: 'Diagnóstico de fallas, cambio de piezas, herramientas, mantenimiento, software móvil y buenas prácticas técnicas.',
    duracion: '45 horas',
    progreso: 0
  },
  {
    id: 11,
    nombre: 'Inglés Básico',
    categoria: 'Idiomas',
    descripcion: 'Vocabulario esencial, pronunciación, gramática inicial y conversaciones básicas para situaciones cotidianas.',
    duracion: '60 horas',
    progreso: 0
  }
];

const LEVEL_TITLES = [
  'Introduccion',
  'Herramientas y fundamentos',
  'Practica guiada',
  'Evaluacion final'
];

const LEVEL_ACTIVITIES: Array<Pick<Lesson, 'tipo' | 'duracion'> & { titulo: string; descripcion: string }> = [
  {
    tipo: 'video',
    titulo: 'Video 1',
    descripcion: 'Conceptos principales, alcance profesional y objetivos de aprendizaje del curso.',
    duracion: '45 min'
  },
  {
    tipo: 'video',
    titulo: 'Video 2',
    descripcion: 'Demostracion guiada con ejemplos practicos y recomendaciones clave.',
    duracion: '35 min'
  },
  {
    tipo: 'video',
    titulo: 'Video 3',
    descripcion: 'Aplicacion del tema en situaciones reales del entorno profesional.',
    duracion: '40 min'
  },
  {
    tipo: 'tarea',
    titulo: 'Tarea',
    descripcion: 'Actividad practica para reforzar lo aprendido en este nivel.',
    duracion: '30 min'
  },
  {
    tipo: 'infografia',
    titulo: 'Infografia',
    descripcion: 'Resumen visual con los puntos esenciales del nivel.',
    duracion: '15 min'
  },
  {
    tipo: 'examen',
    titulo: 'Examen',
    descripcion: 'Evaluacion breve para validar conocimientos antes de avanzar.',
    duracion: '25 min'
  }
];

export const COURSE_LESSONS: Lesson[] = CATALOG_COURSES.flatMap(course =>
  LEVEL_TITLES.flatMap((levelTitle, levelIndex) =>
    LEVEL_ACTIVITIES.map((activity, activityIndex) => ({
      id: course.id * 100 + (levelIndex + 1) * 10 + activityIndex + 1,
      cursoId: course.id,
      nivel: levelIndex + 1,
      tipo: activity.tipo,
      titulo:
        course.id === 1 && levelIndex === 0 && activityIndex === 2
          ? 'Trabajo con documentos'
          :
        course.id === 1 && levelIndex === 0 && activityIndex === 1
          ? 'Atencion a Clientes'
          :
        course.id === 4 && levelIndex === 0 && activityIndex === 0
          ? 'Introduccion a estilista'
          :
        course.id === 4 && levelIndex === 0 && activityIndex === 1
          ? 'Las Mejores Herramientas para Estilista'
          :
        course.id === 4 && levelIndex === 0 && activityIndex === 2
          ? 'Buenas tecnicas de lavado de pelo'
          :
        activity.tipo === 'video'
          ? `${levelTitle} a ${course.nombre} - ${activity.titulo}`
          : `${activity.titulo}: ${levelTitle}`,
      descripcion: activity.descripcion,
      duracion:
        course.id === 1 && levelIndex === 0 && activityIndex === 2
          ? '2:24'
          :
        course.id === 1 && levelIndex === 0 && activityIndex === 1
          ? '2:29'
          :
        course.id === 4 && levelIndex === 0 && activityIndex === 0
          ? '2:00'
          :
        course.id === 1 && levelIndex === 0 && activityIndex === 0
          ? '3 min'
          : activity.duracion,
      videoUrl:
        course.id === 1 && levelIndex === 0 && activityIndex === 2
          ? 'https://www.youtube.com/embed/U2uBuNgLhaI'
          :
        course.id === 1 && levelIndex === 0 && activityIndex === 1
          ? 'https://www.youtube.com/embed/OMyRyREyXNg'
          :
        course.id === 1 && levelIndex === 0 && activityIndex === 0
          ? 'https://www.youtube.com/embed/egqcVcjeL38'
          : 
        course.id === 4 && levelIndex === 0 && activityIndex === 0
          ? 'https://www.youtube.com/embed/aAgBUM8L6Xo'
          :
        course.id === 4 && levelIndex === 0 && activityIndex === 1
          ? 'https://www.youtube.com/embed/zhtF4iUC-YA'
          :
        course.id === 4 && levelIndex === 0 && activityIndex === 2
          ? 'https://www.youtube.com/embed/VcT3DiB9kIA'
          :
        course.id === 7 && levelIndex === 0 && activityIndex === 0
          ? 'https://www.youtube.com/embed/n1MFDJEENXQ'
          : undefined,
      imageUrl:
        course.id === 1 && levelIndex === 0 && activity.tipo === 'infografia'
          ? 'secretaria-servicio-cliente-nivel-1'
          : undefined
    }))
  )
);

export function createCourseSlug(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function findCategoryBySlug(slug: string): string | undefined {
  return COURSE_CATEGORY_ORDER.find(category => createCourseSlug(category) === slug);
}
