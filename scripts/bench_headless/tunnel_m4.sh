#!/bin/zsh
# File: CO2/scripts/bench_headless/tunnel_m4.sh
# Desc: tunnel permanent : le port 8001 de la machine distante renvoie au serveur local 8001 (127.0.0.1 et localhost, les deux origines de host.html).
#       Adresse lue dans hote_m4.local.json (NON versionné). À laisser tourner pendant les runs « run.py --hote m4 ». Rien n'est copié là-bas.
# Copyright 2026 DNAvatar.org - Arnaud Maignan
cd "$(dirname "$0")" || exit 1
exec ssh -N -o BatchMode=yes -o ExitOnForwardFailure=yes -o ServerAliveInterval=30 -R 127.0.0.1:8001:127.0.0.1:8001 "$(python3 -I -c 'import json;print(json.load(open("hote_m4.local.json"))["ssh"])')"
