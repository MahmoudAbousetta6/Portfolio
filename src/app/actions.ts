
'use server';

import { z } from 'zod';
import { db } from '@/lib/firebase';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import fs from 'fs/promises';
import path from 'path';
import nodemailer from 'nodemailer';
import { convertFirebaseTimestamps, convertTimestampObjects } from '@/lib/utils';

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_SERVER_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.EMAIL_SERVER_PORT || '587'),
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.EMAIL_SERVER_USER,
    pass: process.env.EMAIL_SERVER_PASSWORD,
  },
});

function buildContactSchema(required: { name?: boolean; email?: boolean; phone?: boolean; message?: boolean }) {
  const requireName = required.name ?? true;
  const requireEmail = required.email ?? true;
  const requirePhone = required.phone ?? false;
  const requireMessage = required.message ?? true;

  const nameSchema = requireName
    ? z.string().min(1, { message: 'Name is required.' }).min(2, { message: 'Name must be at least 2 characters.' })
    : z.union([z.literal(''), z.string()]).optional();

  const emailSchema = requireEmail
    ? z.string().min(1, { message: 'Email is required.' }).email({ message: 'Please enter a valid email.' })
    : z.union([z.literal(''), z.string().email()]).optional();

  const messageSchema = requireMessage
    ? z.string().min(1, { message: 'Message is required.' })
    : z.union([z.literal(''), z.string()]).optional();

  const phoneSchema = requirePhone
    ? z.object({
        countryCode: z.string().min(1, { message: 'Select a country code.' }),
        number: z.string().min(1, { message: 'Enter a phone number.' }),
      })
    : z.object({
        countryCode: z.union([z.literal(''), z.string()]).optional(),
        number: z.union([z.literal(''), z.string()]).optional(),
      }).optional().or(z.undefined());

  return z.object({
    name: nameSchema,
    email: emailSchema,
    phone: phoneSchema,
    message: messageSchema,
  });
}

export async function sendContactMessage(prevState: any, formData: FormData) {
  
  // Check if environment variables are set
  if (!process.env.EMAIL_SERVER_USER || !process.env.EMAIL_SERVER_PASSWORD) {
    return { 
      message: 'Email service not configured. Please check server configuration.',
      errors: null,
    };
  }

  // Handle phone field properly - only include if both fields have values
  // Try different possible field name formats
  const phoneCountryCode = formData.get('phone.countryCode') || formData.get('phone[countryCode]') || formData.get('phoneCountryCode');
  const phoneNumber = formData.get('phone.number') || formData.get('phone[number]') || formData.get('phoneNumber');

  // Sanitize the country code to include only the dial code (e.g., "+971" from "+971-UAE")
  const rawCode = typeof phoneCountryCode === 'string' ? phoneCountryCode : (phoneCountryCode ? String(phoneCountryCode) : '');
  const sanitizedCountryCode = (rawCode.match(/\+\d+/) || [""])[0];
  // Keep phone number as entered but trim whitespace
  const sanitizedPhoneNumber = typeof phoneNumber === 'string' ? phoneNumber.trim() : (phoneNumber ? String(phoneNumber).trim() : '');
  
  
  
  // Load dynamic required flags from content
  const content = await getContent();
  const required = content.contactFormRequired || {};
  const contactSchema = buildContactSchema(required);

  const validatedFields = contactSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
    phone: (sanitizedCountryCode && sanitizedPhoneNumber) ? {
      countryCode: sanitizedCountryCode,
      number: sanitizedPhoneNumber,
    } : undefined,
    message: formData.get('message'),
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: null,
    };
  }

  const { name, email, phone, message } = validatedFields.data;

  try {
    // Send email using Gmail SMTP (to site owner)
    const toEmail = 'mahmoud.abousetta@gmail.com';
    const fromName = undefined;

    const attachment = formData.get('attachment') as any;

    const result = await transporter.sendMail({
      from: fromName ? `${fromName} <${process.env.EMAIL_SERVER_USER}>` : process.env.EMAIL_SERVER_USER,
      to: toEmail,
      replyTo: email, // So you can reply directly to the sender
      subject: `New Contact Form Submission from ${name}`,
      html: `
        <h2>New Contact Form Submission</h2>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        ${phone && phone.countryCode && phone.number ? `<p><strong>Phone:</strong> ${phone.countryCode} ${phone.number}</p>` : ''}
        <p><strong>Message:</strong></p>
        <p>${(message || '').replace(/\n/g, '<br>')}</p>
      `,
      attachments: attachment && typeof attachment === 'object' && 'arrayBuffer' in attachment ? [
        {
          filename: (attachment as File).name || 'attachment',
          content: Buffer.from(await (attachment as File).arrayBuffer()),
        }
      ] : undefined,
    });

    // Send auto-reply to the sender (if email provided)
    if (email && (content.emailSettings?.autoReplyEnabled ?? true) !== false) {
      const emailSettings = content.emailSettings || {};
      const subject = emailSettings.autoReplySubject || 'Thanks for reaching out! We received your message';
      const introTemplate = emailSettings.autoReplyIntro || 'Hi {name},\n\nThanks for contacting me. I received your message and will get back to you soon.';
      const includeOriginal = (emailSettings.includeOriginalMessage ?? true) !== false;
      const signature = emailSettings.autoReplySignature || 'Best regards,\nMahmoud';

      const introHtml = introTemplate.replace('{name}', name || 'there').replace(/\n/g, '<br>');
      const signatureHtml = signature.replace(/\n/g, '<br>');

      try {
        // Compose friendly display name; use SMTP user as the address
        const fromDisplayName = process.env.EMAIL_FROM_NAME || content?.hero?.name || 'Portfolio';

        await transporter.sendMail({
          from: `${fromDisplayName} <${process.env.EMAIL_SERVER_USER}>`,
          to: email,
          replyTo: process.env.EMAIL_SERVER_USER,
          subject,
          html: `
            <div>
              <p>${introHtml}</p>
              ${includeOriginal && phone && phone.countryCode && phone.number ? `<p><strong>Phone on file:</strong> ${phone.countryCode} ${phone.number}</p>` : ''}
              ${includeOriginal ? `<p><strong>Your message:</strong></p>
              <blockquote style="margin: 0; padding-left: 12px; border-left: 3px solid #ddd;">${(message || '').replace(/\n/g, '<br>')}</blockquote>` : ''}
              <p style="margin-top:16px;">${signatureHtml}</p>
            </div>
          `,
        });
      } catch (_err) {
        // Silently ignore auto-reply failures
      }
    }

    return { 
      message: 'Thank you! Your message has been sent successfully.',
      errors: null,
    };
  } catch (error: any) {
    return { 
      message: `Sorry, there was an error sending your message: ${error.message}`,
      errors: null,
    };
  }
}

