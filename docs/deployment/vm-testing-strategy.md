# VM Testing Strategy

## Goal

Make Linux VM testing fast enough that implementation and validation can happen in short cycles.

## Recommended stack

- Ubuntu Server 24.04 LTS
- VS Code Remote - SSH
- VM snapshots
- repository cloned inside the VM

## Fast feedback strategy

### 1. Keep one main dev VM
Use one persistent VM for day-to-day testing.

### 2. Snapshot aggressively
Use snapshots before:
- dependency upgrades
- FFmpeg pipeline changes
- auth/session changes
- database schema changes

### 3. Keep setup scripted
Use repository scripts instead of manual setup wherever possible.

### 4. Keep test scope small
For most iterations, only verify:
- API starts
- web starts
- login works
- admin page loads
- watch page loads

### 5. Move to media validation later
Add live input and FFmpeg validation only after the basic control plane is stable.

## Copilot-friendly workflow

To let GitHub Copilot test changes effectively, the VM should be the open VS Code workspace. That way the editor, terminal, and files all reflect the Linux target directly.
