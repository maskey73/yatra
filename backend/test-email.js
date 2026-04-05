const { sendEmail } = require('./src/utils/email');

async function testEmail() {
  console.log('Testing email configuration...');
  console.log('EMAIL_USER:', process.env.EMAIL_USER);
  console.log('EMAIL_HOST:', process.env.EMAIL_HOST);
  console.log('EMAIL_PORT:', process.env.EMAIL_PORT);
  console.log('========================================');

  try {
    const result = await sendEmail({
      to: 'join.rahulshakya@gmail.com',
      subject: '🧪 Test Email from Yatra Nepal',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #0D7C66;">✅ Email Test Successful!</h2>
          <p>If you receive this email, your OTP system is working perfectly.</p>
          <div style="background-color: #f0f9f6; padding: 20px; text-align: center; border-radius: 8px; margin: 20px 0;">
            <h1 style="color: #0D7C66; margin: 0; font-size: 36px;">TEST</h1>
          </div>
          <p style="color: #666; font-size: 14px;">This confirms your email configuration is working.</p>
          <p style="color: #999; font-size: 12px;">Time sent: ${new Date().toLocaleString()}</p>
        </div>
      `
    });

    if (result?.consoleFallback) {
      console.log('❌ Email not configured - using console fallback');
      console.log('Check your EMAIL_USER and EMAIL_PASSWORD in .env');
    } else {
      console.log('✅ Email sent successfully!');
      console.log('Message ID:', result.messageId);
      console.log('Check your inbox at join.rahulshakya@gmail.com');
    }
  } catch (error) {
    console.error('❌ Email test failed:', error.message);
    console.error('Error details:', error);
  }
}

testEmail();
