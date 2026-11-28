/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      colors: {
        alis: {
          pastel: '#4B6B94',      // Azul acero medio
          pastelLight: '#D5E0EB', // Borde / acento azul acero claro sólido
          dark: '#2C4258',        // Deep Steel Blue (30% estructura formal)
          darkHover: '#1E3042',   // Hover azul acero profundo
          slate: '#4B6B94',       // Azul acero secundario
          surface: '#F0F4F8',     // Ice Steel (60% fondo limpio e-commerce)
          border: '#D5E0EB',      // Borde sólido azulado
          charcoal: '#1A2530',    // Charcoal Slate (texto principal alto contraste)
          muted: '#4A5D70',       // Texto descriptivo neutral
          teal: '#1F7A8C',        // Rich Teal (confianza, stock disponible, filtros activos)
          tealHover: '#165E6C',   // Hover teal profundo
          tealLight: '#E3F2F5',   // Fondo sólido suave teal
          coral: '#FF6B4A',       // Vibrant Coral (10% conversión: botones Pedir, CTA, urgencia)
          coralHover: '#E55536',  // Hover coral sólido
          coralLight: '#FFF0EC',  // Fondo sólido suave coral
          sage: '#1F7A8C',        // Alias teal
          terracotta: '#FF6B4A',  // Alias coral
        }
      },
      fontFamily: {
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
        heading: ['"Plus Jakarta Sans"', 'sans-serif'],
      },
      boxShadow: {
        'subtle': '0 1px 0 0 #E5E7EB',
        'card': '0 2px 0 0 #D4E2EC',
        'modal': '0 0 0 1px #D4E2EC',
      }
    },
  },
  plugins: [],
}
