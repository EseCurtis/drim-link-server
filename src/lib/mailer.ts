import nodemailer from 'nodemailer';
import { config } from '../config/env';

// Create reusable transporter object using Google SMTP
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: config.email.user,
    pass: config.email.appPassword, // Use App Password, not regular password
  },
});

// Verify connection configuration
transporter.verify((error: any, success: any) => {
  if (error) {
    console.error('❌ Mailer configuration error:', error);
  } else {
    console.log('✅ Mailer is ready to send emails');
  }
});

export interface EmailOptions {
  to: string | string[];
  subject: string;
  text?: string;
  html?: string;
  attachments?: Array<{
    filename: string;
    content: Buffer | string;
    contentType?: string;
  }>;
}

export interface EmailTemplate {
  subject: string;
  html: string;
  text: string;
}

export class MailerService {
  /**
   * Send email using nodemailer
   */
  static async sendEmail(options: EmailOptions): Promise<boolean> {
    try {
      const mailOptions = {
        from: `"${config.server.appName}" <${config.email.user}>`,
        to: Array.isArray(options.to) ? options.to.join(', ') : options.to,
        subject: options.subject,
        text: options.text,
        html: options.html,
        attachments: options.attachments,
      };

      const info = await transporter.sendMail(mailOptions);
      console.log('✅ Email sent successfully:', info.messageId);
      return true;
    } catch (error) {
      console.error('❌ Error sending email:', error);
      return false;
    }
  }

  /**
   * Send welcome email to new user
   */
  static async sendWelcomeEmail(userEmail: string, userName: string): Promise<boolean> {
    const template = this.getWelcomeTemplate(userName);
    
    return this.sendEmail({
      to: userEmail,
      subject: template.subject,
      html: template.html,
      text: template.text,
    });
  }

  /**
   * Send password reset email
   */
  static async sendPasswordResetEmail(
    userEmail: string, 
    userName: string, 
    resetToken: string
  ): Promise<boolean> {
    const resetUrl = `${config.server.frontendUrl}/reset-password?token=${resetToken}`;
    const template = this.getPasswordResetTemplate(userName, resetUrl);
    
    return this.sendEmail({
      to: userEmail,
      subject: template.subject,
      html: template.html,
      text: template.text,
    });
  }

  /**
   * Send email verification
   */
  static async sendVerificationEmail(
    userEmail: string, 
    userName: string, 
    verificationToken: string
  ): Promise<boolean> {
    const verificationUrl = `${config.server.frontendUrl}/verify-email?token=${verificationToken}`;
    const template = this.getVerificationTemplate(userName, verificationUrl);
    
    return this.sendEmail({
      to: userEmail,
      subject: template.subject,
      html: template.html,
      text: template.text,
    });
  }

  /**
   * Get welcome email template
   */
  private static getWelcomeTemplate(userName: string): EmailTemplate {
    return {
      subject: `Welcome to ${config.server.appName}!`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Welcome to ${config.server.appName}!</h2>
          <p>Hi ${userName},</p>
          <p>Thank you for joining ${config.server.appName}. We're excited to have you on board!</p>
          <p>You can now start exploring all the amazing features we have to offer.</p>
          <div style="margin: 30px 0;">
            <a href="${config.server.frontendUrl}" 
               style="background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px;">
              Get Started
            </a>
          </div>
          <p>If you have any questions, feel free to reach out to our support team.</p>
          <p>Best regards,<br>The ${config.server.appName} Team</p>
        </div>
      `,
      text: `
        Welcome to ${config.server.appName}!
        
        Hi ${userName},
        
        Thank you for joining ${config.server.appName}. We're excited to have you on board!
        
        You can now start exploring all the amazing features we have to offer.
        
        Get started: ${config.server.frontendUrl}
        
        If you have any questions, feel free to reach out to our support team.
        
        Best regards,
        The ${config.server.appName} Team
      `,
    };
  }

  /**
   * Get password reset email template
   */
  private static getPasswordResetTemplate(userName: string, resetUrl: string): EmailTemplate {
    return {
      subject: `Reset Your ${config.server.appName} Password`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Password Reset Request</h2>
          <p>Hi ${userName},</p>
          <p>We received a request to reset your password for your ${config.server.appName} account.</p>
          <p>Click the button below to reset your password:</p>
          <div style="margin: 30px 0;">
            <a href="${resetUrl}" 
               style="background-color: #dc3545; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px;">
              Reset Password
            </a>
          </div>
          <p>This link will expire in 1 hour for security reasons.</p>
          <p>If you didn't request this password reset, please ignore this email.</p>
          <p>Best regards,<br>The ${config.server.appName} Team</p>
        </div>
      `,
      text: `
        Password Reset Request
        
        Hi ${userName},
        
        We received a request to reset your password for your ${config.server.appName} account.
        
        Click the link below to reset your password:
        ${resetUrl}
        
        This link will expire in 1 hour for security reasons.
        
        If you didn't request this password reset, please ignore this email.
        
        Best regards,
        The ${config.server.appName} Team
      `,
    };
  }

  /**
   * Get email verification template
   */
  private static getVerificationTemplate(userName: string, verificationUrl: string): EmailTemplate {
    return {
      subject: `Verify Your ${config.server.appName} Email`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Email Verification</h2>
          <p>Hi ${userName},</p>
          <p>Thank you for signing up for ${config.server.appName}!</p>
          <p>Please verify your email address by clicking the button below:</p>
          <div style="margin: 30px 0;">
            <a href="${verificationUrl}" 
               style="background-color: #28a745; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px;">
              Verify Email
            </a>
          </div>
          <p>This link will expire in 24 hours.</p>
          <p>If you didn't create an account, please ignore this email.</p>
          <p>Best regards,<br>The ${config.server.appName} Team</p>
        </div>
      `,
      text: `
        Email Verification
        
        Hi ${userName},
        
        Thank you for signing up for ${config.server.appName}!
        
        Please verify your email address by clicking the link below:
        ${verificationUrl}
        
        This link will expire in 24 hours.
        
        If you didn't create an account, please ignore this email.
        
        Best regards,
        The ${config.server.appName} Team
      `,
    };
  }
}

export default transporter;
