/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './public/**/*.html',
    './views/**/*.html',         // nếu bạn dùng folder views
    './src/**/*.{js,ts,jsx,tsx}', // nếu sau này có dùng js
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
