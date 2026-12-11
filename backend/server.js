/* ==========================================================
   Ivy Barchebo — Portfolio Backend (Node.js + Express)

   Handles contact form submissions securely:
   • Input validation & sanitisation  (express-validator)
   • Rate limiting                    (express-rate-limit)
   • Security headers                 (helmet)
   • CORS control                     (cors)
   • Email delivery                   (nodemailer)
   • Environment-variable secrets     (dotenv)
   ========================================================== */

// ───────── Load environment variables ─────────
require('dotenv').config();

const express       = require('express');
const cors          = require('cors');
const helmet        = require('helmet');
const rateLimit     = require('express-rate-limit');
const { body, validationResult } = require('express-validator');
const nodemailer    = require('nodemailer');

const app  = express();
const PORT = process.env.PORT || 3000;


// ==========================================================
//  MIDDLEWARE
// ==========================================================

// --- Security headers ---
app.use(helmet());

// --- CORS ---
// In production, replace '*' with your actual frontend domain
// e.g. 'https://ivybarchebo.com' or your S3 bucket URL
const allowedOrigins = process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(',').map(o => o.trim())
    : ['*'];

app.use(cors({
    origin: allowedOrigins.includes('*') ? true : allowedOrigins,
    methods: ['POST', 'GET'],
    allowedHeaders: ['Content-Type'],
}));

// --- Body parsing ---
app.use(express.json({ limit: '10kb' }));  // prevent huge payloads

// --- Rate limiting ---
// Allow at most 5 contact form submissions per IP per 15 minutes
const contactLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,   // 15 minutes
    max: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        error: 'Too many messages sent. Please wait 15 minutes before trying again.',
    },
});


// ==========================================================
//  EMAIL TRANSPORTER (Nodemailer)
// ==========================================================

// Create a reusable transporter.
// This example is configured for Gmail.  For other providers
// (Outlook, Yahoo, custom SMTP), adjust host/port/auth below
// or set the matching environment variables.

let transporter;

function createTransporter() {
    const host = process.env.SMTP_HOST || 'smtp.gmail.com';
    const port = parseInt(process.env.SMTP_PORT, 10) || 587;
    const user = process.env.SMTP_USER;              // your email
    const pass = process.env.SMTP_PASS;              // app password

    if (!user || !pass) {
        console.warn(
            '\n⚠️  SMTP_USER and SMTP_PASS are not set in .env\n' +
            '   The server will start but emails will NOT be sent.\n' +
            '   Contact form submissions will be logged to the console instead.\n'
        );
        return null;
    }

    return nodemailer.createTransport({
        host,
        port,
        secure: port === 465,       // true for 465, false for 587
        auth: { user, pass },
    });
}

transporter = createTransporter();


// ==========================================================
//  ROUTES
// ==========================================================

// --- Health check ---
app.get('/', (req, res) => {
    res.json({
        status: 'ok',
        message: 'Ivy Barchebo Portfolio — Contact API is running.',
    });
});

app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', email: transporter ? 'configured' : 'not configured' });
});


