import { globalIgnores } from 'eslint/config'
import neostandard, { resolveIgnoresFromGitignore } from 'neostandard'
import cdpLoggingValidator from './eslint-rules/cdp-logging-validator.js'

export default [
  globalIgnores(resolveIgnoresFromGitignore()),
  ...neostandard({
    env: ['node', 'vitest'],
    noJsx: true,
    noStyle: true
  }),
  {
    rules: {
      'no-console': 'error'
    }
  },
  {
    plugins: {
      local: {
        rules: {
          'cdp-logging-validator': cdpLoggingValidator
        }
      }
    },
    files: ['src/**/*.js'],
    ignores: ['**/*.test.js'],
    rules: {
      'local/cdp-logging-validator': 'error'
    }
  }
]
