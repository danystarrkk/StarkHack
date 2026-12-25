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
  Framework modular e idempotente en Bash para provisionar entornos de
  pentesting y escritorio en Arch Linux, Kali Linux y contenedores KaliGhost
  sobre KVM/QEMU, VMware, VirtualBox o bare-metal.
description_en: >-
  Modular, idempotent Bash framework for provisioning pentesting and desktop
  environments across Arch Linux, Kali Linux, and KaliGhost containers on
  KVM/QEMU, VMware, VirtualBox, or bare-metal.
githubUrl: https://github.com/danystarrkk/rigforce
draft: false
---

## Objetivo

Desarrollar un framework modular e idempotente en Bash que automatice el aprovisionamiento de mi entorno de trabajo y pentesting (`bspwm`, `polybar`, `picom`, `kitty`, `rofi`, `zsh` y utilidades ofensivas) desde una única rama `main`, adaptándose automáticamente a **Arch Linux**, **Kali Linux** y contenedores **KaliGhost** en **KVM/QEMU**, **VMware**, **VirtualBox** o host físico (`bare-metal`).

## Problema

Mantener configuraciones separadas por rama para cada combinación de distribución e hipervisor generaba duplicación de código, divergencia en dotfiles, conflictos de atajos de teclado y sobreescrituras innecesarias al re-ejecutar scripts de instalación sobre entornos ya configurados.

## Resolución

Diseñé **RigForce** con una arquitectura modular desacoplada (`rigforce.sh`, `lib/`, `distros/`, `hypervisors/`, `configs/` y `tests/verify.sh`) que unifica todos los perfiles en una sola base mantenible:

- **Autodetección de entorno (`lib/detect.sh`):** identifica automáticamente la distribución o contenedor (`arch`, `kali`, `kalighost`) y el hipervisor (`kvm`, `vmware`, `virtualbox`, `bare`) mediante `systemd-detect-virt`, DMI sysfs y marcadores de contenedor.
- **Interfaz TUI y CLI no interactiva (`lib/ui.sh`):** banner ASCII fijado mediante región de scroll VT100, selector `ui_select` navegable con cursores (`↑`/`↓`, `j`/`k`) con degradación limpia fuera de TTY y flags para automatización (`--distro`, `--hypervisor`, `--dry-run`, `-y`, `--allow-root`).
- **Idempotencia estricta (`lib/common.sh`):** helpers centralizados (`ensure_packages`, `ensure_service_enabled`, `ensure_user_in_group`, `ensure_file_synced`, `ensure_dir_synced`, `ensure_line_in_file`, `ensure_default_shell`) que registran `[SKIP]` si el recurso ya está aplicado y entregan un resumen final (`applied` / `skipped`).
- **Modo `--dry-run` seguro:** ejecuta verificaciones de solo lectura para mostrar exactamente qué se omitiría y qué se aplicaría sin modificar el sistema ni pedir `sudo`.
- **Preservación visual y perfiles diferenciados:** mantiene los perfiles exactos de `arch` (`pacman`, `[multilib]`, BlackArch, `yay`), `kali` (`apt-get`, escritorio `bspwm` y detección `batcat`/`bat`) y `kalighost` (Docker headless con `zsh`/`p10k`/`fzf`/`nvim`/`kitty`, temas `Orchis-Dark-Compact` / `Papirus-Dark` y stack GPU `/dev/dri`, omitiendo WM y wallpapers).
- **Correcciones funcionales integradas:** resolución de colisión de atajos (`super + shift + p` para `powermenu` y `super + p` para enfoque de nodo padre), `burpsuite` vía `$PATH`, `polybar` con `screenchange-reload = true` y scripts de estado de red/VPN compatibles con OpenVPN, WireGuard y laboratorios aislados.

## Conocimientos aplicados

- Arquitectura modular e idempotencia estricta en Bash (con validación `bash -n`, `sh -n`, `zsh -n` y `shellcheck` en **0 errores / 0 warnings**).
- Automatización multi-distro (`pacman`, `apt-get`) y aprovisionamiento headless en contenedores Docker.
- Integración de guest additions y ajustes gráficos por hipervisor (`SPICE`/`VirtIO` en KVM, `open-vm-tools` en VMware y Guest Additions en VirtualBox).
- Personalización avanzada de entornos *tiling window manager* (`bspwm`, `sxhkd`, `polybar`, `picom`, `rofi`, `kitty` y `zsh`/`p10k`).
- Diseño de pruebas automatizadas (`tests/verify.sh`) con mocks de gestores de paquetes y verificación de doble pasada idempotente.

## Resultado

Una herramienta consolidada en una única rama `main` que permite levantar o actualizar entornos de pentesting y escritorio consistentes en minutos, de forma segura y verificable, reduciendo el mantenimiento entre **Arch**, **Kali** y **KaliGhost** sin sacrificar las personalizaciones de cada perfil.
