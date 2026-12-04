# Project Security Policy

## Environment Protection

- Never read .env.local or other secret files.
- Never print API keys or credentials.
- Never expose secrets in chat responses.
- Never copy secrets into source code.
- Never send credentials to external services.
- Never modify environment files.
- Use process.env.VARIABLE_NAME in server-side code.
- Ask the developer if a configuration value is required.

## Database Protection

- Never use production credentials.
- Use development databases for testing.
- Never expose database passwords.
- Never run destructive database operations without approval.

## Development Rules

- Follow existing project architecture.
- Use TypeScript.
- Do not weaken security restrictions.
- Ask before requesting additional permissions.
