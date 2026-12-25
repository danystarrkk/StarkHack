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
  Utilidad CLI/TUI en Bash para migración bidireccional de discos virtuales
  Linux entre VirtualBox, QEMU/KVM y VMware con validación segura e inspección
  offline de red.
description_en: >-
  Bash CLI/TUI utility for bidirectional Linux virtual disk migration across
  VirtualBox, QEMU/KVM, and VMware with safe validation and offline network
  inspection.
githubUrl: https://github.com/danystarrkk/MorphVM
draft: false
---

## Objetivo

Desarrollar una utilidad modular en Bash con interfaz CLI y TUI que automatice la migración bidireccional de máquinas virtuales Linux entre **VirtualBox**, **QEMU/KVM** y **VMware**, reduciendo la intervención manual y evitando daños sobre los discos originales.

## Problema

Al mover máquinas virtuales entre distintos hipervisores suelen aparecer incompatibilidades de formato de disco, paquetes `.ova`/`.ovf` complejos o con múltiples discos, diferencias de gestores de red y cambios en los nombres de las interfaces que impiden que el sistema invitado obtenga conectividad al arrancar.

## Resolución

Diseñé **MorphVM** (`v2.0.0`) con una arquitectura modular (`morphvm.sh` y módulos en `scripts/` para interfaz, preflight, extracción, conversión e inspección del sistema invitado), manteniendo intacto el archivo de origen en todo momento:

- **Navegación TUI y modo CLI:** menú y asistente interactivo con cursores (`↑/↓`, `j/k`, `Enter`, `Esc`/`q`), selector de archivos opcional con `ranger` y flags para automatización (`--dry-run`, `--no-net`, `-y`, `--skip-preflight`).
- **Extracción segura de `.ova`/`.ovf`:** validación previa con `tar` (rechaza rutas absolutas, _path traversal_ `..`, enlaces simbólicos/duros y entradas no regulares) y resolución determinista multi-disco desde el descriptor `.ovf`.
- **Preflight multi-distro:** detección automática desde `/etc/os-release` (Fedora/RHEL `dnf`, Debian/Ubuntu/Kali `apt-get`, Arch `pacman`), reporte `[OK]`/`[FALTA]` e instalación interactiva supervisada.
- **Conversión atómica con `qemu-img`:** soporte para `.ova`, `.ovf`, `.vdi`, `.qcow2`, `.vmdk` (incluyendo _split VMDK_ desde el descriptor principal) y `.raw` hacia `vdi`, `qcow2` (`preallocation=metadata`) o `vmdk` (`monolithicSparse,compat6`).
- **Inspección offline y parcheo idempotente de red:** sesión `--ro` con `guestfish` para localizar la raíz Linux (MBR/GPT, `ext2/3/4`, `xfs`, LVM, subvolúmenes `btrfs` dinámicos y detección de `crypto_LUKS`) y parcheo `--rw` selectivo para **NetworkManager**, **Netplan**, **systemd-networkd** e **ifupdown** (además de respaldo de `70-persistent-net.rules`).
- **Guía post-migración:** generación automática de `next-steps.txt` con pasos e instrucciones adaptadas al hipervisor de destino (incluyendo recomendaciones de controlador SATA y UEFI/Secure Boot).

## Conocimientos aplicados

- Arquitectura modular y desarrollo defensivo en Bash (`set -euo pipefail`, limpieza por señales y validación de entradas).
- Diseño de interfaces TUI en terminal y compatibilidad multi-distro en Linux.
- Conversión atómica y gestión de formatos de disco virtual con `qemu-img`.
- Inspección offline de sistemas de archivos y parches idempotentes de red con `libguestfs`/`guestfish`.
- Pruebas reales de migración bidireccional (_round-trip_) entre VirtualBox, VMware y QEMU/KVM.

## Resultado

Una herramienta validada en vivo con una matriz de compatibilidad **6/6** entre VirtualBox, QEMU/KVM y VMware (incluyendo **Parrot Security 7.5** con `btrfs`/UEFI y **Kali Linux** con `ext4`), que simplifica el traslado de laboratorios de ciberseguridad y entornos CTF entre hipervisores.
