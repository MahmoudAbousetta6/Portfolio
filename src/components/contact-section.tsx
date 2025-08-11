import { ContactForm } from "@/components/contact-form";

type UploadSettings = { enabled?: boolean; accept?: string; maxSizeMB?: number };

export function ContactSection({ sectionTitles, required, uploadSettings }: { sectionTitles?: any; required?: { name?: boolean; email?: boolean; phone?: boolean; message?: boolean }; uploadSettings?: UploadSettings }) {
  return (
    <section id="contact" className="w-full min-h-screen flex items-center py-12 md:py-16 lg:py-20 bg-background">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex flex-col items-center justify-center space-y-6 text-center max-w-4xl mx-auto w-full">
          <div className="space-y-4">
            <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline text-accent uppercase">{sectionTitles?.contact || 'Get In Touch'}</h2>
            <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed px-4">
              {sectionTitles?.contactSubtitle || 'Ready to collaborate on your next project? Let\'s discuss how we can bring your vision to life.'}
            </p>
          </div>
        </div>
        <div className="mx-auto w-full max-w-sm lg:max-w-md mt-8">
          <ContactForm sectionTitles={sectionTitles} required={required} uploadSettings={uploadSettings} />
        </div>
      </div>
    </section>
  );
}
