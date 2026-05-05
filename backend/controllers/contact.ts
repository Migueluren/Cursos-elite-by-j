import { Request, Response } from 'express';
import nodemailer from 'nodemailer';

export const sendContactMessage = async (req: Request, res: Response): Promise<Response> => {
  const { nombre, email, asunto, mensaje } = req.body;

  if (!nombre || !email || !asunto || !mensaje) {
    return res.status(400).json({ error: 'Todos los campos son requeridos' });
  }

  // Configuración de nodemailer
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env['EMAIL_USER'] || 'info@cepva.edu.do',
      pass: process.env['EMAIL_PASSWORD']
    }
  });

  const mailOptions = {
    from: process.env['EMAIL_USER'] || 'info@cepva.edu.do',
    to: 'jendyeusebio52@gmail.com',
    subject: `Nuevo mensaje de contacto: ${asunto}`,
    replyTo: email,
    text: `
      Nombre: ${nombre}
      Email: ${email}
      Asunto: ${asunto}
      
      Mensaje:
      ${mensaje}
    `,
    html: `
      <div style="font-family: sans-serif; padding: 20px; color: #333;">
        <h2 style="color: #4f46e5;">Nuevo mensaje de contacto</h2>
        <p><strong>Nombre:</strong> ${nombre}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Asunto:</strong> ${asunto}</p>
        <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
        <p><strong>Mensaje:</strong></p>
        <div style="background: #f9fafb; padding: 15px; border-radius: 8px;">
          ${mensaje.replace(/\n/g, '<br>')}
        </div>
        <p style="font-size: 12px; color: #666; margin-top: 20px;">
          Este mensaje fue enviado desde el formulario de contacto de Cursos Élite.
        </p>
      </div>
    `
  };

  try {
    if (!process.env['EMAIL_PASSWORD']) {
       console.warn('EMAIL_PASSWORD no configurado en los secretos de AI Studio. El mensaje no se enviará realmente.');
       // Devolvemos éxito pero con una advertencia en consola para que el desarrollador sepa qué falta.
       return res.status(200).json({ 
         success: true, 
         message: 'Mensaje recibido (Modo Demo: Configura EMAIL_PASSWORD para envíos reales)',
         demo: true 
       });
    }

    await transporter.sendMail(mailOptions);
    return res.status(200).json({ success: true, message: 'Mensaje enviado correctamente' });
  } catch (error) {
    console.error('Error enviando email:', error);
    return res.status(500).json({ error: 'Error al enviar el mensaje por correo electrónico' });
  }
};
