// Debug script to identify email issues
require('dotenv').config();

const nodemailer = require('nodemailer');

console.log('=== EMAIL DEBUG ===');
console.log('EMAIL_USER:', process.env.EMAIL_USER);
console.log('EMAIL_HOST:', process.env.EMAIL_HOST);
console.log('EMAIL_PORT:', process.env.EMAIL_PORT);
console.log('EMAIL_FROM:', process.env.EMAIL_FROM);
console.log('NODE_ENV:', process.env.NODE_ENV);
console.log('==================');

async function testTransporter() {
  try {
    console.log('Creating transporter...');
    
    const transporter = nodemailer.createTransporter({
      host: process.env.EMAIL_HOST || 'smtp.gmail.com',
      port: Number(process.env.EMAIL_PORT) || 587,
      secure: (Number(process.env.EMAIL_PORT) || 587) === 465,
      auth: {
        user: process.env.EMAIL_USER?.trim(),
        pass: process.env.EMAIL_PASSWORD,
      },
    });

    console.log('Transporter created:', !!transporter);

    // Test connection
    console.log('Testing connection...');
    await transporter.verify();
    console.log('✅ Connection successful!');

    // Test sending email
    console.log('Sending test email...');
    const info = await transporter.sendMail({
      from: `"Yatra Nepal" <${process.env.EMAIL_FROM?.trim() || process.env.EMAIL_USER?.trim()}>`,
      to: process.env.EMAIL_USER,
      subject: '🔧 Debug Test - Yatra Email System',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #0D7C66;">🔧 Email System Debug Test</h2>
          <p>If you receive this email, the email system is working!</p>
          <div style="background-color: #f0f9f6; padding: 20px; text-align: center; border-radius: 8px; margin: 20px 0;">
            <h1 style="color: #0D7C66; margin: 0; font-size: 36px;">✅ WORKING</h1>
          </div>
          <p style="color: #666; font-size: 14px;">Time: ${new Date().toLocaleString()}</p>
          <p style="color: #999; font-size: 12px;">This is a debug test from the Yatra backend.</p>
        </div>
      `
    });

    console.log('✅ Email sent successfully!');
    console.log('Message ID:', info.messageId);
    console.log('Response:', info.response);

  } catch (error) {
    console.error('❌ ERROR:', error.message);
    console.error('Full error:', error);
    
    if (error.code === 'EAUTH') {
      console.log('🔍 Authentication failed - check app password');
    } else if (error.code === 'ECONNECTION') {
      console.log('🔍 Connection failed - check host/port');
    } else if (error.code === 'ESOCKET') {
      console.log('🔍 Socket error - check network/firewall');
    }
  }
}

testTransporter();
