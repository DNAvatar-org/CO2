# File: CO2/scripts/version_fichiers.py
# Desc: Change la version des fichiers (?v=) de index.html et histoire.html : window.VERSION_FICHIERS (cacheBust du chargeur,
#       loader_panels.js) et les balises <script>/<link> de ces pages. Le serveur sert scripts et feuilles avec 4 h de cache, les
#       pages HTML sans : une nouvelle version les fait relire tous. À lancer avant chaque publication qui touche un script.
#       Usage : python3 -I CO2/scripts/version_fichiers.py   (version = date et heure)
# Version 1.0.0
# Date: 2026-12-22
# Copyright 2026 DNAvatar.org - Arnaud Maignan
import datetime
import os
import re

CO2 = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
version = datetime.datetime.now().strftime('%Y-%m-%d-%H%M')
for page in ('index.html', 'histoire.html'):
    chemin = os.path.join(CO2, page)
    texte = open(chemin, encoding='utf-8').read()
    texte = re.sub(r"\?v=[0-9a-z-]+\"", '?v=' + version + '"', texte)
    texte = re.sub(r"window\.VERSION_FICHIERS = '[^']*';", "window.VERSION_FICHIERS = '" + version + "';", texte)
    open(chemin, 'w', encoding='utf-8').write(texte)
print('✅ version des fichiers', version)
