/** @type {import('tailwindcss').Config} */
export default {
    content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
    theme: {
        extend: {
            colors: {
                primary: '#005fcc',
                'primary-dark': '#00479a',
                secondary: '#0f766e',
                'secondary-dark': '#0a524d',
                accent: '#ff7a00',
            },
            fontFamily: {
                sans: ['Inter', 'system-ui', 'sans-serif'],
            },
        },
    },
    plugins: [],
};
