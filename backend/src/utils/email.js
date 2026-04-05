const nodemailer = require('nodemailer');

const createTransporter = () => {
  const host = process.env.EMAIL_HOST || 'smtp.gmail.com';
  const port = Number(process.env.EMAIL_PORT) || 587;
  const secure = port === 465;
  const emailUser = process.env.EMAIL_USER?.trim();
  const rawEmailPassword = process.env.EMAIL_PASSWORD || '';
  const isGmailSmtp = host.includes('gmail');
  // Gmail app passwords are often copied with spaces (e.g. "xxxx xxxx xxxx xxxx").
  // Normalize only for Gmail SMTP to avoid accidental auth failures.
  const emailPassword = isGmailSmtp ? rawEmailPassword.replace(/\s+/g, '') : rawEmailPassword;

  console.log('[EMAIL DEBUG] Creating transporter...');
  console.log('[EMAIL DEBUG] EMAIL_USER:', emailUser ? 'SET' : 'NOT SET');
  console.log('[EMAIL DEBUG] EMAIL_PASSWORD:', emailPassword ? 'SET' : 'NOT SET');
  console.log('[EMAIL DEBUG] EMAIL_HOST:', host);
  console.log('[EMAIL DEBUG] EMAIL_PORT:', port);

  if (!emailUser || !emailPassword) {
    console.log('[EMAIL DEBUG] Missing credentials, returning null');
    return null;
  }

  console.log('[EMAIL DEBUG] Transporter config:', { host, port, secure });

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: {
      user: emailUser,
      pass: emailPassword,
    },
    debug: process.env.NODE_ENV === 'development', // Enable debug in development
    logger: process.env.NODE_ENV === 'development', // Enable logger in development
  });
};

const sendEmail = async (toOrOptions, subject, html) => {
  // Handle both object format { to, subject, html } and positional args
  let to, emailSubject, emailHtml;
  if (typeof toOrOptions === 'object' && toOrOptions !== null) {
    to = toOrOptions.to;
    emailSubject = toOrOptions.subject;
    emailHtml = toOrOptions.html;
  } else {
    to = toOrOptions;
    emailSubject = subject;
    emailHtml = html;
  }

  const transporter = createTransporter();

  if (!transporter) {
    console.log('========================================');
    console.log('EMAIL NOT CONFIGURED - Logging to console');
    console.log('========================================');
    console.log(`To: ${to}`);
    console.log(`Subject: ${emailSubject}`);
    console.log(`HTML: ${emailHtml?.substring(0, 200)}...`);
    console.log('========================================');
    return { consoleFallback: true };
  }

  const configuredFrom = process.env.EMAIL_FROM?.trim();
  const smtpHost = process.env.EMAIL_HOST || 'smtp.gmail.com';
  const isGmailSmtp = smtpHost.includes('gmail');
  const authUser = process.env.EMAIL_USER?.trim();
  // Gmail can reject/override a From address that is not the authenticated account.
  // Use auth user as From for Gmail and keep configured address as reply-to.
  const fromAddress = isGmailSmtp ? authUser : (configuredFrom || authUser);

  const mailOptions = {
    from: `"Yatra Nepal" <${fromAddress}>`,
    replyTo: configuredFrom || authUser,
    to,
    subject: emailSubject,
    html: emailHtml,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`Email sent: ${info.messageId}`);
    return info;
  } catch (error) {
    // Keep logs explicit so OTP/email delivery issues are diagnosable quickly.
    console.error('[EMAIL] sendMail failed');
    console.error(`[EMAIL] host=${process.env.EMAIL_HOST || 'smtp.gmail.com'} port=${process.env.EMAIL_PORT || '587'}`);
    console.error(`[EMAIL] from=${mailOptions.from} to=${to}`);
    console.error(`[EMAIL] error=${error.code || error.message}`);
    throw error;
  }
};

module.exports = { sendEmail };
