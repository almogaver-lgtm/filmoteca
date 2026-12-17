# Filmoteca: una connexió, un compte

Adaptació del prototip de Work. El desplegament ha de pertànyer al Gmail **secundari** de Filmoteca, no al personal ni al compte de feina. No cal servidor propi, projecte manual a Cloud Console, identificador OAuth web ni contrasenya a la Filmoteca. Google sí que demana consentiment al propietari.

## Posada en servei per l'assistent
1. Des d'una sessió verificada del propietari secundari, crear un projecte independent a Google Apps Script amb el projecte Cloud predeterminat. No fer servir Ernest Workspace. Afegir Code.gs, Index.html i manifest. Manifest amb Drive v3 (servei avançat, activació automàtica quan s'utilitza projecte Cloud predeterminat).
2. A les propietats de l'script, establir FILMOTECA_OWNER com l'adreça exacta del compte secundari, verificada a Google. No passar aquest valor a cap repositori públic. Apps Script comprova identitat activa i efectiva abans d'accedir als fitxers.
3. Desplegar com a aplicació web, executar com a usuari que hi accedeix i accés «Només jo». No publicar si l'opció «Només jo» no apareix. No incloure contrasenyes, identificadors de carpeta o fitxers privats en codi públic.
4. Prova real amb Chrome mòbil: importar una sola caixa, validar el títol i els dos retalls; comprovar que Filmoteca/Fotos només conté els JPEG acabats i que Filmoteca/Filmoteca.csv conté una línia amb els noms correctes. Repetir sincronització i confirmar que no apareixen ni duplicats ni cap fitxer al Gmail personal. Verificar que un compte diferent no pot obrir l'aplicació.

Les fotos originals i els esborranys són locals al navegador; la vista local no es reconstrueix automàticament des del Drive. El CSV central agrupa registres de diversos navegadors; els noms dels JPEG fan de referència. Els JSON de la subcarpeta Estat del registre permeten refer el CSV. No importar en massa fins a la prova real.

La prova local test.cjs simula Drive. No confirma el transport real, l'autorització ni el funcionament de l'iframe d'Apps Script al mòbil.
