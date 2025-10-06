"use client"

import { PongBackground } from "./pong-background"
import { useEffect, useRef } from "react"

export function Hero() {
  const badgeRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const badge = badgeRef.current
    if (!badge) return

    // The badge will be controlled by the PongBackground component
    // We just need to make it moveable
    badge.style.transition = "transform 0.1s linear"
  }, [])

  return (
    <section className="relative overflow-hidden border-b-2 border-border">
      <PongBackground />

      {/* Grid background */}
      <div className="absolute inset-0 grid-pattern opacity-40" style={{ zIndex: 2 }} />

      <div className="absolute inset-0 scan-lines opacity-30" style={{ zIndex: 2 }} />

      <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 2 }}>
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-chart-1 via-chart-2 to-chart-3" />
        <div className="absolute bottom-0 left-0 right-0 h-2 bg-gradient-to-r from-chart-4 via-chart-5 to-chart-1" />
      </div>

      <div className="relative container mx-auto px-4 py-20 md:py-28" style={{ zIndex: 10 }}>
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div
            ref={badgeRef}
            className="inline-flex items-center gap-3 px-6 py-4 rounded-sm bg-primary/20 border-4 border-primary shadow-[0_0_20px_rgba(255,107,53,0.5)] backdrop-blur-sm"
          >
            <div className="flex gap-1">
              <div className="w-2 h-2 rounded-full bg-chart-1 animate-pulse" />
              <div className="w-2 h-2 rounded-full bg-chart-2 animate-pulse" style={{ animationDelay: "0.2s" }} />
              <div className="w-2 h-2 rounded-full bg-chart-3 animate-pulse" style={{ animationDelay: "0.4s" }} />
            </div>
            <span className="font-mono text-lg font-bold tracking-widest text-primary drop-shadow-[0_0_10px_rgba(255,107,53,0.8)]">
              STEAM PASS
            </span>
            <div className="w-3 h-3 border-2 border-primary bg-primary/30" />
          </div>

          {/* Main heading */}
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-balance leading-tight">
            ¿Qué compras hoy en Steam con{" "}
            <span className="relative inline-block">
              <span className="relative z-10 text-primary">tu presupuesto</span>
              <span className="absolute inset-0 bg-primary/10 -skew-x-12 rounded" />
            </span>
            ?
          </h1>

          {/* Subheading */}
          <p className="text-xl md:text-2xl text-muted-foreground text-pretty max-w-2xl mx-auto leading-relaxed">
            Descubre <span className="font-bold text-foreground">3+ combos optimizados</span> con{" "}
            <span className="font-bold text-foreground">10+ juegos</span> en oferta. Maximiza tu inversión con nuestro
            algoritmo de valor.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-6 pt-6">
            {[
              { label: "API STEAM", icon: "🎮" },
              { label: "REAL-TIME", icon: "⚡" },
              { label: "OPTIMIZED", icon: "🎯" },
            ].map((spec, i) => (
              <div key={i} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-card border-2 border-border">
                <span className="text-lg">{spec.icon}</span>
                <span className="text-xs font-mono font-bold tracking-wider">{spec.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
