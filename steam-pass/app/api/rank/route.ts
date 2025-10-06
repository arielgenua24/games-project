import { type NextRequest, NextResponse } from "next/server"
import type { Game, GameCombo } from "@/lib/types"

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const budget = Number(searchParams.get("budget")) || 10
  const filter = (searchParams.get("filter") || "balanced") as "balanced" | "rating" | "count"

  console.log("[v0] API called with budget:", budget, "filter:", filter)

  try {
    // Fetch featured games from Steam API
    const response = await fetch("https://store.steampowered.com/api/featuredcategories/?cc=US&l=en", {
      next: { revalidate: 3600 },
    })

    if (!response.ok) {
      console.log("[v0] Steam API response not OK, using fallback")
      throw new Error("Steam API failed")
    }

    const data = await response.json()
    const specials = data.specials?.items || []

    console.log("[v0] Steam API returned", specials.length, "games")

    const games: Game[] = specials
      .filter((item: any) => {
        const price = item.final_price / 100
        return price > 0 && price <= budget * 0.9 // Allow games up to 90% of budget
      })
      .map((item: any) => {
        const originalPrice = item.original_price / 100
        const finalPrice = item.final_price / 100
        const discountPercent = item.discount_percent || 0

        const totalReviews = (item.positive || 0) + (item.negative || 0)
        const positiveRatio = totalReviews > 0 ? item.positive / totalReviews : 0.5

        const quality = Math.log10(totalReviews + 1) * positiveRatio
        const deal = 1 + discountPercent / 100
        const valueScore = (quality * deal) / Math.max(finalPrice, 0.99)

        return {
          name: item.name,
          price: finalPrice,
          discount: discountPercent,
          reviews: Math.round(positiveRatio * 100),
          image: item.header_image || `/placeholder.svg?height=200&width=300&query=${encodeURIComponent(item.name)}`,
          appid: item.id,
          valueScore,
        }
      })
      .sort((a: any, b: any) => b.valueScore - a.valueScore)
      .slice(0, 100)

    console.log("[v0] Filtered to", games.length, "eligible games")

    if (games.length < 15) {
      console.log("[v0] Not enough games from API, using fallback")
      throw new Error("Not enough games")
    }

    const combos = generateMultipleCombos(games, budget, filter)
    console.log("[v0] Generated", combos.length, "combos")

    return NextResponse.json({ combos })
  } catch (error) {
    console.error("[v0] Error in API route:", error)

    const fallbackCombos = getFallbackCombos(budget, filter)
    console.log("[v0] Using fallback with", fallbackCombos.length, "combos")

    return NextResponse.json({
      combos: fallbackCombos,
      fallback: true,
    })
  }
}

function generateMultipleCombos(games: Game[], budget: number, primaryFilter: string): GameCombo[] {
  const combos: GameCombo[] = []

  const strategies: Array<{ type: "rating" | "count" | "balanced"; weight: number }> = [
    { type: primaryFilter as any, weight: 1 },
    { type: "balanced", weight: 0.8 },
    { type: primaryFilter === "rating" ? "count" : "rating", weight: 0.6 },
  ]

  // Shuffle games for more variety
  const shuffledGames = [...games].sort(() => Math.random() - 0.5)

  for (let i = 0; i < strategies.length; i++) {
    const strategy = strategies[i]
    // Use different subsets of games for each combo
    const startIndex = i * 20
    const gameSubset = [...shuffledGames.slice(startIndex), ...shuffledGames.slice(0, startIndex)]

    const combo = generateComboWithStrategy(gameSubset, budget, strategy.type)

    if (combo.games.length >= 10) {
      combos.push(combo)
      console.log(
        `[v0] Combo ${i + 1}: ${combo.games.length} games, $${combo.total.toFixed(2)}, strategy: ${strategy.type}`,
      )
    }
  }

  // If we still don't have 3 combos, generate more with relaxed rules
  let attempts = 0
  while (combos.length < 3 && attempts < 5) {
    const randomStrategy = ["rating", "count", "balanced"][combos.length % 3] as "rating" | "count" | "balanced"
    const randomSubset = [...games].sort(() => Math.random() - 0.5)
    const combo = generateComboWithStrategy(randomSubset, budget, randomStrategy)

    if (combo.games.length >= 10) {
      combos.push(combo)
      console.log(
        `[v0] Extra combo ${combos.length}: ${combo.games.length} games, $${combo.total.toFixed(2)}, strategy: ${randomStrategy}`,
      )
    }
    attempts++
  }

  return combos
}

