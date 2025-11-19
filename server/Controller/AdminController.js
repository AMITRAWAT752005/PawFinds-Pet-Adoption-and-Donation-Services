const nodemailer = require('nodemailer');

const getCredentials = (req, res) => {
        const Credentials = { "username": "admin", "password": "123" }
        res.status(200).json(Credentials)
}

// POST /admin/test-email
// body: { to: string, subject?: string, text?: string, html?: string }
const sendTestEmail = async (req, res) => {
    try {
        const { to, subject = 'PawFinds test email', text = 'This is a test email from PawFinds.', html } = req.body || {};

        if (!to) return res.status(400).json({ error: 'Missing "to" in request body' });

        const smtpHost = process.env.SMTP_HOST;
        const smtpPort = process.env.SMTP_PORT;
        const smtpUser = process.env.SMTP_USER;
        const smtpPass = process.env.SMTP_PASS;
        const mailFrom = process.env.MAIL_FROM || (smtpUser || 'no-reply@pawfinds.local');

        let transporter;
        let usingTestAccount = false;

            if (!smtpHost || !smtpPort) {
                // create Ethereal account for local testing
                const testAccount = await nodemailer.createTestAccount();
                transporter = nodemailer.createTransport({
                    host: 'smtp.ethereal.email',
                    port: 587,
                    secure: false,
                    auth: { user: testAccount.user, pass: testAccount.pass }
                });
                usingTestAccount = true;
            } else {
                transporter = nodemailer.createTransport({
                    host: smtpHost,
                    port: parseInt(smtpPort, 10),
                    secure: String(smtpPort) === '465',
                    auth: smtpUser && smtpPass ? { user: smtpUser, pass: smtpPass } : undefined
                });
            }

            // Verify transporter to catch connection/auth issues early
            try {
                await transporter.verify();
                console.log('Admin test-email transporter verified' + (usingTestAccount ? ' (Ethereal)' : ''));
            } catch (verifyErr) {
                console.error('Admin transporter verify failed:', verifyErr && verifyErr.message ? verifyErr.message : verifyErr);
                if (!usingTestAccount) {
                    return res.status(502).json({ error: 'SMTP verify failed', detail: verifyErr && verifyErr.message ? verifyErr.message : String(verifyErr) });
                }
            }

            const mailOptions = {
                from: mailFrom,
                to,
                subject,
                text,
                html
            };

            const info = await transporter.sendMail(mailOptions);

        const result = { ok: true, info: info }; 
        if (usingTestAccount) {
            result.previewUrl = nodemailer.getTestMessageUrl(info) || null;
        }

        return res.status(200).json(result);
    } catch (err) {
        console.error('Error in sendTestEmail:', err && err.message ? err.message : err);
        return res.status(500).json({ error: err && err.message ? err.message : String(err) });
    }
}

module.exports = { getCredentials, sendTestEmail }