---
title: KaliGhost
date: "2026-10-09"
group: herramientas
tags:
  - CLI Utilities
  - Networking
  - Docker
  - Linux
  - Offensive Security
description: >-
  Portable Docker pentesting environment featuring L2 macvlan networking over
  Wi-Fi (nftables), multi-distro support, and interactive fail-closed USB/Wi-Fi
  hardware passthrough.
githubUrl: https://github.com/danystarrkk/KaliGhost
draft: false
image: /projects/kalighost/media/cover.webp
---

## Objective

Design an offensive security environment on `kali-rolling` that behaves like a standalone lab machine—with real Layer 2 networking over Wi-Fi, isolated VPNs, external hardware support, and an accelerated graphical terminal—without compromising or cluttering the host system.

## Problem

Running pentesting workloads inside Docker on a laptop hits three recurring technical barriers:

1. **Networking over Wi-Fi:** the 802.11 standard blocks traditional `macvlan` traffic, preventing the container from obtaining its own IP address on the local network.
2. **Excessive privileges:** many setups fall back to `--privileged` or `--network host`, breaking container isolation and exposing host routes and DNS.
3. **Cross-environment friction:** dependencies, SELinux policies, and peripheral passthrough (USB Wi-Fi adapters, serial devices, or Bluetooth) usually require manual, hard-to-reproduce host configuration across Linux distributions.

## Resolution

I built **KaliGhost** as a modular platform orchestrated through a single CLI (`kalighost`) with a persistent runtime decoupled from the repository (`~/.local`):

- **Real Layer 2 over Wi-Fi (`macvlan` + `nftables`):** a `MAC-NAT` bridge in `netdev` overcomes the 802.11 limitation to acquire dynamic IPv4 addresses via router DHCP, maintain connectivity during _roaming_ through _NetworkManager_, and isolate VPN tunnels inside the container's _network namespace_.
- **Multi-distro portability and secure defaults:** automatic dependency detection for **Fedora/RHEL**, **Debian/Ubuntu**, and **Arch**, conditional SELinux labeling, and _non-root_ execution under minimal _capabilities_ (`NET_ADMIN`, `NET_RAW`), without `--privileged` or `--network host`.
- **Interactive _fail-closed_ passthrough (`pentest-usb`):** hot-attaches and returns secondary USB Wi-Fi adapters, serial devices (Arduino/ESP32), and Bluetooth hardware while strictly blocking the host's primary interface, default routes, and any storage device.
- **Native desktop experience:** minimalist image with OpenGL/GLX/EGL acceleration to launch **Kitty** directly from the host, integration with `Bash`, `Zsh`, `Fish`, and POSIX shells, and clean default output with a `--verbose` mode.

## Skills applied

- Docker isolation and _hardening_ (_namespaces_, minimal _capabilities_, and _device cgroups_).
- Advanced Linux networking (Layer 2, `macvlan`, `nftables`, DHCP, and network _dispatchers_).
- Multi-distro system administration (`dnf`, `apt-get`, `pacman`), SELinux, and X11/OpenGL graphics acceleration.
- Shell CLI/TUI engineering with dry-run validation (`--dry-run`) and _fail-closed_ design.

## Result

A reproducible, lightweight pentesting environment ready for daily use from any directory through direct commands (`pentest`, `pentest-usb`, `pentest-renew`, `pentest-stop`, `kalighost`), balancing usability, real network connectivity, and a tightly bounded privilege surface.
