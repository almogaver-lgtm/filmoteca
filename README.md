# Filmoteca

## Catàleg públic

GitHub Pages serveix els tres fitxers de `docs/`. El catàleg públic consulta la versió 36 de Google Apps Script sense credencials. Mostra una selecció inicial de 60 pel·lícules a la prestatgeria i 30 fitxes a la graella. La selecció es conserva durant la sessió de la pestanya.

El navegador reutilitza el catàleg públic durant cinc minuts mentre el torna a consultar. Les miniatures es poden reutilitzar durant set dies i es descarten quan canvia la versió de la fitxa o la llista visible. La navegació demana `view=photo&size=480` amb un màxim de tres lectures simultànies. Si Drive no té miniatura, el servidor torna la foto i el navegador la redueix. La galeria demana els originals. No es desen fotos ni dades del registre al repositori.

Per mantenir les dues implementacions separades, conserva l’URL privada de gestió i l’URL pública de consulta. La segona s’executa com a desplegador amb accés anònim. La ruta `view=catalog` retorna els camps públics i `view=photo` resol una foto visible per fitxa i posició. L’accés a l’estudi requereix una identitat autoritzada. La lectura depèn de l’activador del compte d’emmagatzematge. Si es canvia l’URL pública, cal actualitzar `endpoint` a `docs/catalog.js`. Executa també `node public.cjs` des de `apps-script` per comprovar les restriccions de consulta.

## Administració 0.9.5

El codi és a [apps-script](apps-script/). Aquesta còpia de l’estudi és anterior al projecte privat de Google. No la facis servir per substituir el projecte actiu. El carrusel és circular, ordena els títols alfabèticament i tria una portada inicial aleatòria.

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

