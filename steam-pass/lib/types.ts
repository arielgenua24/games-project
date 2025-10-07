export interface Game {
  name: string
  price: number
  normalPrice?: number
  discount: number
  rating?: number
  reviews?: number
  image: string
  metacritic?: number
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
