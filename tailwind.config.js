export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
        "./components/**/*.{js,ts,jsx,tsx}",
        "./*.{js,ts,jsx,tsx}"
    ],
    darkMode: "class",
    theme: {
        extend: {
            colors: {
                "primary": "#000000",
                "accent": "#000000",
                "background-light": "#ffffff",
                "surface-light": "#f6f8f8",
            },
            fontFamily: {
                "serif": ["Playfair Display", "serif"],
                "sans": ["Plus Jakarta Sans", "sans-serif"],
                "display": ["Space Grotesk", "sans-serif"],
            },
            borderRadius: {
                "DEFAULT": "0px",
                "sm": "2px",
                "md": "4px",
                "lg": "8px",
                "full": "9999px"
            },
            animation: {
                'spin-slow': 'spin 12s linear infinite',
                'spin-reverse': 'spin 15s linear infinite reverse',
                'fade-in': 'fadeIn 1s ease-out forwards',
                'fade-in-up': 'fadeInUp 0.6s ease-out forwards',
            },
            keyframes: {
                fadeInUp: {
                    '0%': { opacity: '0', transform: 'translateY(20px)' },
                    '100%': { opacity: '1', transform: 'translateY(0)' },
                },
                fadeIn: {
                    '0%': { opacity: '0' },
                    '100%': { opacity: '1' },
                }
            }
        },
    },
    plugins: [
        require('@tailwindcss/forms'),
        require('@tailwindcss/container-queries'),
    ],
}
