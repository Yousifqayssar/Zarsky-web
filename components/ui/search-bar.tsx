"use client"

import type React from "react"
import { useState, useRef, useMemo } from "react"
import { Search, MapPin } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import { COUNTRIES } from "@/lib/flightData"

const GooeyFilter = () => (
  <svg style={{ position: "absolute", width: 0, height: 0 }} aria-hidden="true">
    <defs>
      <filter id="skyZarGooey">
        <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="blur" />
        <feColorMatrix in="blur" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 19 -8" result="goo" />
        <feComposite in="SourceGraphic" in2="goo" operator="atop" />
      </filter>
    </defs>
  </svg>
)

const ALL_DESTINATIONS = COUNTRIES.flatMap(c =>
  c.airports.map(a => ({
    code: a.code,
    city: a.city,
    airport: a.name,
    country: c.name,
    flag: c.flag,
  }))
)

export function FlightSearchBar() {
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)
  const [isFocused, setIsFocused] = useState(false)
  const [query, setQuery] = useState("")
  const [isAnimating, setIsAnimating] = useState(false)
  const [isClicked, setIsClicked] = useState(false)
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })

  const isUnsupportedBrowser = useMemo(() => {
    if (typeof window === "undefined") return false
    const ua = navigator.userAgent.toLowerCase()
    return (ua.includes("safari") && !ua.includes("chrome")) || ua.includes("crios")
  }, [])

  const suggestions = useMemo(() => {
    if (!query.trim()) return []
    const q = query.toLowerCase()
    return ALL_DESTINATIONS.filter(d =>
      d.city.toLowerCase().includes(q) ||
      d.code.toLowerCase().includes(q) ||
      d.country.toLowerCase().includes(q) ||
      d.airport.toLowerCase().includes(q)
    ).slice(0, 7)
  }, [query])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim()) return
    const match = suggestions[0]
    if (match) navigate(match)
    else {
      setIsAnimating(true)
      setTimeout(() => setIsAnimating(false), 800)
    }
  }

  const navigate = (dest: typeof ALL_DESTINATIONS[0]) => {
    setIsAnimating(true)
    setTimeout(() => {
      router.push(`/flights?to=${dest.code}&toCity=${dest.city}`)
      setIsAnimating(false)
    }, 400)
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isFocused) {
      const rect = e.currentTarget.getBoundingClientRect()
      setMousePosition({ x: e.clientX - rect.left, y: e.clientY - rect.top })
    }
  }

  const handleClick = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect()
    setMousePosition({ x: e.clientX - rect.left, y: e.clientY - rect.top })
    setIsClicked(true)
    setTimeout(() => setIsClicked(false), 700)
  }

  const searchIconVariants = {
    initial: { scale: 1, rotate: 0 },
    animate: {
      rotate: isAnimating ? ([0, -15, 15, -10, 10, 0] as number[]) : (0 as number),
      scale: isAnimating ? ([1, 1.3, 1] as number[]) : (1 as number),
      transition: { duration: 0.6, ease: "easeInOut" as const },
    },
  }

  const suggestionVariants = {
    hidden: (i: number) => ({ opacity: 0, y: -8, scale: 0.95, transition: { duration: 0.12, delay: i * 0.04 } }),
    visible: (i: number) => ({ opacity: 1, y: 0, scale: 1, transition: { type: "spring" as const, stiffness: 300, damping: 18, delay: i * 0.06 } }),
    exit: (i: number) => ({ opacity: 0, y: -4, scale: 0.92, transition: { duration: 0.08, delay: i * 0.02 } }),
  }

  /* Gold particle ring around input when focused */
  const particles = isFocused
    ? Array.from({ length: 14 }, (_, i) => (
        <motion.div
          key={i}
          initial={{ scale: 0 }}
          animate={{
            x: [0, (Math.random() - 0.5) * 36],
            y: [0, (Math.random() - 0.5) * 36],
            scale: [0, Math.random() * 0.7 + 0.3],
            opacity: [0, 0.7, 0],
          }}
          transition={{ duration: Math.random() * 1.5 + 1.5, ease: "easeInOut", repeat: Infinity, repeatType: "reverse" }}
          className="absolute w-2 h-2 rounded-full"
          style={{ left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%`, background: `rgba(201,168,${Math.floor(Math.random() * 80 + 50)},0.8)`, filter: "blur(1.5px)" }}
        />
      ))
    : null

  const clickParticles = isClicked
    ? Array.from({ length: 12 }, (_, i) => (
        <motion.div
          key={`cp-${i}`}
          initial={{ x: mousePosition.x, y: mousePosition.y, scale: 0, opacity: 1 }}
          animate={{
            x: mousePosition.x + (Math.random() - 0.5) * 140,
            y: mousePosition.y + (Math.random() - 0.5) * 140,
            scale: Math.random() * 0.7 + 0.2,
            opacity: [1, 0],
          }}
          transition={{ duration: Math.random() * 0.7 + 0.4, ease: "easeOut" }}
          className="absolute w-2.5 h-2.5 rounded-full pointer-events-none"
          style={{ background: `rgba(201,168,${Math.floor(Math.random() * 80 + 60)},0.9)`, boxShadow: "0 0 6px rgba(201,168,76,0.8)" }}
        />
      ))
    : null

  return (
    <div className="relative w-full">
      <GooeyFilter />

      <motion.form
        onSubmit={handleSubmit}
        className="relative flex items-center w-full"
        animate={{ scale: isFocused ? 1.02 : 1 }}
        transition={{ type: "spring", stiffness: 400, damping: 28 }}
        onMouseMove={handleMouseMove}
      >
        <motion.div
          onClick={handleClick}
          className={cn(
            "flex items-center w-full rounded-full relative overflow-hidden",
            isFocused ? "border-transparent" : ""
          )}
          style={{
            background: isFocused ? "rgba(18,28,48,0.98)" : "rgba(14,20,33,0.92)",
            border: `1.5px solid ${isFocused ? "rgba(201,168,76,0.6)" : "rgba(42,58,85,0.9)"}`,
            backdropFilter: "blur(20px)",
          }}
          animate={{
            boxShadow: isClicked
              ? "0 0 40px rgba(201,168,76,0.4), 0 0 14px rgba(201,168,76,0.25) inset"
              : isFocused
              ? "0 8px 40px rgba(0,0,0,0.5), 0 0 0 1px rgba(201,168,76,0.15)"
              : "0 4px 24px rgba(0,0,0,0.3)",
          }}
          transition={{ duration: 0.2 }}
        >
          {/* Animated gold gradient background when focused */}
          {isFocused && (
            <motion.div
              className="absolute inset-0 -z-10 rounded-full"
              initial={{ opacity: 0 }}
              animate={{
                opacity: 0.07,
                background: [
                  "linear-gradient(90deg, #C9A84C 0%, #F5D98A 50%, #C9A84C 100%)",
                  "linear-gradient(90deg, #F5D98A 0%, #C9A84C 50%, #F5D98A 100%)",
                  "linear-gradient(90deg, #C9A84C 0%, #F5D98A 50%, #C9A84C 100%)",
                ],
              }}
              transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
            />
          )}

          {/* Particle ring */}
          <div
            className="absolute inset-0 overflow-hidden rounded-full pointer-events-none"
            style={{ filter: isUnsupportedBrowser ? "none" : "url(#skyZarGooey)", zIndex: 0 }}
          >
            {particles}
          </div>

          {/* Click ripple */}
          {isClicked && (
            <motion.div
              className="absolute inset-0 rounded-full pointer-events-none"
              style={{ background: "rgba(201,168,76,0.08)", zIndex: 0 }}
              initial={{ scale: 0.8, opacity: 0.6 }}
              animate={{ scale: 1.6, opacity: 0 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
            />
          )}
          {clickParticles}

          {/* Search icon */}
          <motion.div className="pl-5 py-3.5 flex-shrink-0 relative z-10" variants={searchIconVariants} initial="initial" animate="animate">
            <Search
              size={20}
              strokeWidth={isFocused ? 2.5 : 2}
              style={{ color: isAnimating ? "#F5D98A" : isFocused ? "#C9A84C" : "#6A7D99", transition: "color 0.3s" }}
            />
          </motion.div>

          {/* Input */}
          <input
            ref={inputRef}
            type="text"
            placeholder="Search destinations, airports or cities..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setTimeout(() => setIsFocused(false), 180)}
            className="w-full py-3.5 px-3 bg-transparent outline-none text-base relative z-10 font-medium"
            style={{
              color: isFocused ? "#F0F2F8" : "#8A9BB8",
              letterSpacing: isFocused ? "0.01em" : "normal",
            }}
          />

          {/* Animated search button */}
          <AnimatePresence>
            {query.trim() && (
              <motion.button
                type="submit"
                initial={{ opacity: 0, scale: 0.8, x: -16 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.8, x: -16 }}
                whileHover={{ scale: 1.06, boxShadow: "0 8px 24px rgba(201,168,76,0.45)" }}
                whileTap={{ scale: 0.94 }}
                className="px-5 py-2 mr-2 text-sm font-bold rounded-full flex-shrink-0 relative z-10"
                style={{ background: "linear-gradient(135deg, #D4A84C, #C9A84C)", color: "#0A0E1A", boxShadow: "0 4px 16px rgba(201,168,76,0.3)" }}
              >
                Explore
              </motion.button>
            )}
          </AnimatePresence>

          {/* Shimmer sweep on focus */}
          {isFocused && (
            <motion.div
              className="absolute inset-0 rounded-full pointer-events-none"
              initial={{ opacity: 0 }}
              animate={{
                opacity: [0, 0.12, 0.05, 0],
                background: "radial-gradient(circle at 50% 0%, rgba(201,168,76,0.6) 0%, transparent 70%)",
              }}
              transition={{ duration: 2.5, repeat: Infinity, repeatType: "loop" }}
            />
          )}
        </motion.div>
      </motion.form>

      {/* Suggestions dropdown */}
      <AnimatePresence>
        {isFocused && suggestions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 8, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, y: 8, height: 0 }}
            transition={{ duration: 0.18 }}
            className="absolute top-full mt-3 z-50 overflow-hidden rounded-2xl w-full"
            style={{
              background: "rgba(11,16,28,0.97)",
              border: "1px solid rgba(42,58,85,0.9)",
              backdropFilter: "blur(24px)",
              boxShadow: "0 24px 60px rgba(0,0,0,0.6)",
            }}
          >
            <div className="p-2">
              {suggestions.map((dest, i) => (
                <motion.button
                  key={dest.code}
                  type="button"
                  custom={i}
                  variants={suggestionVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  onClick={() => { setQuery(dest.city); navigate(dest) }}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left group"
                  style={{ background: "transparent" }}
                  whileHover={{ background: "rgba(201,168,76,0.07)" }}
                >
                  <motion.div
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-lg flex-shrink-0"
                    style={{ background: "rgba(201,168,76,0.08)", border: "1px solid rgba(201,168,76,0.15)" }}
                    initial={{ scale: 0.8 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    {dest.flag}
                  </motion.div>
                  <motion.div
                    className="min-w-0 flex-1"
                    initial={{ x: -6, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: i * 0.07 }}
                  >
                    <p className="text-sm font-bold leading-tight" style={{ color: "#F0F2F8" }}>
                      {dest.city}
                      <span className="ml-1.5 font-normal text-xs" style={{ color: "#6A7D99" }}>
                        {dest.code}
                      </span>
                    </p>
                    <p className="text-xs truncate mt-0.5" style={{ color: "#6A7D99" }}>
                      {dest.airport} · {dest.country}
                    </p>
                  </motion.div>
                  <MapPin size={14} className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: "#C9A84C" }} />
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
