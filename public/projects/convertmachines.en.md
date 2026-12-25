---
title: MorphVM
date: "2026-12-24"
group: herramientas
image: /projects/convertmachines/media/cover.webp
tags:
  - Bash
  - Virtualization
  - QEMU/KVM
  - libguestfs
  - Linux
description: >-
  Bash CLI/TUI utility for bidirectional Linux virtual disk migration across
  VirtualBox, QEMU/KVM, and VMware with safe validation and offline network
  inspection.
githubUrl: https://github.com/danystarrkk/MorphVM
draft: false
---

## Objective

Develop a modular Bash utility with CLI and TUI interfaces that automates bidirectional migration of Linux virtual machines between **VirtualBox**, **QEMU/KVM**, and **VMware**, reducing manual intervention and preventing damage to source disks.

## Problem

Moving virtual machines across different hypervisors frequently triggers disk format incompatibilities, complex or multi-disk `.ova`/`.ovf` packages, differing network managers, and changed interface names that prevent the guest OS from obtaining network connectivity on boot.

## Resolution

I designed **MorphVM** (`v2.0.0`) with a modular architecture (`morphvm.sh` plus modules under `scripts/` for UI, preflight checks, extraction, conversion, and guest inspection), keeping the original source file untouched at all times:

- **TUI navigation and CLI mode:** interactive menu and wizard navigated via cursor keys (`↑/↓`, `j/k`, `Enter`, `Esc`/`q`), optional file picker with `ranger`, and automation flags (`--dry-run`, `--no-net`, `-y`, `--skip-preflight`).
- **Safe `.ova`/`.ovf` extraction:** upfront validation with `tar` (rejecting absolute paths, _path traversal_ `..`, symlinks/hardlinks, and non-regular entries) and deterministic multi-disk resolution from the `.ovf` descriptor.
- **Multi-distro preflight:** automatic detection from `/etc/os-release` (Fedora/RHEL `dnf`, Debian/Ubuntu/Kali `apt-get`, Arch `pacman`), `[OK]`/`[FALTA]` status report, and supervised interactive installation.
- **Atomic conversion with `qemu-img`:** supports `.ova`, `.ovf`, `.vdi`, `.qcow2`, `.vmdk` (including _split VMDK_ from the main descriptor), and `.raw` to `vdi`, `qcow2` (`preallocation=metadata`), or `vmdk` (`monolithicSparse,compat6`).
- **Offline inspection and idempotent network patching:** `--ro` session with `guestfish` to locate the Linux root filesystem (MBR/GPT, `ext2/3/4`, `xfs`, LVM, dynamic `btrfs` subvolumes, and `crypto_LUKS` detection) and selective `--rw` patching for **NetworkManager**, **Netplan**, **systemd-networkd**, and **ifupdown** (plus backup of `70-persistent-net.rules`).
- **Post-migration guide:** automatic generation of `next-steps.txt` with tailored instructions for the target hypervisor (including SATA controller and UEFI/Secure Boot recommendations).

## Skills applied

- Modular architecture and defensive Bash engineering (`set -euo pipefail`, signal-based cleanup, and strict input validation).
- Terminal TUI design and multi-distro Linux compatibility.
- Atomic virtual disk format conversion and management with `qemu-img`.
- Offline filesystem inspection and idempotent network patching with `libguestfs`/`guestfish`.
- Live bidirectional (_round-trip_) migration testing across VirtualBox, VMware, and QEMU/KVM.

## Result

A live-validated tool with a **6/6** compatibility matrix across VirtualBox, QEMU/KVM, and VMware (including **Parrot Security 7.5** on `btrfs`/UEFI and **Kali Linux** on `ext4`), streamlining the transfer of cybersecurity labs and CTF environments between hypervisors.
