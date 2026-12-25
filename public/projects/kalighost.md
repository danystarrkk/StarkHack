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
  Entorno portable de pentesting en Docker con red L2 macvlan sobre Wi-Fi
  (nftables), soporte multi-distro y passthrough interactivo fail-closed de
  hardware USB/Wi-Fi.
description_en: >-
  Portable Docker pentesting environment featuring L2 macvlan networking over
  Wi-Fi (nftables), multi-distro support, and interactive fail-closed USB/Wi-Fi
  hardware passthrough.
githubUrl: https://github.com/danystarrkk/KaliGhost
draft: false
image: /projects/kalighost/media/cover.webp
---

## Objetivo

Diseñar un entorno de seguridad ofensiva sobre `kali-rolling` que se comporte como una máquina de laboratorio independiente —con red real de Capa 2 sobre Wi-Fi, VPN aislada, soporte para hardware externo y terminal gráfica acelerada— sin comprometer ni ensuciar el sistema anfitrión.

## Problema

Ejecutar pentesting desde Docker en una laptop presenta tres barreras técnicas habituales:

1. **Red sobre Wi-Fi:** el estándar 802.11 bloquea el tráfico `macvlan` tradicional, impidiendo que el contenedor obtenga IP propia en la red local.
2. **Privilegios excesivos:** muchas soluciones recurren a `--privileged` o `--network host`, rompiendo el aislamiento real del contenedor y exponiendo las rutas y el DNS del equipo.
3. **Fricción entre entornos:** las dependencias, políticas de SELinux y el passthrough de periféricos (antenas Wi-Fi USB, adaptadores seriales o Bluetooth) suelen requerir configuraciones manuales difíciles de reproducir entre distintas distribuciones Linux.

## Resolución

Desarrollé **KaliGhost** como una plataforma modular orquestada desde una CLI única (`kalighost`) con runtime persistente desacoplado del repositorio (`~/.local`):

- **Capa 2 real sobre Wi-Fi (`macvlan` + `nftables`):** un puente `MAC-NAT` en `netdev` supera la limitación de 802.11 para obtener IPv4 dinámica por DHCP del router, mantener conectividad en _roaming_ mediante _NetworkManager_ y aislar túneles VPN dentro del _network namespace_ del contenedor.
- **Portabilidad multi-distro y seguridad por defecto:** detección automática de dependencias para **Fedora/RHEL**, **Debian/Ubuntu** y **Arch**, con aplicación condicional de SELinux y ejecución como usuario _no-root_ bajo _capabilities_ mínimas (`NET_ADMIN`, `NET_RAW`), sin `--privileged` ni `--network host`.
- **Passthrough interactivo _fail-closed_ (`pentest-usb`):** permite conectar y devolver adaptadores Wi-Fi USB secundarios, seriales (Arduino/ESP32) y dispositivos Bluetooth en caliente, bloqueando de forma estricta la interfaz principal del host, las rutas por defecto y cualquier unidad de almacenamiento.
- **Experiencia de escritorio nativa:** imagen minimalista con aceleración OpenGL/GLX/EGL para lanzar **Kitty** directamente desde el host, integración con `Bash`, `Zsh`, `Fish` y shells POSIX, y salida limpia por defecto con modo `--verbose`.

## Conocimientos aplicados

- Aislamiento y _hardening_ en Docker (_namespaces_, _capabilities_ mínimas y _device cgroups_).
- Networking avanzado en Linux (Capa 2, `macvlan`, `nftables`, DHCP y _dispatchers_ de red).
- Administración multi-distro (`dnf`, `apt-get`, `pacman`), SELinux y aceleración gráfica X11/OpenGL.
- Automatización e ingeniería CLI/TUI en Shell con validación en seco (`--dry-run`) y diseño _fail-closed_.

## Resultado

Un entorno de pentesting reproducible, ligero y listo para uso diario desde cualquier directorio mediante comandos directos (`pentest`, `pentest-usb`, `pentest-renew`, `pentest-stop`, `kalighost`), que equilibra usabilidad, conectividad real y una superficie de privilegios acotada.
