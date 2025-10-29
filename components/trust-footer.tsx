import { Shield, BookOpen, Users } from "lucide-react"

export function TrustFooter() {
  return (
    <footer className="bg-primary text-primary-foreground py-16 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center space-y-6">
          <div className="flex items-center justify-center gap-3">
            <Shield className="h-6 w-6" />
            <p className="text-lg font-medium">Built for rigorous scholarship and faithful practice</p>
          </div>

          <p className="text-primary-foreground/80 max-w-2xl mx-auto leading-relaxed">
            A tool for the Church, by the Church
          </p>

          {/* Supporting Institutions */}
          <div className="pt-8 flex flex-wrap items-center justify-center gap-8 text-sm text-primary-foreground/60">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              <span>Divinity University</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              <span>Global Seminary Network</span>
            </div>
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              <span>Theological Research Institute</span>
            </div>
          </div>

          <div className="pt-8 border-t border-primary-foreground/20">
            <p className="text-xs text-primary-foreground/60">© 2025 Veritas Ex Omnia. All rights reserved.</p>
          </div>
        </div>
      </div>
    </footer>
  )
}
