import { Router } from 'express';
import { login, register } from '../controllers/auth';
import { getCourses, getUserProgress, updateProgress, generateCertificate, getCertificatePdf, getAuditLogs } from '../controllers/platform';
import { sendContactMessage } from '../controllers/contact';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// Auth
router.post('/auth/login', login);
router.post('/auth/register', register);

// Contact
router.post('/contact', sendContactMessage);

// Platform (Protected)
router.get('/courses', getCourses);
router.get('/progress', authMiddleware, getUserProgress);
router.post('/progress', authMiddleware, updateProgress);
router.post('/certificates/generate', authMiddleware, generateCertificate);
router.get('/certificates/pdf', getCertificatePdf);
router.get('/audit', authMiddleware, getAuditLogs);

export default router;
