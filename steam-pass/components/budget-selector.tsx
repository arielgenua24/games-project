"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ComboResults } from "@/components/combo-results"
import tiersData from "@/lib/data.json"

const BUDGET_TIERS = [
  { value: 10, label: "$10", color: "from-chart-1 to-chart-2", tier: "I", tierKey: "TIER $10" },
  { value: 15, label: "$15", color: "from-chart-2 to-chart-3", tier: "II", tierKey: "TIER $15" },
  { value: 30, label: "$30", color: "from-chart-3 to-chart-1", tier: "III", tierKey: "TIER $30" },
]

// Función para obtener imágenes de juegos de cada tier
const getTierImages = (tierKey: string) => {
  const tierGroups = (tiersData as any)[tierKey] || []
  const allGames = tierGroups.flatMap((group: any) => group.games)
  return allGames.slice(0, 6).map((game: any) => game.thumb)
}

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
              {BUDGET_TIERS.map((tier) => {
                const tierImages = getTierImages(tier.tierKey)
                
                return (
                  <Card
                    key={tier.value}
                    className="relative overflow-hidden group cursor-pointer transition-all hover:scale-105 hover:shadow-xl border-2"
                    onClick={() => handleBudgetSelect(tier.value)}
                  >
                    <div
                      className={`absolute inset-x-0 top-0 h-2 bg-gradient-to-r ${tier.color} group-hover:h-3 transition-all`}
                    />

                    {/* Floating game images background */}
                    <div className="absolute inset-0 overflow-hidden opacity-[0.125] group-hover:opacity-25 transition-opacity">
                      {tierImages.map((img: string, idx: number) => (
                        <img
                          key={idx}
                          src={img}
                          alt=""
                          className="absolute w-20 h-auto object-cover rounded opacity-60"
                          style={{
                            top: `${(idx * 25) % 80}%`,
                            left: `${(idx * 30) % 100}%`,
                            animation: `floatX ${8 + idx * 2}s ease-in-out infinite`,
                            animationDelay: `${idx * 0.5}s`,
                          }}
                        />
                      ))}
                    </div>

                    <div className="p-8 text-center space-y-6 relative z-10">
                      {/* Grid decoration */}
                      <div className="absolute inset-0 grid-pattern opacity-20 group-hover:opacity-30 transition-opacity" />

                    <div className="relative space-y-3">
                      {/* Tier badge */}
                      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full border-4 border-primary/20 bg-primary/10 mb-2">
                        <span className="text-2xl font-bold text-primary">{tier.tier}</span>
                      </div>

                      <div className="text-6xl md:text-7xl font-bold text-primary tracking-tight">{tier.label}</div>

                      {/* Stats */}
                      <div className="flex items-center justify-center gap-3 text-xs font-mono text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <div className="w-2 h-2 border border-current" />
                          <span>JUEGOS CURADOS</span>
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
              )
              })}
            </div>

            {/* Community Section */}
            <div className="mt-24 relative">
              <div className="absolute inset-0 bg-gradient-to-r from-chart-1/20 via-chart-2/20 to-chart-3/20 rounded-2xl blur-3xl" />
              
              <Card className="relative border-4 border-dashed border-primary/30 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-chart-1/5 via-chart-2/5 to-chart-3/5" />
                <div className="absolute inset-0 grid-pattern opacity-10" />
                
                <div className="relative p-12 md:p-16 text-center space-y-8">
                  {/* Animated badge */}
                  <div className="inline-flex items-center gap-3 px-6 py-3 rounded-full border-2 border-primary/40 bg-primary/10 animate-pulse">
                    <div className="w-3 h-3 bg-primary rounded-full animate-ping" />
                    <span className="font-mono text-sm font-bold tracking-wider text-primary">PRÓXIMAMENTE</span>
                  </div>

                  {/* Main heading */}
                  <div className="space-y-4">
                    <h2 className="text-5xl md:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-chart-1 via-chart-2 to-chart-3 leading-tight">
                      TIERS CREADOS<br/>POR LA COMUNIDAD
                    </h2>
                    <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto font-medium">
                      Pronto podrás crear y compartir tus propias colecciones personalizadas de juegos
                    </p>
                  </div>

                  {/* Features grid */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto mt-12">
                    {[
                      { icon: "🎨", title: "Personaliza", desc: "Crea tu propia selección" },
                      { icon: "🤝", title: "Comparte", desc: "Con toda la comunidad" },
                      { icon: "⭐", title: "Vota", desc: "Las mejores colecciones" },
                    ].map((feature, i) => (
                      <div key={i} className="relative group">
                        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent rounded-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="relative border-2 border-border rounded-xl p-6 bg-card/80 backdrop-blur-sm hover:border-primary/50 transition-all">
                          <div className="text-5xl mb-3">{feature.icon}</div>
                          <div className="text-lg font-bold mb-2">{feature.title}</div>
                          <div className="text-sm text-muted-foreground font-mono">{feature.desc}</div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* CTA Button */}
                  <Button
                    disabled
                    className="mt-8 bg-gradient-to-r from-chart-1 via-chart-2 to-chart-3 text-white font-bold text-lg px-12 py-6 h-auto border-2 border-white/20 shadow-2xl opacity-60"
                    size="lg"
                  >
                    ÚNETE A LA LISTA DE ESPERA →
                  </Button>
                </div>
              </Card>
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
