export default function Footer() {
  return (
    <footer className="border-t border-border/40 py-8 text-center text-sm text-muted-foreground mt-16">
      <div className="container mx-auto px-4">
        <p className="mb-2">
          &copy; {new Date().getFullYear()} MediaFetch. All rights reserved.
        </p>
        <p className="max-w-2xl mx-auto text-xs opacity-70">
          <strong>Acceptable Use Notice:</strong> MediaFetch is provided for
          educational and personal archival purposes only. Do not download
          copyrighted content without permission. By using this service, you
          agree to respect the terms of service of the respective platforms and
          all applicable intellectual property laws. We do not store downloaded
          files permanently.
        </p>
      </div>
    </footer>
  );
}
