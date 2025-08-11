
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import React, { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { sendContactMessage } from "@/app/actions";
import { CountrySelector } from "@/components/country-selector";

type RequiredConfig = { name?: boolean; email?: boolean; phone?: boolean; message?: boolean };

function buildFormSchema(required: RequiredConfig) {
  const requireName = required.name ?? true;
  const requireEmail = required.email ?? true;
  const requirePhone = required.phone ?? false;
  const requireMessage = required.message ?? true;

  const nameSchema = requireName
    ? z.string().min(2, { message: "Name must be at least 2 characters." })
    : z.union([z.literal(""), z.string()]).optional();

  const emailSchema = requireEmail
    ? z.string().email({ message: "Please enter a valid email address." })
    : z.union([z.literal(""), z.string().email()]).optional();

  const messageSchema = requireMessage
    ? z.string().min(1, { message: "Message cannot be empty." })
    : z.union([z.literal(""), z.string()]).optional();

  const phoneSchema = requirePhone
    ? z.object({
        countryCode: z.string().min(1, { message: "Select a country code." }),
        number: z.string().min(1, { message: "Enter a phone number." }),
      })
    : z
        .object({
          countryCode: z.union([z.literal(""), z.string()]).optional(),
          number: z.union([z.literal(""), z.string()]).optional(),
        })
        .optional();

  return z.object({
    name: nameSchema,
    email: emailSchema,
    phone: phoneSchema,
    message: messageSchema,
  });
}

function SubmitButton({ isSubmitting }: { isSubmitting: boolean }) {
  return (
    <Button type="submit" disabled={isSubmitting} className="w-full">
      {isSubmitting ? "Sending..." : "Send Message"}
    </Button>
  );
}

interface UploadSettings { enabled?: boolean; accept?: string; maxSizeMB?: number }

export function ContactForm({ sectionTitles, required, uploadSettings }: { sectionTitles?: any; required?: RequiredConfig, uploadSettings?: UploadSettings }) {
  const { toast } = useToast();
  const [isClient, setIsClient] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const formSchema = React.useMemo(() => buildFormSchema(required || {}), [required]);

  const form = useForm<z.infer<ReturnType<typeof buildFormSchema>>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: {
        countryCode: "+1-United States",
        number: "",
      },
      message: "",
    },
  });

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    setIsSubmitting(true);
    try {
      // Create FormData from the form data
      const formData = new FormData();
      formData.append('name', data.name);
      formData.append('email', data.email);
      formData.append('message', data.message);
      
      // Add phone data if provided
      if (data.phone && data.phone.countryCode && data.phone.number) {
        formData.append('phone.countryCode', data.phone.countryCode);
        formData.append('phone.number', data.phone.number);
      }

      // Add attachment if enabled and selected
      if (uploadSettings?.enabled && selectedFile) {
        // Validate max size
        const maxBytes = (uploadSettings.maxSizeMB ?? 5) * 1024 * 1024;
        if (selectedFile.size > maxBytes) {
          toast({
            title: "File too large",
            description: `Max file size is ${uploadSettings.maxSizeMB ?? 5} MB`,
            variant: "destructive",
          });
          setIsSubmitting(false);
          return;
        }
        formData.append('attachment', selectedFile);
      }
      
      const result = await sendContactMessage(null, formData);
      
      if (result.message) {
          toast({
              title: result.message.includes('Thank you') ? "Success!" : "Notice",
              description: result.message,
          });
          if (result.message.includes('Thank you')) {
              form.reset();
          }
      } else if (result.errors) {
        // Handle validation errors with specific toast messages
        const errorMessages: string[] = [];
        
        if (result.errors.name) {
          errorMessages.push("Name is required");
        }
        if (result.errors.email) {
          errorMessages.push("Email is required");
        }
        if (result.errors.message) {
          errorMessages.push("Message is required");
        }
        
        if (errorMessages.length > 0) {
          toast({
            title: "Missing Required Fields",
            description: errorMessages.join(", "),
            variant: "destructive",
          });
        }
      }
    } catch (error) {
      toast({
          title: "Error",
          description: "An unexpected error occurred. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isClient) {
    return null; // Render nothing on the server
  }


  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="!text-left">{sectionTitles?.contactNameLabel || 'Name'}</FormLabel>
              <FormControl>
                <Input placeholder={sectionTitles?.contactNamePlaceholder || 'Your Name'} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="!text-left">{sectionTitles?.contactEmailLabel || 'Email'}</FormLabel>
              <FormControl>
                <Input placeholder={sectionTitles?.contactEmailPlaceholder || 'your.email@example.com'} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid grid-cols-3 gap-2">
          <FormField
            control={form.control}
            name="phone.countryCode"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="!text-left">{sectionTitles?.contactPhoneLabel || 'Phone'}</FormLabel>
                <FormControl>
                  <CountrySelector
                    value={field.value}
                    onValueChange={field.onChange}
                    placeholder={sectionTitles?.contactPhoneCodePlaceholder || 'Code'}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="phone.number"
            render={({ field }) => (
              <FormItem className="col-span-2">
                <FormLabel className="!text-left opacity-0">{sectionTitles?.contactPhoneLabel || 'Phone'}</FormLabel>
                <FormControl>
                  <Input 
                    placeholder={sectionTitles?.contactPhonePlaceholder || 'Phone number'} 
                    type="tel"
                    {...field} 
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        {uploadSettings?.enabled && (
          <FormItem>
              <FormLabel className="!text-left">Attachment (optional)</FormLabel>
            <FormControl>
              <Input 
                type="file" 
                accept={uploadSettings.accept || '.pdf,.doc,.docx'}
                onChange={(e) => {
                  const file = e.target.files?.[0] || null;
                  setSelectedFile(file);
                }}
              />
            </FormControl>
            <p className="text-xs text-muted-foreground">
              Accepted: {uploadSettings.accept || '.pdf,.doc,.docx'} · Max size: {uploadSettings.maxSizeMB ?? 5}MB
            </p>
          </FormItem>
        )}
        <FormField
          control={form.control}
          name="message"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="!text-left">{sectionTitles?.contactMessageLabel || 'Message'}</FormLabel>
              <FormControl>
                <Textarea
                  placeholder={sectionTitles?.contactMessagePlaceholder || 'Tell me about your project or idea.'}
                  className="resize-none"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <SubmitButton isSubmitting={isSubmitting} />
      </form>
    </Form>
  );
}
