import { Download } from 'lucide-react';

export default function Footer() {
  return (
    <footer id="about" className="mt-12 border-t border-white/10">
      <div className="mx-auto grid max-w-6xl gap-6 px-5 py-8 text-sm text-muted-foreground md:grid-cols-[1fr_auto] lg:px-0">
        <div>
          <div className="mb-2 flex items-center gap-2 text-white">
            <Download className="h-4 w-4 text-red-500" aria-hidden="true" />
            <span className="font-semibold">MediaFetch</span>
          </div>
          <p className="max-w-xl text-xs leading-5">
            For personal and permitted archival use. Only download content you
            own or have permission to save. Files are processed temporarily and
            are not kept permanently.
          </p>
        </div>
        <p className="self-end text-xs">
          © {new Date().getFullYear()} MediaFetch
        </p>
      </div>
    </footer>
  );
}
