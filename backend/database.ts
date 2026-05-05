import Database from 'better-sqlite3';
import { join } from 'node:path';

const db = new Database(join(process.cwd(), 'database.sqlite'));

// Initialize tables
db.exec(`
  CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT DEFAULT 'user',
    intentos INTEGER DEFAULT 0,
    bloqueado INTEGER DEFAULT 0,
    ultimo_intento DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS cursos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    categoria TEXT NOT NULL,
    descripcion TEXT,
    duracion TEXT
  );

  CREATE TABLE IF NOT EXISTS progreso (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    usuario_id INTEGER NOT NULL,
    curso_id INTEGER NOT NULL,
    progreso INTEGER DEFAULT 0,
    completado INTEGER DEFAULT 0,
    FOREIGN KEY (usuario_id) REFERENCES usuarios (id),
    FOREIGN KEY (curso_id) REFERENCES cursos (id)
  );

  CREATE TABLE IF NOT EXISTS certificados (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    usuario_id INTEGER NOT NULL,
    curso_id INTEGER NOT NULL,
    codigo_qr TEXT NOT NULL,
    fecha DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios (id),
    FOREIGN KEY (curso_id) REFERENCES cursos (id)
  );

  CREATE TABLE IF NOT EXISTS auditoria (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    usuario TEXT,
    accion TEXT NOT NULL,
    estado TEXT NOT NULL,
    fecha DATETIME DEFAULT CURRENT_TIMESTAMP,
    ip TEXT,
    dispositivo TEXT
  );
`);

// Insert initial courses if empty
  const count = db.prepare('SELECT count(*) as count FROM cursos').get() as { count: number };
if (count.count === 0) {
  const insert = db.prepare('INSERT INTO cursos (nombre, categoria, descripcion, duracion) VALUES (?, ?, ?, ?)');
  const defaultCourses = [
    ['Secretaria Ejecutiva', 'Administración y servicios', 'Domina las herramientas administrativas modernas.', '40 horas'],
    ['Cajero Bancario', 'Administración y servicios', 'Aprende gestión de efectivo y atención al cliente.', '30 horas'],
    ['Uñas Acrílicas Pro', 'Belleza', 'Diseño y aplicación de uñas acrílicas.', '20 horas'],
    ['Barbería Moderna', 'Belleza', 'Cortes clásicos y tendencias actuales.', '25 horas'],
    ['Maquillaje Profesional', 'Belleza', 'Técnicas avanzadas de maquillaje.', '30 horas'],
    ['Diseño de Cejas', 'Belleza', 'Perfilado y diseño de cejas perfecto.', '15 horas'],
    ['Auxiliar de Enfermería', 'Salud', 'Fundamentos básicos de cuidado al paciente.', '120 horas'],
    ['Farmacia Básica', 'Salud', 'Gestión y dispensación de medicamentos.', '80 horas'],
    ['Informática Básica', 'Tecnología', 'Uso de Windows, Office e Internet.', '15 horas'],
    ['Reparación de Celulares', 'Tecnología', 'Diagnóstico y arreglo de hardware móvil.', '45 horas'],
    ['Inglés Básico A1', 'Idiomas', 'Iníciate en el idioma inglés.', '60 horas']
  ];
  for (const course of defaultCourses) {
    insert.run(...course);
  }
}

// Ensure default admin exists
const adminEmail = 'jendyeusebio52.eusebio@cursoselitebyj.admin';
const hasAdmin = db.prepare('SELECT id FROM usuarios WHERE email = ?').get(adminEmail);
if (!hasAdmin) {
  import('bcryptjs').then(async bcrypt => {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('2009.2.28', salt);
    db.prepare('INSERT INTO usuarios (nombre, email, password, role) VALUES (?, ?, ?, ?)')
      .run('Jendy Eusebio', adminEmail, hashedPassword, 'admin');
  });
}

export default db;
