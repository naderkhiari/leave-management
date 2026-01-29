import nodemailer from 'nodemailer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

const sendVerificationEmail = async (to, code) => {
  // Read HTML template
  const templatePath = path.join(__dirname, '../templates/verificationEmail.html');
  let htmlTemplate = fs.readFileSync(templatePath, 'utf-8');
  
  // Replace placeholder with actual code
  htmlTemplate = htmlTemplate.replace('{{CODE}}', code);

  await transporter.sendMail({
    from: `"Leave Management System" <${process.env.EMAIL_USER}>`,
    to,
    subject: '🔐 Verify your account - Leave Management System',
    html: htmlTemplate
  });
};

export default sendVerificationEmail;
