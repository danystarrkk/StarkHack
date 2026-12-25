---
title: Hacking-Tools
date: "2026-10-09"
group: scripts
tags:
  - CLI Utilities
  - Web
  - Scanning
description: >-
  Custom script collection built to automate analysis tasks and CTF challenge
  workflows.
githubUrl: https://github.com/danystarrkk/Hacking-Tools
draft: false
image: /projects/hacking-tools/media/cover.webp
---

## Objective

Develop and maintain a collection of custom tools to streamline recurring tasks during CTF challenges, technical research, and writeup preparation, tailoring each solution to concrete offensive workflows.

## Problem

While solving cybersecurity challenges, specific tasks often demand repeated attempts, iterative checks, or manual execution of similar steps. Repeating those operations by hand slows down analysis and makes it harder to reuse proven workflows across new targets.

## Resolution

I built a collection of specialized scripts that automate targeted tasks around web application analysis, identifier fuzzing, and runtime behavior testing during challenges.

The collection includes **Griffin**, focused on web credential testing; **Ximai**, built to automate time-based SQL injection testing; **Flossy**, dedicated to identifier fuzzing; and **Wave**, tailored for remote command execution scenarios.

Each tool lives in its own self-contained directory with its source code and documentation, making maintenance, review, and reuse straightforward.

## Skills applied

- Custom security tooling development through scripting.
- Automation of repetitive cybersecurity analysis tasks.
- Web application analysis and HTTP interaction mechanics.
- Fuzzing and application behavior evaluation.
- Organizing, documenting, and maintaining reusable tooling.

## Result

A centralized repository of custom tools that enables reusing scripts built during CTF challenges and writeups, cuts down manual work, and adapts analysis techniques quickly across lab scenarios.
