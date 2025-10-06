import { Card } from "@/components/ui/card"
import { ExternalLink, ThumbsUp } from "lucide-react"
import type { Game } from "@/lib/types"

interface GameCardProps {
  game: Game
}

export function GameCard({ game }: GameCardProps) {
  return (
    <Card className="group overflow-hidden hover:shadow-lg transition-all border-2 hover:border-primary/50">
      {/* Game image */}
      <div className="relative aspect-video overflow-hidden bg-muted">
        <img
          src={game.image || "/placeholder.svg"}
          alt={game.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />

        {game.discount > 0 && (
          <div className="absolute top-2 right-2 px-3 py-1 rounded bg-primary text-primary-foreground text-xs font-bold border-2 border-primary-foreground/20 shadow-lg">
            -{game.discount}%
          </div>
        )}

        <div className="absolute inset-0 scan-lines opacity-30 pointer-events-none" />
      </div>

      {/* Game info */}
      <div className="p-4 space-y-3 bg-gradient-to-br from-card to-muted/20">
        <div>
          <h3 className="font-bold text-sm line-clamp-2 group-hover:text-primary transition-colors leading-tight">
            {game.name}
          </h3>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-muted border border-border">
            <ThumbsUp className="w-3 h-3 text-primary" />
            <span className="text-xs font-bold">{game.reviews}%</span>
          </div>

          <div className="text-right">
            <div className="text-xl font-bold text-primary">${game.price.toFixed(2)}</div>
          </div>
        </div>

        <a
          href={`https://store.steampowered.com/search/?term=${encodeURIComponent(game.name)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 w-full py-2 px-3 rounded-md bg-primary/10 hover:bg-primary hover:text-primary-foreground border-2 border-primary/20 hover:border-primary text-xs font-bold transition-all"
        >
          VER EN STEAM
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </Card>
  )
}
