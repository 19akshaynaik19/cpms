const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

const sendEmail = async (options) => {
  const message = {
    from: `${process.env.FROM_NAME || 'CPMS'} <${process.env.SMTP_USER}>`,
    to: options.email,
    subject: options.subject,
    html: options.html || options.message
  };

  try {
    await transporter.sendMail(message);
    console.log('Email sent successfully');
  } catch (error) {
    console.error('Email send error:', error);
    throw new Error('Email could not be sent');
  }
};

const sendBulkEmail = async (recipients, subject, html) => {
  const promises = recipients.map(email => 
    sendEmail({ email, subject, html })
  );
  
  try {
    await Promise.all(promises);
    return { success: true, count: recipients.length };
  } catch (error) {
    console.error('Bulk email error:', error);
    return { success: false, error: error.message };
  }
};

module.exports = { sendEmail, sendBulkEmail };
