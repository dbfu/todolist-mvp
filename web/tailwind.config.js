/** @type {import('tailwindcss').Config} */
// 设计 Token 来源：designs/todolist-mvp/TodoList MVP UI Spec.html
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // 基础
        app: {
          bg: '#f6f7f9',
          surface: '#ffffff',
          surface2: '#f0f2f5',
        },
        ink: {
          DEFAULT: '#1c1f24',
          muted: '#667085',
          faint: '#98a2b3',
        },
        line: {
          DEFAULT: '#e4e7ec',
          strong: '#d0d5dd',
        },
        // 品牌 / 状态
        brand: {
          DEFAULT: '#2f6fed',
          pressed: '#235bc8',
          soft: '#eaf1ff',
        },
        danger: {
          DEFAULT: '#d92d20',
          soft: '#fff1f0',
        },
        warning: {
          DEFAULT: '#b54708',
          soft: '#fff7e6',
        },
        success: {
          DEFAULT: '#067647',
          soft: '#ecfdf3',
        },
        // 优先级
        priority: {
          high: '#e03131',
          mid: '#b7791f',
          low: '#2b8a3e',
        },
      },
      borderRadius: {
        app: '8px',
        'app-sm': '6px',
      },
      fontFamily: {
        sans: ['-apple-system', 'SF Pro Text', 'PingFang SC', 'Noto Sans SC', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
