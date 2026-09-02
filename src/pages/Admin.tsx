import { ShieldCheck } from 'lucide-react';

export default function Admin() {
  return (
    <div className="container mx-auto px-4 py-16">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <div className="bg-primary/20 p-3 rounded-xl text-primary">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        </div>

        <div className="bg-card border border-border/50 rounded-2xl p-8 text-center text-muted-foreground shadow-sm">
          <p className="text-lg">
            Authentication required to view system metrics.
          </p>
          <p className="mt-2 text-sm opacity-70">
            (The admin dashboard is a placeholder in this template. Connect it
            to your database metrics.)
          </p>
        </div>
      </div>
    </div>
  );
}
