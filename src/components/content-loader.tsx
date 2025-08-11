interface ContentLoaderProps {
  message?: string;
  className?: string;
}

export function ContentLoader({ message = "Loading content...", className = "" }: ContentLoaderProps) {
  return (
    <div className={`min-h-screen flex items-center justify-center ${className}`}>
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
        <p className="text-muted-foreground">{message}</p>
      </div>
    </div>
  );
}

export function ContentError({ message = "Failed to load content", className = "" }: ContentLoaderProps) {
  return (
    <div className={`min-h-screen flex items-center justify-center ${className}`}>
      <div className="text-center">
        <div className="w-12 h-12 mx-auto mb-4 text-destructive">
          <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        </div>
        <p className="text-destructive font-medium">{message}</p>
        <p className="text-muted-foreground text-sm mt-2">Please refresh the page to try again.</p>
      </div>
    </div>
  );
}
