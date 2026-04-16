import { Sparkles } from "lucide-react";
import { Link } from "@tanstack/react-router";

export function Footer() {
  return (
    <footer className="border-t border-border mt-24">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg gradient-primary flex items-center justify-center">
              <Sparkles className="w-3.5 h-3.5 text-primary-foreground" />
            </div>
            <span className="font-[family-name:var(--font-display)] text-lg font-bold gradient-text">NeonMart</span>
          </Link>
          <p className="text-sm text-muted-foreground">
            © 2026 NeonMart. Built for the future.
          </p>
        </div>
      </div>
    </footer>
  );
}
