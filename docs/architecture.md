# TinyStationRunner Architecture Notes

## Phase 0 scaffold

This repository starts as a modular monolith with separate workspace packages for:

- API/server
- web UI
- shared schemas and domain models
- media helpers

## Initial slices

### Server
- health endpoint
- auth/login placeholder flow
- warning summary endpoint
- station status endpoint

### Web
- admin dashboard shell
- login page
- local viewer page
- authenticated live preview panel

### Shared
- auth, warning, health, and station status schemas
- reusable TypeScript domain types

### Media core
- output mode definitions
- placeholder media probe types and helpers

## Offline-first assumptions

- local user auth is available without internet access
- local watch page can run entirely on the LAN
- admin UI can preview the same local stream while authenticated
- external relay is optional, not required for operation
