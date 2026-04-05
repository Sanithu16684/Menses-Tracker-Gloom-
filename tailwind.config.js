/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        neonRose: '#FF2052',       // Vibrant energetic red-pink
        blushGlow: '#FF8FAB',      // Soft neon glow accent
        darkOnyx: '#0D0C15',       // Super modern dark aesthetic
        glassPurple: 'rgba(139, 92, 246, 0.1)', // Subtle glassmorphic purple overlay
        glassLight: 'rgba(255, 255, 255, 0.05)', 
        textMuted: '#A1A1AA'
      }
    },
  },
  plugins: [],
}
