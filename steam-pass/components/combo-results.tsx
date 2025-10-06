"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ArrowLeft, Copy, Share2, Filter } from "lucide-react"
import { GameCard } from "@/components/game-card"
import type { GameCombo } from "@/lib/types"

interface ComboResultsProps {
  budget: number
  isLoading: boolean
  onBack: () => void
}

type FilterType = "balanced" | "rating" | "count"

export function ComboResults({ budget, isLoading, onBack }: ComboResultsProps) {
  const [combos, setCombos] = useState<GameCombo[]>([])
  const [activeFilter, setActiveFilter] = useState<FilterType>("balanced")
  const [isFetching, setIsFetching] = useState(false)

  useEffect(() => {
    const fetchCombos = async () => {
      console.log("[v0] Fetching combos for budget:", budget, "filter:", activeFilter)
      setIsFetching(true)

      try {
        const response = await fetch(`/api/rank?budget=${budget}&filter=${activeFilter}`)

        if (!response.ok) {
          throw new Error("API request failed")
        }

        const data = await response.json()
        console.log("[v0] Received combos:", data.combos?.length || 0)

        if (data.combos && data.combos.length > 0) {
          setCombos(data.combos)
        } else {
          console.log("[v0] No combos returned, using empty array")
          setCombos([])
        }
      } catch (error) {
        console.error("[v0] Error fetching combos:", error)
        setCombos([])
      } finally {
        setIsFetching(false)
      }
    }

    if (!isLoading) {
      fetchCombos()
    }
  }, [budget, isLoading, activeFilter])

  const handleCopyCombo = (combo: GameCombo) => {
    const text =
      combo.games.map((game) => `${game.name} - $${game.price} (${game.discount}% OFF)`).join("\n") +
      `\n\nTotal: $${combo.total.toFixed(2)}`

    navigator.clipboard.writeText(text)
  }

  if (isLoading || isFetching) {
    return (
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-center py-20">
          <div className="text-center space-y-6">
            <div className="relative w-24 h-24 mx-auto">
              <div className="absolute inset-0 border-4 border-primary/20 rounded-full" />
              <div className="absolute inset-0 border-4 border-primary border-t-transparent rounded-full animate-spin" />
              <div className="absolute inset-3 border-4 border-chart-2/20 rounded-full" />
              <div
                className="absolute inset-3 border-4 border-chart-2 border-t-transparent rounded-full animate-spin"
                style={{ animationDirection: "reverse", animationDuration: "1.5s" }}
              />
            </div>
            <div className="space-y-2">
              <p className="text-lg font-bold text-primary">CALCULANDO COMBOS</p>
              <p className="text-sm text-muted-foreground font-mono">Optimizando valor y descuentos...</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-r from-chart-1/10 via-chart-2/10 to-chart-3/10 rounded-lg" />
        <Card className="relative border-2 overflow-hidden">
          {/* Color band decoration */}
          <div className="absolute inset-x-0 top-0 h-2 bg-gradient-to-r from-chart-1 via-chart-2 to-chart-3" />

          <div className="p-6 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <Button variant="outline" onClick={onBack} className="gap-2 border-2 font-bold w-fit bg-transparent">
                <ArrowLeft className="w-4 h-4" />
                CAMBIAR TIER
              </Button>

              <div className="flex items-center gap-6">
                <div className="text-right">
                  <div className="text-xs text-muted-foreground font-mono mb-1">PRESUPUESTO</div>
                  <div className="text-3xl font-bold text-primary">${budget}</div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-muted-foreground font-mono mb-1">COMBOS</div>
                  <div className="text-3xl font-bold text-primary">{combos.length}</div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
                <Filter className="w-4 h-4" />
                <span>FILTRAR:</span>
              </div>

              {[
                { id: "balanced" as FilterType, label: "BALANCEADO", icon: "⚖️" },
                { id: "rating" as FilterType, label: "MEJOR RATING", icon: "⭐" },
                { id: "count" as FilterType, label: "MÁS JUEGOS", icon: "🎮" },
              ].map((filter) => (
                <Button
                  key={filter.id}
                  variant={activeFilter === filter.id ? "default" : "outline"}
                  size="sm"
                  onClick={() => setActiveFilter(filter.id)}
                  className={`font-mono text-xs font-bold border-2 ${
                    activeFilter === filter.id
                      ? "bg-primary text-primary-foreground border-primary"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <span className="mr-1">{filter.icon}</span>
                  {filter.label}
                </Button>
              ))}
            </div>
          </div>
        </Card>
      </div>

      <div className="space-y-8">
        {combos.map((combo, index) => (
          <Card key={index} className="relative overflow-hidden border-2 hover:shadow-xl transition-all">
            <div
              className={`absolute inset-x-0 top-0 h-3 bg-gradient-to-r ${
                index === 0
                  ? "from-chart-1 to-chart-2"
                  : index === 1
                    ? "from-chart-2 to-chart-3"
                    : "from-chart-3 to-chart-1"
              }`}
            />

            {/* Combo header */}
            <div className="border-b-2 border-border bg-muted/30 px-6 py-6 mt-3">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-3 flex-wrap">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border-2 border-primary/20">
                      <span className="font-mono text-sm font-bold text-primary">
                        COMBO #{String(index + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-card border-2 border-border">
                      <div className="w-2 h-2 bg-primary rounded-full" />
                      <span className="text-xs font-mono font-bold">{combo.games.length} JUEGOS</span>
                    </div>
                    {combo.strategy && (
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-card border-2 border-border">
                        <span className="text-xs font-mono font-bold text-muted-foreground">
                          {combo.strategy === "rating"
                            ? "⭐ MEJOR RATING"
                            : combo.strategy === "count"
                              ? "🎮 MÁS JUEGOS"
                              : "⚖️ BALANCEADO"}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-baseline gap-3">
                    <span className="text-4xl font-bold text-primary">${combo.total.toFixed(2)}</span>
                    <span className="text-sm text-muted-foreground font-mono">
                      / ${budget} • {((combo.total / budget) * 100).toFixed(0)}% usado
                    </span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleCopyCombo(combo)}
                    className="gap-2 border-2 font-bold"
                  >
                    <Copy className="w-4 h-4" />
                    COPIAR
                  </Button>
                  <Button variant="outline" size="sm" className="gap-2 border-2 font-bold bg-transparent">
                    <Share2 className="w-4 h-4" />
                    COMPARTIR
                  </Button>
                </div>
              </div>
            </div>

            {/* Games grid */}
            <div className="p-6 bg-gradient-to-br from-background to-muted/20">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {combo.games.map((game, gameIndex) => (
                  <GameCard key={gameIndex} game={game} />
                ))}
              </div>
            </div>
          </Card>
        ))}
      </div>

      {combos.length === 0 && (
        <Card className="p-12 text-center border-2">
          <div className="space-y-4">
            <div className="text-6xl">😔</div>
            <p className="text-lg font-bold">No se encontraron combos</p>
            <p className="text-sm text-muted-foreground font-mono">Intenta con otro presupuesto o filtro</p>
          </div>
        </Card>
      )}
    </div>
  )
}
