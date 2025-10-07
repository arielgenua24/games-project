"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ArrowLeft, Copy, Share2 } from "lucide-react"
import { GameCard } from "@/components/game-card"
import type { GameCombo } from "@/lib/types"
import tiersData from "@/lib/data.json"

interface ComboResultsProps {
  budget: number
  isLoading: boolean
  onBack: () => void
}


export function ComboResults({ budget, isLoading, onBack }: ComboResultsProps) {
  const [groups, setGroups] = useState<any[]>([])
  const [copiedGroupId, setCopiedGroupId] = useState<number | null>(null)

  useEffect(() => {
    if (!isLoading) {
      // Determinar qué tier usar basado en el presupuesto
      let tierKey = "TIER $10"
      if (budget >= 30) {
        tierKey = "TIER $30"
      } else if (budget >= 15) {
        tierKey = "TIER $15"
      }

      const tierGroups = (tiersData as any)[tierKey] || []
      setGroups(tierGroups)
    }
  }, [budget, isLoading])


  if (isLoading) {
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
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded border-2 border-primary/30 bg-primary/5">
                <div className="w-2 h-2 bg-primary animate-pulse" />
                <span className="font-mono text-xs font-bold tracking-wider text-primary">CARGANDO TU SELECCIÓN</span>
              </div>
              <p className="text-sm text-muted-foreground font-mono">Preparando los mejores juegos...</p>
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
                  <div className="text-xs text-muted-foreground font-mono mb-1">GRUPOS</div>
                  <div className="text-3xl font-bold text-primary">{groups.length}</div>
                </div>
              </div>
            </div>

          </div>
        </Card>
      </div>

      <div className="space-y-8">
        {groups.map((group, index) => {
          const totalPrice = group.games.reduce((sum: number, game: any) => sum + game.salePrice, 0)
          
          return (
            <Card key={group.group_id} className="relative overflow-hidden border-2 hover:shadow-xl transition-all">
              <div
                className={`absolute inset-x-0 top-0 h-3 bg-gradient-to-r ${
                  index === 0
                    ? "from-chart-1 to-chart-2"
                    : index === 1
                      ? "from-chart-2 to-chart-3"
                      : "from-chart-3 to-chart-1"
                }`}
              />

              {/* Group header */}
              <div className="border-b-2 border-border bg-muted/30 px-6 py-6 mt-3">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 flex-wrap">
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border-2 border-primary/20">
                        <span className="font-mono text-sm font-bold text-primary">
                          {group.group_name}
                        </span>
                      </div>
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-card border-2 border-border">
                        <div className="w-2 h-2 bg-primary rounded-full" />
                        <span className="text-xs font-mono font-bold">{group.games.length} JUEGOS</span>
                      </div>
                    </div>

                    <div className="flex items-baseline gap-3">
                      <span className="text-4xl font-bold text-primary">${totalPrice.toFixed(2)}</span>
                      <span className="text-sm text-muted-foreground font-mono">
                        / ${budget} • {((totalPrice / budget) * 100).toFixed(0)}% usado
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={async () => {
                        const text = group.games.map((game: any) => 
                          `${game.title} - $${game.salePrice} (${game.savings}% OFF)`
                        ).join("\n") + `\n\nTotal: $${totalPrice.toFixed(2)}`
                        
                        try {
                          await navigator.clipboard.writeText(text)
                          setCopiedGroupId(group.group_id)
                          setTimeout(() => setCopiedGroupId(null), 2000)
                        } catch (err) {
                          console.error('Error al copiar:', err)
                        }
                      }}
                      className={`gap-2 border-2 font-bold transition-all ${
                        copiedGroupId === group.group_id 
                          ? 'bg-primary text-primary-foreground border-primary' 
                          : ''
                      }`}
                    >
                      <Copy className="w-4 h-4" />
                      {copiedGroupId === group.group_id ? '✓ COPIADO' : 'COPIAR'}
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="gap-2 border-2 font-bold bg-transparent"
                      onClick={async () => {
                        const text = `${group.group_name}\n\n${group.games.map((game: any) => 
                          `${game.title} - $${game.salePrice} (${game.savings}% OFF)`
                        ).join("\n")}\n\nTotal: $${totalPrice.toFixed(2)}`
                        
                        // Intentar usar Web Share API si está disponible
                        if (navigator.share) {
                          try {
                            await navigator.share({
                              title: `${group.group_name} - Steam Pass`,
                              text: text,
                            })
                          } catch (err) {
                            if ((err as Error).name !== 'AbortError') {
                              console.error('Error al compartir:', err)
                            }
                          }
                        } else {
                          // Fallback: copiar al portapapeles
                          try {
                            await navigator.clipboard.writeText(text)
                            setCopiedGroupId(group.group_id)
                            setTimeout(() => setCopiedGroupId(null), 2000)
                          } catch (err) {
                            console.error('Error al copiar:', err)
                          }
                        }
                      }}
                    >
                      <Share2 className="w-4 h-4" />
                      COMPARTIR
                    </Button>
                  </div>
                </div>
              </div>

              {/* Games grid */}
              <div className="p-6 bg-gradient-to-br from-background to-muted/20">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {group.games.map((game: any, gameIndex: number) => (
                    <GameCard 
                      key={gameIndex} 
                      game={{
                        name: game.title,
                        price: game.salePrice,
                        normalPrice: game.normalPrice,
                        discount: game.savings,
                        rating: game.steamRatingPercent,
                        image: game.thumb,
                        metacritic: game.metacriticScore
                      }} 
                    />
                  ))}
                </div>
              </div>
            </Card>
          )
        })}
      </div>

      {groups.length === 0 && (
        <Card className="p-12 text-center border-2">
          <div className="space-y-4">
            <div className="text-6xl">😔</div>
            <p className="text-lg font-bold">No se encontraron grupos</p>
            <p className="text-sm text-muted-foreground font-mono">Intenta con otro presupuesto</p>
          </div>
        </Card>
      )}
    </div>
  )
}
