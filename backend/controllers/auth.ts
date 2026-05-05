import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import db from '../database';

const JWT_SECRET = process.env['JWT_SECRET'] || 'elite-secret-key-2026';
const MAX_ATTEMPTS = 3;
const LOCK_TIME = 5 * 60 * 1000; // 5 minutes

interface UserRecord {
  id: number;
  nombre: string;
  email: string;
  password: string;
  role: 'user' | 'admin';
  intentos: number;
  bloqueado: number;
  ultimo_intento: string;
}

export const login = async (req: Request, res: Response) => {
  const { password } = req.body;
  const email = req.body.email?.toLowerCase();
  const ip = req.ip || 'unknown';
  const ua = req.headers['user-agent'] || 'unknown';

  if (!email || !password) {
    return res.status(400).json({ message: 'Todos los campos son requeridos' });
  }

  try {
    const user = db.prepare('SELECT * FROM usuarios WHERE email = ?').get(email) as UserRecord | undefined;

    if (!user) {
      logAudit(email, 'LOGIN', 'ERROR: Usuario no existe', ip, ua);
      return res.status(401).json({ message: 'Credenciales incorrectas' });
    }

    // Check if locked
    if (user.bloqueado) {
      const now = new Date().getTime();
      const lastAttempt = new Date(user.ultimo_intento).getTime();
      if (now - lastAttempt < LOCK_TIME) {
        logAudit(email, 'LOGIN', 'ERROR: Cuenta bloqueada', ip, ua);
        return res.status(403).json({ message: 'Cuenta bloqueada temporalmente. Intente más tarde.' });
      } else {
        // Unlock
        db.prepare('UPDATE usuarios SET bloqueado = 0, intentos = 0 WHERE id = ?').run(user.id);
      }
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (isMatch) {
      // Reset attempts
      db.prepare('UPDATE usuarios SET intentos = 0, bloqueado = 0, ultimo_intento = CURRENT_TIMESTAMP WHERE id = ?').run(user.id);
      
      const token = jwt.sign({ id: user.id, email: user.email, nombre: user.nombre }, JWT_SECRET, { expiresIn: '1h' });
      
      logAudit(user.email, 'LOGIN', 'EXITO', ip, ua);
      
      return res.json({
        token,
        user: { id: user.id, nombre: user.nombre, email: user.email, role: user.role }
      });
    } else {
      const newIntentos = user.intentos + 1;
      let bloqueado = 0;
      if (newIntentos >= MAX_ATTEMPTS) {
        bloqueado = 1;
      }
      
      db.prepare('UPDATE usuarios SET intentos = ?, bloqueado = ?, ultimo_intento = CURRENT_TIMESTAMP WHERE id = ?')
        .run(newIntentos, bloqueado, user.id);
      
      logAudit(email, 'LOGIN', `ERROR: Credenciales incorrectas (${newIntentos}/${MAX_ATTEMPTS})`, ip, ua);
      
      return res.status(401).json({ message: 'Credenciales incorrectas' });
    }
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Error en el servidor' });
  }
};

export const register = async (req: Request, res: Response) => {
  const { nombre, password } = req.body;
  const email = req.body.email?.toLowerCase();

  if (!nombre || !email || !password) {
    return res.status(400).json({ message: 'Todos los campos son requeridos' });
  }
  
  try {
    const userExists = db.prepare('SELECT id FROM usuarios WHERE email = ?').get(email);
    if (userExists) {
      return res.status(400).json({ message: 'El usuario ya existe' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const result = db.prepare('INSERT INTO usuarios (nombre, email, password, role) VALUES (?, ?, ?, ?)')
      .run(nombre, email, hashedPassword, 'user');

    return res.status(201).json({ message: 'Usuario registrado con éxito', id: result.lastInsertRowid });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Error en el servidor' });
  }
};

function logAudit(usuario: string, accion: string, estado: string, ip: string, ua: string) {
  db.prepare('INSERT INTO auditoria (usuario, accion, estado, ip, dispositivo) VALUES (?, ?, ?, ?, ?)')
    .run(usuario, accion, estado, ip, ua);
}