function generateComboWithStrategy(
  games: Game[],
  budget: number,
  strategy: "rating" | "count" | "balanced",
): GameCombo {
  const combo: GameCombo = { games: [], total: 0, strategy }
  const sortedGames = [...games]

  if (strategy === "rating") {
    sortedGames.sort((a: any, b: any) => {
      const ratingDiff = b.reviews - a.reviews
      if (Math.abs(ratingDiff) > 10) return ratingDiff
      return b.valueScore - a.valueScore
    })
  } else if (strategy === "count") {
    sortedGames.sort((a, b) => a.price - b.price)
  } else {
    sortedGames.sort((a: any, b: any) => {
      const scoreA = (a.valueScore * (a.reviews / 100)) / a.price
      const scoreB = (b.valueScore * (b.reviews / 100)) / b.price
      return scoreB - scoreA
    })
  }

  const targetGames = strategy === "count" ? 15 : strategy === "rating" ? 10 : 12
  const minGames = 10

  // First pass: greedily add games
  for (const game of sortedGames) {
    if (combo.total + game.price <= budget && combo.games.length < targetGames) {
      combo.games.push(game)
      combo.total += game.price
    }

    if (combo.games.length >= targetGames) break
  }

  // Second pass: if we need more games, add cheaper ones
  if (combo.games.length < minGames) {
    const remainingGames = sortedGames.filter((g) => !combo.games.includes(g)).sort((a, b) => a.price - b.price)

    for (const game of remainingGames) {
      if (combo.total + game.price <= budget) {
        combo.games.push(game)
        combo.total += game.price
      }
      if (combo.games.length >= minGames) break
    }
  }

  // Round total to 2 decimals
  combo.total = Math.round(combo.total * 100) / 100

  return combo
}

