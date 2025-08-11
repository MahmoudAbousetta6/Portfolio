import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function GET() {
  try {
    // Check if environment variables are set
    if (!process.env.EMAIL_SERVER_USER || !process.env.EMAIL_SERVER_PASSWORD) {
      return NextResponse.json({
        success: false,
        error: 'Missing email environment variables',
        message: 'Please set EMAIL_SERVER_USER and EMAIL_SERVER_PASSWORD in .env.local'
      });
    }

    // Create transporter
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_SERVER_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.EMAIL_SERVER_PORT || '587'),
      secure: false, // true for 465, false for other ports
      auth: {
        user: process.env.EMAIL_SERVER_USER,
        pass: process.env.EMAIL_SERVER_PASSWORD,
      },
    });

    // Test email configuration
  

    // Verify connection
    await transporter.verify();
  

    return NextResponse.json({
      success: true,
      message: 'Email configuration is working correctly',
      emailUser: process.env.EMAIL_SERVER_USER
    });

  } catch (error: any) {
  
    return NextResponse.json({
      success: false,
      error: error.message,
      details: {
        code: error.code,
        command: error.command
      }
    });
  }
} 