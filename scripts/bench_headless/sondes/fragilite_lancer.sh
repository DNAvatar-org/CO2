#!/bin/zsh
# File: CO2/scripts/bench_headless/sondes/fragilite_lancer.sh
# Desc: fragilite_lancer.sh <nom> '<json de __CFG__>' : écrit _sondes/<nom>.js (CFG + sonde) et le lance par run.py → _sondes/<nom>.out
# Copyright 2026 DNAvatar.org - Arnaud Maignan
cd "$(dirname "$0")/.." || exit 1
mkdir -p _sondes
{ echo "window.__CFG__=$2;"; cat sondes/fragilite.js; } > _sondes/$1.js
python3 run.py _sondes/$1.js --stream __R6__ --timeout 3600 > _sondes/$1.out 2>&1
