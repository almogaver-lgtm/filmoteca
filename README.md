# Filmoteca

## Catàleg públic

GitHub Pages serveix `docs/index.html` i `docs/catalog.js`. La vista pública consulta la implementació 28 de Google Apps Script amb peticions GET sense credencials. Mostra les fitxes amb títol i fotografies visibles, permet consultar les imatges i aplica la cerca, el filtre de format i l’ordre abans de paginar de 12 en 12. No conté eines d’edició ni dades del registre desades al repositori.

Per mantenir les dues implementacions separades, conserva l’URL privada de gestió i l’URL pública de consulta. La segona s’executa com a desplegador amb accés anònim. La ruta `view=catalog` retorna els camps públics i `view=photo` resol una foto visible per fitxa i posició. L’accés a l’estudi requereix una identitat autoritzada. La lectura depèn de l’activador del compte d’emmagatzematge. Si es canvia l’URL pública, cal actualitzar `endpoint` a `docs/catalog.js`. Executa també `node public.cjs` des de `apps-script` per comprovar les restriccions de consulta.

## Administració 0.9.5

El codi és a [apps-script](apps-script/). L’estudi privat continua a la versió 27 de Google Apps Script, publicada el 20 de desembre de 2026. El carrusel és circular, ordena els títols alfabèticament i tria una portada inicial aleatòria.

## Restauració

1. Treballa en una còpia privada del projecte de Google Apps Script. Conserva les propietats del projecte i l’accés a Drive.
2. A `Code.gs`, substitueix localment `__ADMIN_EMAIL__` i `__STORAGE_EMAIL__` pels dos correus en minúscules i `__FOLDER_ID__` per l’identificador de la carpeta autoritzada. Són els únics valors omesos del codi de producció. No els pugis al repositori.
3. Comprova que les propietats de l’script `FILMOTECA_OWNER` i `FILMOTECA_FOLDER` coincideixin amb el compte d’emmagatzematge i la carpeta autoritzada.
4. Utilitza `Code.gs`, `Index.html` i `appsscript.json` amb el servei avançat Drive v3. Conserva un sol activador de `processaFilmoteca` cada minut amb el compte d’emmagatzematge.
5. Actualitza la implementació existent com a aplicació web executada per l’usuari que hi accedeix. Els canvis a GitHub no es despleguen automàticament a Google.

## Proves locals

Des de la carpeta `apps-script`, executa amb Node.js els fitxers `acces.cjs`, `carpetes.cjs`, `proves.cjs` i `registre.cjs` sobre el codi amb els marcadors. Les proves simulen els serveis de Google.

## Versions anteriors

Els fitxers Python i Docker de l’arrel corresponen a versions anteriors. Les fotografies i el catàleg es desen a Google Drive i queden fora d’aquest repositori.

