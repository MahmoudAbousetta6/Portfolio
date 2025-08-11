

'use client';

import Link from "next/link";
import { Github, Linkedin, Instagram } from "lucide-react";
import { Button } from "./ui/button";
import { useEffect, useState } from "react";
import { getContent } from "@/app/actions";

const TikTokIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2859 3333" {...props} shapeRendering="geometricPrecision" textRendering="geometricPrecision" imageRendering="optimizeQuality" fillRule="evenodd" clipRule="evenodd">
        <path d="M2081 0c55 473 319 755 778 785v532c-266 26-499-61-770-225v995c0 1264-1378 1659-1932 753-356-583-138-1606 1004-1647v561c-87 14-180 36-265 65-254 86-398 247-358 531 77 544 1075 705 992-358V1h551z" fillRule="nonzero" />
    </svg>
);

const FacebookIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" {...props}>
        <path d="M9.198 21.5h4v-8.01h3.604l.396-3.98h-4v-2.001c0-1.114.288-1.573 1.573-1.573h2.427v-3.981h-3.427c-3.773 0-4.573 2.534-4.573 4.573v2.981h-3.065v3.98h3.065v8.01z" />
    </svg>
);


export function Footer() {
  const [footer, setFooter] = useState<any>(null);

  // Helper function to check if a URL is valid and should be displayed
  const isValidUrl = (url: string | undefined): boolean => {
    return url && url !== "#" && url !== "" && url.trim() !== "";
  };

  useEffect(() => {
    async function fetchData() {
        const content = await getContent();
        setFooter(content.footer);
    }
    fetchData();
  }, []);

  if (!footer) return null;

  return (
    <footer className="border-t border-primary/20">
      <div className="container flex flex-col items-center justify-between gap-4 py-10 md:h-24 md:flex-row md:py-0">
        <p className="text-center text-sm leading-loose text-muted-foreground md:text-left">
          {footer.copyright}
        </p>
        <div className="flex items-center gap-2">
            {isValidUrl(footer.githubUrl) && (
                <Button variant="ghost" size="icon" asChild className="hover:text-primary">
                    <Link href={footer.githubUrl} target="_blank" rel="noopener noreferrer">
                        <Github className="h-5 w-5" />
                        <span className="sr-only">GitHub</span>
                    </Link>
                </Button>
            )}
            {isValidUrl(footer.linkedinUrl) && (
                <Button variant="ghost" size="icon" asChild className="hover:text-primary">
                    <Link href={footer.linkedinUrl} target="_blank" rel="noopener noreferrer">
                        <Linkedin className="h-5 w-5" />
                        <span className="sr-only">LinkedIn</span>
                    </Link>
                </Button>
            )}
            {isValidUrl(footer.instagramUrl) && (
                <Button variant="ghost" size="icon" asChild className="hover:text-primary">
                    <Link href={footer.instagramUrl} target="_blank" rel="noopener noreferrer">
                        <Instagram className="h-5 w-5" />
                        <span className="sr-only">Instagram</span>
                    </Link>
                </Button>
            )}
            {isValidUrl(footer.tiktokUrl) && (
                <Button variant="ghost" size="icon" asChild className="hover:text-primary">
                    <Link href={footer.tiktokUrl} target="_blank" rel="noopener noreferrer">
                        <TikTokIcon className="h-5 w-5 fill-current" />
                        <span className="sr-only">TikTok</span>
                    </Link>
                </Button>
            )}
            {isValidUrl(footer.facebookUrl) && (
                <Button variant="ghost" size="icon" asChild className="hover:text-primary">
                    <Link href={footer.facebookUrl} target="_blank" rel="noopener noreferrer">
                        <FacebookIcon className="h-5 w-5 fill-current" />
                        <span className="sr-only">Facebook</span>
                    </Link>
                </Button>
            )}
        </div>
      </div>
    </footer>
  );
}
