"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ComboResults } from "@/components/combo-results"

const BUDGET_TIERS = [
  { value: 10, label: "$10", color: "from-chart-1 to-chart-2", tier: "I" },
  { value: 15, label: "$15", color: "from-chart-2 to-chart-3", tier: "II" },
  { value: 30, label: "$30", color: "from-chart-3 to-chart-1", tier: "III" },
]

export function BudgetSelector() {
  const [selectedBudget, setSelectedBudget] = useState<number | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleBudgetSelect = async (budget: number) => {
    setSelectedBudget(budget)
    setIsLoading(true)

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500))
    setIsLoading(false)
  }

  return (
    <section className="relative py-12 md:py-20">
      <div className="absolute inset-0 scan-lines opacity-50" />

      <div className="container mx-auto px-4 relative">
        {/* Budget tier selection */}
        {!selectedBudget && (
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded border-2 border-primary/30 bg-primary/5">
                <div className="w-2 h-2 bg-primary animate-pulse" />
                <span className="font-mono text-xs font-bold tracking-wider text-primary">SELECT TIER</span>
              </div>
              <h2 className="text-3xl md:text-4xl font-bold text-balance">Selecciona tu presupuesto</h2>
              <p className="text-muted-foreground text-sm font-mono">
                Cada tier incluye 3+ combos optimizados con 10+ juegos
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
              {BUDGET_TIERS.map((tier) => (
                <Card
                  key={tier.value}
                  className="relative overflow-hidden group cursor-pointer transition-all hover:scale-105 hover:shadow-xl border-2"
                  onClick={() => handleBudgetSelect(tier.value)}
                >
                  <div
                    className={`absolute inset-x-0 top-0 h-2 bg-gradient-to-r ${tier.color} group-hover:h-3 transition-all`}
                  />

                  <div className="p-8 text-center space-y-6">
                    {/* Grid decoration */}
                    <div className="absolute inset-0 grid-pattern opacity-20 group-hover:opacity-30 transition-opacity" />

                    <div className="relative space-y-3">
                      {/* Tier badge */}
                      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full border-4 border-primary/20 bg-primary/10 mb-2">
                        <span className="text-2xl font-bold text-primary">{tier.tier}</span>
                      </div>

                      <div className="text-6xl md:text-7xl font-bold text-primary tracking-tight">{tier.label}</div>

                      {/* Technical specs */}
                      <div className="flex items-center justify-center gap-3 text-xs font-mono text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <div className="w-2 h-2 border border-current" />
                          <span>10+ GAMES</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <div className="w-2 h-2 border border-current" />
                          <span>3 COMBOS</span>
                        </div>
                      </div>
                    </div>

                    <Button
                      className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-sm tracking-wide h-12 border-2 border-primary/20 shadow-lg"
                      size="lg"
                    >
                      INICIAR BÚSQUEDA →
                    </Button>
                  </div>
                </Card>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16 max-w-3xl mx-auto">
              {[
                { label: "JUEGOS", value: "10+", sublabel: "Por combo" },
                { label: "OPTIMIZADO", value: "100%", sublabel: "Algoritmo IA" },
                { label: "TIEMPO REAL", value: "API", sublabel: "Steam oficial" },
              ].map((stat, i) => (
                <div key={i} className="relative group">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent rounded-lg" />
                  <div className="relative border-2 border-border rounded-lg p-6 bg-card/50 backdrop-blur-sm">
                    <div className="text-xs font-mono text-muted-foreground mb-2">{stat.label}</div>
                    <div className="text-4xl font-bold text-primary mb-1">{stat.value}</div>
                    <div className="text-xs text-muted-foreground font-mono">{stat.sublabel}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Results */}
        {selectedBudget && (
          <ComboResults budget={selectedBudget} isLoading={isLoading} onBack={() => setSelectedBudget(null)} />
        )}
      </div>
    </section>
  )
}
