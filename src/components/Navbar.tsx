import { Link } from 'react-router-dom';
import { Download } from 'lucide-react';

export default function Navbar() {
  return (
    <nav className="border-b border-border/40 backdrop-blur-[80px] bg-background/80 sticky top-0 z-50">
      <div className="container mx-auto px-4 h-12 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-xl font-bold">
          <div className="bg-primary p-1.5 rounded-lg">
            <Download className="w-5 h-5 text-primary-foreground" />
          </div>
          <span>MediaFetch</span>
        </Link>
        <div className="flex items-center gap-6 text-sm font-medium text-muted-foreground hidden sm:flex">
          <Link to="/" className="hover:text-foreground transition-colors">
            Home
          </Link>
          <a
            href="#platforms"
            className="hover:text-foreground transition-colors"
          >
            Supported Platforms
          </a>
          <a
            href="#how-it-works"
            className="hover:text-foreground transition-colors"
          >
            How It Works
          </a>
          <a href="#faq" className="hover:text-foreground transition-colors">
            FAQ
          </a>
        </div>
      </div>
    </nav>
  );
}