function getFallbackCombos(budget: number, filter: string): GameCombo[] {
  const fallbackGames: Game[] = [
    { name: "Hollow Knight", price: 7.49, discount: 50, reviews: 95, image: "/hollow-knight-game.jpg" },
    { name: "Celeste", price: 4.99, discount: 75, reviews: 98, image: "/celeste-game.jpg" },
    { name: "Hades", price: 12.49, discount: 50, reviews: 98, image: "/hades-game.jpg" },
    { name: "Stardew Valley", price: 8.99, discount: 40, reviews: 97, image: "/stardew-valley-farm.png" },
    { name: "Terraria", price: 4.99, discount: 50, reviews: 97, image: "/terraria-game.jpg" },
    { name: "Dead Cells", price: 9.99, discount: 60, reviews: 94, image: "/dead-cells-game.jpg" },
    { name: "Undertale", price: 4.99, discount: 50, reviews: 96, image: "/undertale-game.jpg" },
    { name: "Slay the Spire", price: 2.49, discount: 75, reviews: 97, image: "/slay-the-spire-game.jpg" },
    { name: "Cuphead", price: 9.99, discount: 50, reviews: 95, image: "/cuphead-game.jpg" },
    { name: "The Binding of Isaac", price: 7.49, discount: 50, reviews: 94, image: "/binding-of-isaac-game.jpg" },
    { name: "Enter the Gungeon", price: 7.49, discount: 50, reviews: 93, image: "/enter-the-gungeon-game.jpg" },
    { name: "Ori and the Blind Forest", price: 9.99, discount: 50, reviews: 96, image: "/ori-game.jpg" },
    { name: "Vampire Survivors", price: 2.99, discount: 40, reviews: 96, image: "/vampire-survivors.jpg" },
    { name: "Portal 2", price: 4.99, discount: 75, reviews: 99, image: "/portal-2.jpg" },
    { name: "Factorio", price: 14.99, discount: 25, reviews: 98, image: "/factorio.jpg" },
    { name: "Risk of Rain 2", price: 9.99, discount: 60, reviews: 94, image: "/risk-of-rain-2.jpg" },
    { name: "Valheim", price: 9.99, discount: 50, reviews: 93, image: "/valheim-screenshot.png" },
    { name: "Don't Starve Together", price: 7.49, discount: 50, reviews: 92, image: "/dont-starve.jpg" },
    { name: "Darkest Dungeon", price: 6.24, discount: 75, reviews: 91, image: "/darkest-dungeon.jpg" },
    { name: "FTL", price: 2.49, discount: 75, reviews: 95, image: "/ftl.jpg" },
    { name: "Into the Breach", price: 7.49, discount: 50, reviews: 96, image: "/into-the-breach.jpg" },
    { name: "Disco Elysium", price: 11.99, discount: 70, reviews: 97, image: "/disco-elysium.jpg" },
    { name: "Outer Wilds", price: 12.49, discount: 50, reviews: 96, image: "/outer-wilds.jpg" },
    { name: "A Short Hike", price: 3.89, discount: 35, reviews: 98, image: "/a-short-hike.jpg" },
    { name: "Inscryption", price: 9.99, discount: 50, reviews: 95, image: "/inscryption.jpg" },
    { name: "Loop Hero", price: 7.49, discount: 50, reviews: 91, image: "/loop-hero.jpg" },
    { name: "Baba Is You", price: 7.49, discount: 50, reviews: 94, image: "/baba-is-you.jpg" },
    { name: "Noita", price: 9.99, discount: 50, reviews: 93, image: "/noita.jpg" },
    { name: "Spelunky 2", price: 9.99, discount: 50, reviews: 92, image: "/placeholder.svg?height=200&width=300" },
    {
      name: "Oxygen Not Included",
      price: 12.49,
      discount: 50,
      reviews: 94,
      image: "/placeholder.svg?height=200&width=300",
    },
    { name: "Rimworld", price: 17.49, discount: 50, reviews: 98, image: "/placeholder.svg?height=200&width=300" },
    { name: "Subnautica", price: 14.99, discount: 50, reviews: 95, image: "/placeholder.svg?height=200&width=300" },
    { name: "The Witness", price: 9.99, discount: 75, reviews: 89, image: "/placeholder.svg?height=200&width=300" },
    {
      name: "Divinity Original Sin 2",
      price: 17.99,
      discount: 60,
      reviews: 96,
      image: "/placeholder.svg?height=200&width=300",
    },
    { name: "Monster Train", price: 7.49, discount: 70, reviews: 93, image: "/placeholder.svg?height=200&width=300" },
    { name: "Gris", price: 4.24, discount: 75, reviews: 92, image: "/placeholder.svg?height=200&width=300" },
    { name: "Spiritfarer", price: 7.49, discount: 75, reviews: 94, image: "/placeholder.svg?height=200&width=300" },
    { name: "Tunic", price: 14.99, discount: 50, reviews: 93, image: "/placeholder.svg?height=200&width=300" },
    { name: "Unpacking", price: 9.99, discount: 50, reviews: 95, image: "/placeholder.svg?height=200&width=300" },
    {
      name: "Cult of the Lamb",
      price: 12.49,
      discount: 50,
      reviews: 92,
      image: "/placeholder.svg?height=200&width=300",
    },
  ]

  console.log("[v0] Generating fallback combos with", fallbackGames.length, "games")

  const eligibleGames = fallbackGames.filter((game) => game.price <= budget * 0.9)
  console.log("[v0] Eligible fallback games for budget $" + budget + ":", eligibleGames.length)

  const combos: GameCombo[] = []
  const strategies: Array<"rating" | "count" | "balanced"> = ["balanced", "rating", "count"]

  for (let i = 0; i < 3; i++) {
    const combo: GameCombo = { games: [], total: 0, strategy: strategies[i] }

    // Use different starting points for variety
    const startIndex = i * 13
    const rotatedGames = [...eligibleGames.slice(startIndex), ...eligibleGames.slice(0, startIndex)]

    const sorted = [...rotatedGames].sort((a, b) =>
      strategies[i] === "count"
        ? a.price - b.price
        : strategies[i] === "rating"
          ? b.reviews - a.reviews
          : b.reviews / b.price - a.reviews / a.price,
    )

    for (const game of sorted) {
      if (combo.total + game.price <= budget && combo.games.length < 15) {
        combo.games.push(game)
        combo.total += game.price
      }
      if (combo.games.length >= 10 && combo.total >= budget * 0.7) break
    }

    if (combo.games.length < 10) {
      const remaining = sorted.filter((g) => !combo.games.includes(g)).sort((a, b) => a.price - b.price)
      for (const game of remaining) {
        if (combo.total + game.price <= budget) {
          combo.games.push(game)
          combo.total += game.price
        }
        if (combo.games.length >= 10) break
      }
    }

    if (combo.games.length >= 10) {
      combo.total = Math.round(combo.total * 100) / 100
      combos.push(combo)
      console.log(`[v0] Fallback combo ${i + 1}: ${combo.games.length} games, $${combo.total.toFixed(2)}`)
    } else {
      console.log(`[v0] Failed to generate combo ${i + 1}, only got ${combo.games.length} games`)
    }
  }

  return combos
}