// --- Contact form endpoint ---
app.post(
    '/api/contact',

    // Rate limit
    contactLimiter,

    // Validation & sanitisation rules
    [
        body('name')
            .trim()
            .notEmpty().withMessage('Name is required.')
            .isLength({ min: 2, max: 100 }).withMessage('Name must be 2–100 characters.'),

        body('email')
            .trim()
            .notEmpty().withMessage('Email is required.')
            .isEmail().withMessage('Please provide a valid email address.')
            .normalizeEmail(),

        body('subject')
            .trim()
            .notEmpty().withMessage('Subject is required.')
            .isLength({ min: 2, max: 200 }).withMessage('Subject must be 2–200 characters.'),

        body('message')
            .trim()
            .notEmpty().withMessage('Message is required.')
            .isLength({ min: 10, max: 5000 }).withMessage('Message must be 10–5000 characters.'),
    ],

    async (req, res) => {
        // --- Check for validation errors ---
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            const formatted = errors.array().map(err => ({
                field: err.path,
                message: err.msg,
            }));
            return res.status(422).json({ error: 'Validation failed.', errors: formatted });
        }

        const { name, email, subject, message } = req.body;

        // --- Log the submission (always, for record-keeping) ---
        console.log('\n📬  New contact form submission:');
        console.log(`    Name:    ${name}`);
        console.log(`    Email:   ${email}`);
        console.log(`    Subject: ${subject}`);
        console.log(`    Message: ${message}`);
        console.log(`    Time:    ${new Date().toISOString()}`);
        console.log('');

        // --- Send the email ---
        if (transporter) {
            try {
                const recipientEmail = process.env.RECIPIENT_EMAIL || process.env.SMTP_USER;

                await transporter.sendMail({
                    from: `"Portfolio Contact" <${process.env.SMTP_USER}>`,
                    to: recipientEmail,
                    replyTo: email,
                    subject: `[Portfolio] ${subject}`,
                    text: [
                        `New message from your portfolio contact form`,
                        ``,
                        `Name:    ${name}`,
                        `Email:   ${email}`,
                        `Subject: ${subject}`,
                        ``,
                        `Message:`,
                        `${message}`,
                        ``,
                        `---`,
                        `Sent at ${new Date().toISOString()}`,
                    ].join('\n'),
                    html: `
                        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                            <div style="background: #0a0f1a; color: #e8edf5; padding: 24px; border-radius: 8px 8px 0 0;">
                                <h2 style="margin: 0; color: #00b4d8;">📬 New Portfolio Message</h2>
                            </div>
                            <div style="background: #141c2f; color: #e8edf5; padding: 24px; border-radius: 0 0 8px 8px;">
                                <table style="width: 100%; border-collapse: collapse;">
                                    <tr>
                                        <td style="padding: 8px 0; color: #00b4d8; font-weight: bold; width: 80px;">Name:</td>
                                        <td style="padding: 8px 0;">${escapeHtml(name)}</td>
                                    </tr>
                                    <tr>
                                        <td style="padding: 8px 0; color: #00b4d8; font-weight: bold;">Email:</td>
                                        <td style="padding: 8px 0;"><a href="mailto:${escapeHtml(email)}" style="color: #00b4d8;">${escapeHtml(email)}</a></td>
                                    </tr>
                                    <tr>
                                        <td style="padding: 8px 0; color: #00b4d8; font-weight: bold;">Subject:</td>
                                        <td style="padding: 8px 0;">${escapeHtml(subject)}</td>
                                    </tr>
                                </table>
                                <hr style="border: 1px solid rgba(0, 180, 216, 0.2); margin: 16px 0;">
                                <p style="line-height: 1.7; white-space: pre-wrap;">${escapeHtml(message)}</p>
                                <hr style="border: 1px solid rgba(0, 180, 216, 0.2); margin: 16px 0;">
                                <p style="font-size: 12px; color: #64748b;">Sent at ${new Date().toISOString()}</p>
                            </div>
                        </div>
                    `,
                });

                console.log('✅  Email sent successfully.');
                return res.status(200).json({
                    message: 'Thank you! Your message has been sent successfully. I will get back to you soon.',
                });
            } catch (emailError) {
                console.error('❌  Failed to send email:', emailError.message);
                return res.status(500).json({
                    error: 'Your message was received but could not be emailed. Please try again later or contact me via LinkedIn.',
                });
            }
        } else {
            // No email configured — just log it
            console.log('ℹ️   Email not configured. Message logged above.');
            return res.status(200).json({
                message: 'Thank you! Your message has been received. (Note: email delivery is not yet configured on the server.)',
            });
        }
    }
);


// ==========================================================
//  UTILITY
// ==========================================================

// Escape HTML to prevent XSS in the email body
function escapeHtml(text) {
    const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
    return text.replace(/[&<>"']/g, char => map[char]);
}


// ==========================================================
//  START SERVER
// ==========================================================

app.listen(PORT, () => {
    console.log(`\n🚀  Portfolio backend running on http://localhost:${PORT}`);
    console.log(`    Health check:  http://localhost:${PORT}/api/health`);
    console.log(`    Contact API:   POST http://localhost:${PORT}/api/contact\n`);
});