export async function updateContent(contentJson: string) {
  try {
    // Validate that the JSON is valid
    const parsedContent = JSON.parse(contentJson);
    
    // Clean up any converted timestamp objects before saving
    const cleanedContent = convertTimestampObjects(parsedContent);
    
    // Add metadata for real-time updates
    const contentWithMetadata = {
      ...cleanedContent,
      _metadata: {
        lastModified: Date.now(), // Use timestamp instead of Date object to avoid Firebase Timestamp conversion
        version: Date.now(),
        updatedBy: 'dashboard'
      }
    };
    
    try {
      // Try to save to Firestore first
      const contentRef = doc(db, 'content', 'site');
      await setDoc(contentRef, contentWithMetadata);
      return { success: true, message: 'Content updated successfully! Changes are now live.' };
    } catch (firestoreError) {
      
      // Fallback to local file storage
      try {
        const contentPath = path.join(process.cwd(), 'src', 'lib', 'content.json');
        await fs.writeFile(contentPath, JSON.stringify(contentWithMetadata, null, 2));
        return { success: true, message: 'Content updated successfully! Changes are now live (local storage).' };
      } catch (fileError: any) {
        return { success: false, message: `Failed to update content: ${fileError.message}` };
      }
    }
  } catch (error: any) {
    return { success: false, message: `Failed to update content: ${error.message}` };
  }
}

export async function getContent() {
  try {
    // Try to get content from Firestore first
    const contentRef = doc(db, 'content', 'site');
    const docSnap = await getDoc(contentRef);

    if (docSnap.exists()) {
      const firestoreData = docSnap.data();
      
      // Convert Firebase Timestamps to plain objects to avoid serialization issues
      return convertFirebaseTimestamps(firestoreData);
    } else {
      // Fallback to local file if Firestore is empty
      const contentPath = path.join(process.cwd(), 'src', 'lib', 'content.json');
      const fileContent = await fs.readFile(contentPath, 'utf8');
      const localContent = JSON.parse(fileContent);
      
      // Try to create the document in Firestore for next time
      try {
        await setDoc(contentRef, localContent);
      } catch (firestoreError) {
      }
      
      return localContent;
    }
  } catch (error) {
    
    // Fallback to local file on error
    try {
      const contentPath = path.join(process.cwd(), 'src', 'lib', 'content.json');
      const fileContent = await fs.readFile(contentPath, 'utf8');
      const localContent = JSON.parse(fileContent);
      return localContent;
    } catch (fallbackError) {
      
      // Return a minimal structure if everything fails
      return {
        hero: { title: "", name: "", description: "", imageUrl: "", imageHint: "" },
        bio: { description: "" },
        footer: { copyright: "", githubUrl: "", linkedinUrl: "", tiktokUrl: "", facebookUrl: "" },
        projects: [],
        education: [],
        awards: [],
        events: [],
        techSkills: []
      };
    }
  }
}
