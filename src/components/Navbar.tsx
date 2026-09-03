import { Link } from 'react-router-dom';
import { Download, Menu } from 'lucide-react';

export default function Navbar() {
  return (
    <nav className="sticky top-0 z-50 bg-background/85 backdrop-blur-xl">
      <div className="mx-auto flex h-[70px] max-w-6xl items-center justify-between px-5 lg:px-0">
        <Link
          to="/"
          className="group flex items-center gap-2.5"
          aria-label="MediaFetch home"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-red-500 text-white transition-all duration-500 ease-out group-hover:scale-105">
            <Download className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-lg font-semibold tracking-tight">
            MediaFetch
          </span>
        </Link>
        <div className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
          <a
            href="#how-it-works"
            className="transition-all duration-500 ease-out hover:text-white"
          >
            How it works
          </a>
          <a
            href="#platforms"
            className="transition-all duration-500 ease-out hover:text-white"
          >
            Platforms
          </a>
          <a
            href="#about"
            className="transition-all duration-500 ease-out hover:text-white"
          >
            About
          </a>
        </div>
        <a
          href="#downloader"
          className="hidden rounded-full bg-white px-4 py-2 text-sm font-semibold text-black transition-all duration-500 ease-out hover:bg-red-500 hover:text-white sm:inline-flex"
        >
          Start downloading
        </a>
        <a
          href="#downloader"
          className="flex h-10 w-10 items-center justify-center rounded-full text-white transition-all duration-500 ease-out hover:bg-white/10 sm:hidden"
          aria-label="Start downloading"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </a>
      </div>
    </nav>
  );
}
