"use client"

import { useEffect, useRef } from "react"

export function PongBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const paddleRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const paddleElement = paddleRef.current
    if (!canvas || !paddleElement) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Set canvas size
    const resizeCanvas = () => {
      canvas.width = canvas.offsetWidth
      canvas.height = canvas.offsetHeight
    }
    resizeCanvas()
    window.addEventListener("resize", resizeCanvas)

    const paddle = {
      x: canvas.width / 2,
      y: 80, // Fixed Y position near top where badge is
      width: 140,
      height: 50,
      speed: 4,
      targetX: canvas.width / 2,
    }

    // Ball properties
    const ball = {
      x: canvas.width / 2,
      y: canvas.height / 2,
      radius: 8,
      dx: 3,
      dy: 3,
      speed: 3,
    }

    const updatePaddleAI = () => {
      // Calculate target position (follow ball's X position)
      paddle.targetX = ball.x

      // Smooth movement towards target
      const diff = paddle.targetX - paddle.x
      if (Math.abs(diff) > 2) {
        paddle.x += Math.sign(diff) * paddle.speed
      }

      // Keep paddle within bounds
      paddle.x = Math.max(paddle.width / 2, Math.min(canvas.width - paddle.width / 2, paddle.x))

      // Update actual DOM element position
      paddleElement.style.transform = `translateX(${paddle.x - paddle.width / 2}px)`
    }

    const checkPaddleCollision = () => {
      const ballLeft = ball.x - ball.radius
      const ballRight = ball.x + ball.radius
      const ballTop = ball.y - ball.radius
      const ballBottom = ball.y + ball.radius

      const paddleLeft = paddle.x - paddle.width / 2
      const paddleRight = paddle.x + paddle.width / 2
      const paddleTop = paddle.y - paddle.height / 2
      const paddleBottom = paddle.y + paddle.height / 2

      // Check if ball intersects with paddle
      if (ballRight >= paddleLeft && ballLeft <= paddleRight && ballBottom >= paddleTop && ballTop <= paddleBottom) {
        // Ball hit the paddle - bounce it
        ball.dy = Math.abs(ball.dy) // Make sure it goes down

        // Add some horizontal velocity based on where it hit the paddle
        const hitPosition = (ball.x - paddle.x) / (paddle.width / 2)
        ball.dx += hitPosition * 0.5

        // Limit ball speed
        const maxSpeed = 5
        ball.dx = Math.max(-maxSpeed, Math.min(maxSpeed, ball.dx))
      }
    }

    // Animation loop
    const animate = () => {
      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Draw ball (retro square style like original Pong)
      ctx.fillStyle = "rgba(255, 107, 53, 0.6)" // Orange with transparency
      ctx.fillRect(ball.x - ball.radius, ball.y - ball.radius, ball.radius * 2, ball.radius * 2)

      // Add glow effect
      ctx.shadowBlur = 20
      ctx.shadowColor = "rgba(255, 107, 53, 0.8)"
      ctx.fillRect(ball.x - ball.radius, ball.y - ball.radius, ball.radius * 2, ball.radius * 2)
      ctx.shadowBlur = 0

      // Update ball position
      ball.x += ball.dx
      ball.y += ball.dy

      // Bounce off top and bottom
      if (ball.y - ball.radius <= 0 || ball.y + ball.radius >= canvas.height) {
        ball.dy *= -1
      }

      // Bounce off left and right
      if (ball.x - ball.radius <= 0 || ball.x + ball.radius >= canvas.width) {
        ball.dx *= -1
      }

      updatePaddleAI()
      checkPaddleCollision()

      requestAnimationFrame(animate)
    }

    animate()

    return () => {
      window.removeEventListener("resize", resizeCanvas)
    }
  }, [])

  return (
    <>
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 1 }} />
      <div ref={paddleRef} className="absolute top-0 left-0 pointer-events-none" style={{ zIndex: 1 }} />
    </>
  )
}
