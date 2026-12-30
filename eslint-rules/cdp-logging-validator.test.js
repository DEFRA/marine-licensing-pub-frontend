import { RuleTester } from 'eslint'

import cdpLoggingValidator from './cdp-logging-validator.js'

const invalidKey = (key) => [{ messageId: 'invalidKey', data: { key } }]
const allowed = 'failure, success, unknown'

new RuleTester().run('cdp-logging-validator', cdpLoggingValidator, {
  valid: [
    "logger.info('message only')",
    "logger.info({ event: { action: 'x', outcome: 'success' } }, 'message')",
    "request.logger.error({ err: error }, 'message')",
    'logger.info({ event: eventDetails })',
    'logger.info({ event: buildEvent() })',
    'other.info({ foo: 1 })'
  ],
  invalid: [
    ...['trace', 'debug', 'info', 'warn', 'error', 'fatal'].map((level) => ({
      code: `logger.${level}({ foo: 1 })`,
      errors: invalidKey('foo')
    })),
    { code: 'server.logger.info({ foo: 1 })', errors: invalidKey('foo') },
    {
      code: "request.logger.info({ event: { category: 'x' } })",
      errors: invalidKey('event.category')
    },
    ...["'startup'", '`startup`'].map((value) => ({
      code: `logger.info({ event: ${value} })`,
      errors: [{ messageId: 'invalidGroup', data: { key: 'event' } }]
    })),
    {
      code: "logger.info({ event: { outcome: 'ok' } })",
      errors: [
        { messageId: 'invalidValue', data: { key: 'event.outcome', allowed } }
      ]
    }
  ]
})
