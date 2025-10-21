const nodemailer = require('nodemailer');

// Create transporter
const createTransporter = () => {
  return nodemailer.createTransporter({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: process.env.EMAIL_PORT == 465, // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
};

// Email templates
const emailTemplates = {
  verification: (data) => ({
    subject: 'Verify Your CPMS Account',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">Welcome to CPMS!</h2>
        <p>Hi ${data.name},</p>
        <p>Thank you for registering with the College Placement Management System. Please verify your email address by clicking the button below:</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${data.verificationUrl}" style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">Verify Email</a>
        </div>
        <p>If you didn't create this account, please ignore this email.</p>
        <p>This link will expire in 24 hours.</p>
        <hr style="margin: 30px 0;">
        <p style="color: #666; font-size: 12px;">
          College Placement Management System<br>
          This is an automated email, please do not reply.
        </p>
      </div>
    `,
    text: `
      Welcome to CPMS!
      
      Hi ${data.name},
      
      Thank you for registering with the College Placement Management System. Please verify your email address by visiting: ${data.verificationUrl}
      
      If you didn't create this account, please ignore this email.
      This link will expire in 24 hours.
      
      College Placement Management System
    `
  }),

  'password-reset': (data) => ({
    subject: 'Password Reset Request',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #dc2626;">Password Reset Request</h2>
        <p>Hi ${data.name},</p>
        <p>We received a request to reset your password for your CPMS account. Click the button below to reset your password:</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${data.resetUrl}" style="background-color: #dc2626; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">Reset Password</a>
        </div>
        <p>If you didn't request this password reset, please ignore this email. Your password will remain unchanged.</p>
        <p>This link will expire in 10 minutes for security reasons.</p>
        <hr style="margin: 30px 0;">
        <p style="color: #666; font-size: 12px;">
          College Placement Management System<br>
          This is an automated email, please do not reply.
        </p>
      </div>
    `,
    text: `
      Password Reset Request
      
      Hi ${data.name},
      
      We received a request to reset your password for your CPMS account. Visit this link to reset your password: ${data.resetUrl}
      
      If you didn't request this password reset, please ignore this email.
      This link will expire in 10 minutes for security reasons.
      
      College Placement Management System
    `
  }),

  'job-alert': (data) => ({
    subject: `New Job Alert: ${data.jobTitle}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #059669;">New Job Opportunity!</h2>
        <p>Hi ${data.name},</p>
        <p>A new job that matches your profile has been posted:</p>
        <div style="border: 1px solid #e5e7eb; border-radius: 8px; padding: 20px; margin: 20px 0;">
          <h3 style="margin: 0 0 10px 0; color: #1f2937;">${data.jobTitle}</h3>
          <p style="margin: 5px 0; color: #6b7280;"><strong>Company:</strong> ${data.companyName}</p>
          <p style="margin: 5px 0; color: #6b7280;"><strong>Location:</strong> ${data.location}</p>
          <p style="margin: 5px 0; color: #6b7280;"><strong>Package:</strong> ${data.package}</p>
          <p style="margin: 5px 0; color: #6b7280;"><strong>Deadline:</strong> ${data.deadline}</p>
        </div>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${data.jobUrl}" style="background-color: #059669; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">View Job Details</a>
        </div>
        <p>Don't miss this opportunity! Apply before the deadline.</p>
        <hr style="margin: 30px 0;">
        <p style="color: #666; font-size: 12px;">
          College Placement Management System<br>
          You can manage your job alert preferences in your dashboard.
        </p>
      </div>
    `,
    text: `
      New Job Opportunity!
      
      Hi ${data.name},
      
      A new job that matches your profile has been posted:
      
      Job Title: ${data.jobTitle}
      Company: ${data.companyName}
      Location: ${data.location}
      Package: ${data.package}
      Deadline: ${data.deadline}
      
      View job details: ${data.jobUrl}
      
      Don't miss this opportunity! Apply before the deadline.
      
      College Placement Management System
    `
  }),

  'application-update': (data) => ({
    subject: `Application Update: ${data.jobTitle}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">Application Status Update</h2>
        <p>Hi ${data.name},</p>
        <p>Your application status has been updated:</p>
        <div style="border: 1px solid #e5e7eb; border-radius: 8px; padding: 20px; margin: 20px 0;">
          <h3 style="margin: 0 0 10px 0; color: #1f2937;">${data.jobTitle}</h3>
          <p style="margin: 5px 0; color: #6b7280;"><strong>Company:</strong> ${data.companyName}</p>
          <p style="margin: 5px 0;"><strong>Status:</strong> <span style="color: ${data.statusColor}; font-weight: bold;">${data.status}</span></p>
          ${data.message ? `<p style="margin: 15px 0 5px 0;"><strong>Message:</strong></p><p style="margin: 5px 0; padding: 10px; background-color: #f9fafb; border-radius: 4px;">${data.message}</p>` : ''}
        </div>
        ${data.nextSteps ? `<p><strong>Next Steps:</strong> ${data.nextSteps}</p>` : ''}
        <div style="text-align: center; margin: 30px 0;">
          <a href="${data.dashboardUrl}" style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">View Dashboard</a>
        </div>
        <hr style="margin: 30px 0;">
        <p style="color: #666; font-size: 12px;">
          College Placement Management System<br>
          This is an automated email, please do not reply.
        </p>
      </div>
    `,
    text: `
      Application Status Update
      
      Hi ${data.name},
      
      Your application status has been updated:
      
      Job: ${data.jobTitle}
      Company: ${data.companyName}
      Status: ${data.status}
      ${data.message ? `Message: ${data.message}` : ''}
      ${data.nextSteps ? `Next Steps: ${data.nextSteps}` : ''}
      
      View your dashboard: ${data.dashboardUrl}
      
      College Placement Management System
    `
  }),

  'interview-scheduled': (data) => ({
    subject: `Interview Scheduled: ${data.jobTitle}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #7c3aed;">Interview Scheduled!</h2>
        <p>Hi ${data.name},</p>
        <p>Your interview has been scheduled for the following position:</p>
        <div style="border: 1px solid #e5e7eb; border-radius: 8px; padding: 20px; margin: 20px 0;">
          <h3 style="margin: 0 0 10px 0; color: #1f2937;">${data.jobTitle}</h3>
          <p style="margin: 5px 0; color: #6b7280;"><strong>Company:</strong> ${data.companyName}</p>
          <p style="margin: 5px 0; color: #6b7280;"><strong>Date:</strong> ${data.interviewDate}</p>
          <p style="margin: 5px 0; color: #6b7280;"><strong>Time:</strong> ${data.interviewTime}</p>
          <p style="margin: 5px 0; color: #6b7280;"><strong>Mode:</strong> ${data.interviewMode}</p>
          ${data.venue ? `<p style="margin: 5px 0; color: #6b7280;"><strong>Venue:</strong> ${data.venue}</p>` : ''}
          ${data.meetingLink ? `<p style="margin: 5px 0; color: #6b7280;"><strong>Meeting Link:</strong> <a href="${data.meetingLink}">${data.meetingLink}</a></p>` : ''}
          ${data.instructions ? `<p style="margin: 15px 0 5px 0;"><strong>Instructions:</strong></p><p style="margin: 5px 0; padding: 10px; background-color: #f9fafb; border-radius: 4px;">${data.instructions}</p>` : ''}
        </div>
        <p>Please be prepared and arrive on time. Good luck!</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${data.dashboardUrl}" style="background-color: #7c3aed; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">View Details</a>
        </div>
        <hr style="margin: 30px 0;">
        <p style="color: #666; font-size: 12px;">
          College Placement Management System<br>
          This is an automated email, please do not reply.
        </p>
      </div>
    `,
    text: `
      Interview Scheduled!
      
      Hi ${data.name},
      
      Your interview has been scheduled:
      
      Job: ${data.jobTitle}
      Company: ${data.companyName}
      Date: ${data.interviewDate}
      Time: ${data.interviewTime}
      Mode: ${data.interviewMode}
      ${data.venue ? `Venue: ${data.venue}` : ''}
      ${data.meetingLink ? `Meeting Link: ${data.meetingLink}` : ''}
      ${data.instructions ? `Instructions: ${data.instructions}` : ''}
      
      Please be prepared and arrive on time. Good luck!
      
      View details: ${data.dashboardUrl}
      
      College Placement Management System
    `
  })
};

// Send email function
const sendEmail = async (options) => {
  try {
    const transporter = createTransporter();
    
    let emailContent;
    
    if (options.template && emailTemplates[options.template]) {
      emailContent = emailTemplates[options.template](options.data);
    } else {
      emailContent = {
        subject: options.subject,
        html: options.html,
        text: options.text
      };
    }

    const mailOptions = {
      from: `"CPMS" <${process.env.EMAIL_USER}>`,
      to: options.to,
      subject: emailContent.subject,
      html: emailContent.html,
      text: emailContent.text,
      ...(options.attachments && { attachments: options.attachments })
    };

    const info = await transporter.sendMail(mailOptions);
    
    console.log('Email sent successfully:', info.messageId);
    return info;
  } catch (error) {
    console.error('Email sending failed:', error);
    throw error;
  }
};

// Send bulk emails
const sendBulkEmails = async (recipients, emailOptions) => {
  const results = [];
  
  for (const recipient of recipients) {
    try {
      const result = await sendEmail({
        ...emailOptions,
        to: recipient.email,
        data: { ...emailOptions.data, name: recipient.name }
      });
      
      results.push({
        email: recipient.email,
        success: true,
        messageId: result.messageId
      });
    } catch (error) {
      results.push({
        email: recipient.email,
        success: false,
        error: error.message
      });
    }
  }
  
  return results;
};

module.exports = {
  sendEmail,
  sendBulkEmails,
  emailTemplates
};