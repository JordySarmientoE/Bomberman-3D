---
inclusion: fileMatch
fileMatchPattern: ['**/*.ts', 'cdk/**/*', 'src/**/*', 'test/**/*', 'jest.config.*', 'tsconfig.*', 'package.json']
---

# Backend Development Guidelines

## Stack

- Runtime: Node.js 24
- Language: TypeScript (strict mode)
- Framework: NestJS
- Infrastructure: AWS CDK (TypeScript)
- Deployment: Serverless (Lambda, API Gateway, DynamoDB, SQS)

## Architecture

Follow hexagonal architecture (ports and adapters):

- `src/domain/` — pure business logic, no framework or infrastructure dependencies
- `src/application/` — use cases / application services, orchestrates domain
- `src/infrastructure/` — adapters: NestJS modules, Lambda handlers, AWS SDK clients, DB repositories
- `src/ports/` — interfaces (input/output ports) that decouple layers

Dependencies always point inward: `infrastructure → application → domain`. Domain layer must never import from application or infrastructure.

## NestJS Conventions

- Use NestJS modules to organize features by bounded context
- Use `@Injectable()` services for application and infrastructure layer logic
- Use NestJS `ValidationPipe` with `class-validator` for input validation at the controller/handler level
- Use `@nestjs/config` for environment-based configuration
- Prefer NestJS exception filters for consistent error responses
- Use interceptors for cross-cutting concerns (logging, response transformation)

## Code Style

- TypeScript strict mode (`"strict": true` in tsconfig)
- Prefer `interface` over `type` for object shapes
- Use `readonly` for immutable properties
- No `any` — use `unknown` and narrow types explicitly
- Use constructor-based dependency injection (NestJS DI container)
- Keep functions small and single-purpose
- Use `Result<T, E>` or custom error types instead of throwing in domain logic

## Testing

- Framework: Jest + Cucumber (BDD)
- Minimum coverage: 80% (lines, branches, functions)
- Unit tests live alongside source files or in `test/unit/`
- Integration/acceptance tests in `test/integration/` using Cucumber feature files
- Use NestJS `Test.createTestingModule()` for module-level unit tests
- Mock AWS services with `aws-sdk-mock` or `jest.mock`
- Domain logic must be testable without any AWS or NestJS dependencies

## CDK Conventions

- One stack per bounded context or service
- Use CDK constructs to encapsulate reusable infrastructure patterns
- Environment-specific config via CDK context or SSM Parameter Store
- Never hardcode ARNs, account IDs, or region strings

## Best Practices

- Validate all input at the infrastructure/controller layer before passing to use cases
- Use environment variables for configuration; never commit secrets
- Log structured JSON using `@aws-lambda-powertools/logger` or NestJS built-in logger
- Handle errors explicitly — no silent catches
- Keep Lambda packages lean; use Lambda layers for shared dependencies
