const express = require('express');
const path = require('path');
const nodemailer = require('nodemailer');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { body, validationResult } = require('express-validator');
require('dotenv').config();

const favicon = require('serve-favicon');

const app = express();
const PORT = process.env.PORT || 3000;


// =======================
// SECURITY (HELMET + CSP)
// =======================
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com", "https://cdnjs.cloudflare.com"],
      scriptSrc: ["'self'", "'unsafe-inline'", "https://unpkg.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com", "https://cdnjs.cloudflare.com"],
      imgSrc: ["'self'", "data:"]
    }
  }
}));

// =======================
// RATE LIMIT (ANTI SPAM)
// =======================
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50,
});
app.use('/send-message', limiter);

// =======================
// VIEW ENGINE
// =======================
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// =======================
// MIDDLEWARE
// =======================
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

// =======================
// FUNCTION: ESCAPE HTML
// =======================
const escapeHTML = (str = "") =>
  str.replace(/[&<>"']/g, (m) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[m]));

// =======================
// ROUTES
// =======================
app.get('/', (req, res) => {
  res.render('index');
});

// =======================
// Pesan Email
// =======================
app.post(
  '/send-message',
  [
    body('nama').trim().isLength({ min: 3 }).escape(),
    body('email').isEmail().normalizeEmail(),
    body('telepon').optional().trim().escape(),
    body('subject').trim().escape(),
    body('pesan').isLength({ min: 5 }).trim()
  ],
  async (req, res) => {

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).send("Input tidak valid");
    }

    const { nama, email, telepon, subject, pesan } = req.body;

    try {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS
        }
      });

      const mailOptions = {
        from: process.env.EMAIL_USER,
        replyTo: email,
        to: process.env.EMAIL_USER,
        subject: `📩 Pesan dari ${nama} - ${subject}`,
        html: `
        <div style="font-family:Arial;background:#f4f6f8;padding:20px;">
          <div style="max-width:600px;margin:auto;background:#fff;border-radius:10px;overflow:hidden;">
            
            <div style="background:#0f172a;color:#fff;padding:20px;text-align:center;">
              <h2>🚀 IOVATECH</h2>
              <p>Pesan Baru dari Website</p>
            </div>

            <div style="padding:20px;color:#333;">
              <p><b>Nama:</b> ${escapeHTML(nama)}</p>
              <p><b>Email:</b> ${escapeHTML(email)}</p>
              <p><b>Telepon:</b> ${escapeHTML(telepon || '-')}</p>
              <p><b>Subject:</b> ${escapeHTML(subject)}</p>

              <hr>

              <p><b>Pesan:</b></p>
              <div style="background:#f1f5f9;padding:15px;border-radius:8px;">
                ${escapeHTML(pesan).replace(/\n/g, "<br>")}
              </div>
            </div>

            <div style="padding:15px;text-align:center;font-size:12px;color:#777;">
              © 2026 IOVATECH
            </div>

          </div>
        </div>
        `
      };

      await transporter.sendMail(mailOptions);

      return res.send(`
        <script>
          alert("Pesan berhasil dikirim!");
          window.location.href = "/";
        </script>
      `);

    } catch (error) {
      console.error("EMAIL ERROR:", error);
      return res.status(500).send("Gagal mengirim pesan");
    }
  }
);

// =======================
// 404 HANDLER
// =======================
app.use((req, res) => {
  res.status(404).send("Halaman tidak ditemukan");
});

// =======================
// ERROR HANDLER
// =======================
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).send("Terjadi kesalahan server");
});

// =======================
// RUN SERVER
// =======================
app.listen(PORT, () => {
  console.log(`🚀 Server berjalan di http://localhost:${PORT}`);
});