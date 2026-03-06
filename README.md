# TinyStationRunner

TinyStationRunner is a lightweight, self-hosted playout and live-switching system for local TV-style streaming.

## Workspace layout
- `apps/server`: Fastify API, auth, health, warning stubs, and future playout control
- `apps/web`: React/Vite admin UI and local viewer page skeleton
- `packages/shared`: shared domain types and validation schemas
- `packages/media-core`: media probing and pipeline helper placeholders
- `docs`: product plan and roadmap

## Planned first milestone
- login-protected admin shell
- local viewer page for offline watch mode
- health endpoint and warning model
- initial Prisma schema

## Current scaffold status
- repository structure and starter code have been created
- dependencies were not installed on this machine
- runtime/build validation was not performed on this machine
- intended next validation target is a later dev machine, VM, or Raspberry Pi environment

## Linux VM testing
- quick start: [docs/deployment/linux-vm-quickstart.md](docs/deployment/linux-vm-quickstart.md)
- testing strategy: [docs/deployment/vm-testing-strategy.md](docs/deployment/vm-testing-strategy.md)
- smoke checklist: [scripts/vm-smoke-checklist.md](scripts/vm-smoke-checklist.md)
- bootstrap script: [scripts/bootstrap-ubuntu-vm.sh](scripts/bootstrap-ubuntu-vm.sh)

## Next steps
1. Install dependencies with `npm install`
2. Generate Prisma client from `apps/server/prisma/schema.prisma`
3. Start the API and web apps
4. Implement real auth, storage, and playout services
