export interface Game {
  name: string
  price: number
  discount: number
  reviews: number
  image: string
  appid?: number
}

export interface GameCombo {
  games: Game[]
  total: number
  strategy?: "rating" | "count" | "balanced"
}

export interface SteamGame {
  appid: number
  name: string
  price?: number
  discount_percent?: number
  header_image?: string
  positive?: number
  negative?: number
}
