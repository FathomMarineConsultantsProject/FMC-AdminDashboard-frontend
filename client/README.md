# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
src/
├── assets/                 # Static assets (images, fonts, global CSS)
├── components/             # Shared UI components (Buttons, Inputs, Modals, Loaders)
│   ├── common/             # Truly generic components
│   └── layout/             # Layout components (Header, Sidebar, Footer)
├── config/                 # App configuration
│   └── roles.js            # Define ROLES constants (SUPER_ADMIN, ADMIN, SUB_ADMIN)
├── features/               # CORE LOGIC: Each functional requirement gets a folder
│   ├── auth/               # Login, Forgot Password, AuthSlice
│   ├── analytics/          # Analytics charts, data visualization
│   ├── certification/      # Certificate CRUD, verification logic
│   ├── company/            # Company management (Super Admin specific)
│   ├── crew/               # Crew lists, profiles, onboarding
│   └── meetings/           # Scheduler, calendar views
├── hooks/                  # Global custom hooks (useAuth, useDebounce)
├── layouts/                # Wrapper layouts
│   ├── AuthLayout.jsx      # Layout for login/signup pages
│   └── DashboardLayout.jsx # The main shell (Sidebar + Header + Outlet)
├── pages/                  # Route entry points (lazy loaded)
│   ├── DashboardHome.jsx
│   ├── CrewPage.jsx
│   └── ...
├── routes/                 # Routing logic
│   ├── AppRoutes.jsx       # Main router setup
│   ├── ProtectedRoute.jsx  # HOC to check authentication
│   └── RoleRoute.jsx       # HOC to check specific role permissions
├── services/               # API configuration (Axios or RTK Query base setup)
│   └── api.js
├── store/                  # Redux Store Configuration
│   ├── rootReducer.js      # Combine all feature slices here
│   └── store.js            # Main store setup
└── utils/                  # Helper functions (date formatters, validators)