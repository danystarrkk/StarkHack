---
title: RigForce
date: "2026-12-25"
group: automatizaciones
image: /projects/rigforce/media/cover.webp
tags:
  - Bash
  - Automation
  - Linux
  - Arch
  - Kali
  - Virtualization
description: >-
  Modular, idempotent Bash framework for provisioning pentesting and desktop
  environments across Arch Linux, Kali Linux, and KaliGhost containers on
  KVM/QEMU, VMware, VirtualBox, or bare-metal.
githubUrl: https://github.com/danystarrkk/rigforce
draft: false
---

## Objective

Build a modular, idempotent Bash framework that automates provisioning of my pentesting and desktop workspace (`bspwm`, `polybar`, `picom`, `kitty`, `rofi`, `zsh`, and offensive utilities) from a single `main` branch, automatically adapting to **Arch Linux**, **Kali Linux**, and **KaliGhost** containers on **KVM/QEMU**, **VMware**, **VirtualBox**, or physical hosts (`bare-metal`).

## Problem

Maintaining separate branches for every distribution and hypervisor combination caused code duplication, dotfile drift, keybinding conflicts, and unnecessary overwrites whenever installation scripts were re-run on already-configured environments.

## Resolution

I designed **RigForce** with a decoupled modular architecture (`rigforce.sh`, `lib/`, `distros/`, `hypervisors/`, `configs/`, and `tests/verify.sh`) that unifies every profile into a single maintainable codebase:

- **Automatic environment detection (`lib/detect.sh`):** automatically identifies the distribution or container (`arch`, `kali`, `kalighost`) and hypervisor (`kvm`, `vmware`, `virtualbox`, `bare`) via `systemd-detect-virt`, DMI sysfs, and container markers.
- **TUI and non-interactive CLI (`lib/ui.sh`):** ASCII banner pinned via VT100 scroll region, cursor-navigable `ui_select` selector (`↑`/`↓`, `j`/`k`) with clean degradation outside TTYs, and automation flags (`--distro`, `--hypervisor`, `--dry-run`, `-y`, `--allow-root`).
- **Strict idempotency (`lib/common.sh`):** centralized helpers (`ensure_packages`, `ensure_service_enabled`, `ensure_user_in_group`, `ensure_file_synced`, `ensure_dir_synced`, `ensure_line_in_file`, `ensure_default_shell`) that log `[SKIP]` when a resource is already applied and print a final summary (`applied` / `skipped`).
- **Safe `--dry-run` mode:** runs read-only checks to show exactly what would be skipped and what would be applied without modifying the system or prompting for `sudo`.
- **Visual fidelity and distinct profiles:** preserves the exact profiles for `arch` (`pacman`, `[multilib]`, BlackArch, `yay`), `kali` (`apt-get`, `bspwm` desktop, and `batcat`/`bat` detection), and `kalighost` (headless Docker with `zsh`/`p10k`/`fzf`/`nvim`/`kitty`, `Orchis-Dark-Compact` / `Papirus-Dark` themes, and `/dev/dri` GPU stack while skipping WM and wallpapers).
- **Integrated functional fixes:** keybinding collision resolution (`super + shift + p` for `powermenu` and `super + p` for parent node focus), `burpsuite` via `$PATH`, `polybar` with `screenchange-reload = true`, and network/VPN status scripts compatible with OpenVPN, WireGuard, and isolated labs.

## Skills applied

- Modular architecture and strict idempotency in Bash (validated with `bash -n`, `sh -n`, `zsh -n`, and `shellcheck` at **0 errors / 0 warnings**).
- Multi-distro automation (`pacman`, `apt-get`) and headless provisioning inside Docker containers.
- Hypervisor guest additions and graphics integration (`SPICE`/`VirtIO` on KVM, `open-vm-tools` on VMware, and Guest Additions on VirtualBox).
- Advanced *tiling window manager* customization (`bspwm`, `sxhkd`, `polybar`, `picom`, `rofi`, `kitty`, and `zsh`/`p10k`).
- Automated test suite design (`tests/verify.sh`) with package manager mocks and double-pass idempotency verification.

## Result

A consolidated tool on a single `main` branch that spins up or updates consistent pentesting and desktop environments in minutes—safely and verifiably—cutting maintenance overhead across **Arch**, **Kali**, and **KaliGhost** without sacrificing profile-specific customizations.
