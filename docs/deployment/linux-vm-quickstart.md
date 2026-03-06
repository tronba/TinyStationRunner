# Linux VM Quickstart

This is the easiest recommended setup for rapid TinyStationRunner testing.

## Recommended approach

Use:
- Ubuntu Server 24.04 LTS VM
- VS Code Remote - SSH
- a Git clone of this repository inside the VM
- VM snapshots before major changes

This gives a fast loop:
1. open the VM from VS Code
2. let GitHub Copilot work directly in the Linux workspace
3. run install/start commands in the VM
4. revert to a VM snapshot if a test setup breaks

## Why this is the easiest path

- closest to the intended Linux deployment target
- no cross-platform path issues from Windows
- easy for FFmpeg and system packages
- easy to reproduce on Raspberry Pi later
- GitHub Copilot can inspect files, edit code, and run commands in the remote workspace once you open the VM folder in VS Code

## VM spec for quick testing

Minimum useful dev VM:
- 2 vCPU
- 4 GB RAM
- 20 GB disk

Better for media testing:
- 4 vCPU
- 8 GB RAM
- 40+ GB disk

## Fastest workflow

### Option A: VirtualBox or VMware on your PC
- create Ubuntu Server 24.04 VM
- enable SSH during install
- snapshot after OS install
- clone repo into `/opt/tinystationrunner` or your home folder
- connect with VS Code Remote - SSH

### Option B: Proxmox VM
- create Ubuntu Server 24.04 VM
- enable QEMU guest agent if available
- snapshot after base setup
- connect with VS Code Remote - SSH

## Base provisioning

Inside the VM, from the repository root, run:

- `bash scripts/bootstrap-ubuntu-vm.sh`

This installs the main system dependencies used by the current scaffold:
- Git
- curl
- build tools
- FFmpeg
- Node.js 22
- npm dependencies

## App bootstrap

After provisioning:

1. copy the server env file
   - `cp apps/server/.env.example apps/server/.env`
2. create the SQLite database, apply migrations, and seed the first admin user
   - `npm run db:migrate:server`
3. start the server
   - `npm run dev:server`
4. start the web app in another terminal
   - `npm run dev:web`
5. sign in with the demo credentials
   - username: `admin`
   - password: `admin`

The current scaffold has been validated far enough to confirm that the VM bootstrap script installs Node.js 22, installs workspace dependencies, and the Prisma migration + seed flow succeeds on Ubuntu.

## Expected local URLs

Once running in the VM:
- API health: `http://VM-IP:4000/api/health`
- web UI: `http://VM-IP:5173`
- watch page: `http://VM-IP:5173/watch`
- admin page: `http://VM-IP:5173/admin`

## Recommended rapid-test pattern

### Snapshot plan
Create VM snapshots at these points:
- fresh Ubuntu install
- after `bootstrap-ubuntu-vm.sh`
- after first successful app startup
- before major media/FFmpeg changes

### Branch plan
Use short-lived branches for experiments:
- `feature/playout-bootstrap`
- `feature/local-hls-test`
- `feature/live-input-test`

### Validation loop
For each setup change:
1. pull latest code
2. run bootstrap only if system deps changed
3. run `npm install` if package manifests changed
4. start server and web
5. test login, admin page, and watch page
6. snapshot or commit if good

## Best way for Copilot to help test rapidly

The best setup is:
- you open the Linux VM folder directly in VS Code over SSH
- the TinyStationRunner workspace is the remote workspace
- then GitHub Copilot can inspect the Linux-side files and run commands in that Linux environment

That gives the fastest edit-test-fix loop.

## Practical note about this Windows machine

The current workspace was prepared on Windows and not runtime-tested here. For actual setup validation, the Linux VM should become the active workspace.

## Next recommended step

Create the Ubuntu VM, connect it with VS Code Remote - SSH, open this repository there, and then continue implementation/testing from that remote workspace.
