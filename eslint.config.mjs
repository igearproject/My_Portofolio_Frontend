import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'

export default defineConfig([
  ...nextVitals,
  {
    rules: {
      // Pola lama (sebelum React 19 / React Compiler) yang masih aman saat runtime.
      // Ditandai sebagai warning agar tidak memblokir migrasi; refactor menyusul.
      'react-hooks/set-state-in-effect': 'warn',
      'react-hooks/immutability': 'warn',
    },
  },
  globalIgnores(['.next/**', 'out/**', 'build/**', 'node_modules/**']),
])
