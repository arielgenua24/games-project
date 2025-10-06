import { Hero } from "@/components/hero"
import { BudgetSelector } from "@/components/budget-selector"

export default function HomePage() {
  return (
    <main className="min-h-screen">
      <Hero />
      <BudgetSelector />
    </main>
  )
}
