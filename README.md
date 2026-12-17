# Filmoteca
[Obre la web](https://almogaver-lgtm.github.io/filmoteca/)

GitHub Pages publica docs des de main. Aquesta versió funciona al navegador. Els fitxers Python i Docker de l’arrel corresponen a la versió anterior.

## Lots
Fotografia cada caixa centrada sobre un fons llis i contrastat. Mantén visibles les quatre vores. Importa les fotos ordenades per nom i espera que es desin els originals. Deixa la pestanya visible amb el dispositiu endollat i sense suspensió. Si s’interromp, obre la web al mateix navegador i prem Reprèn. Conserva els originals. La cua, les fitxes i els JPEG ocupen espai local a IndexedDB i es poden perdre si esborres les dades del lloc. Utilitza una sola pestanya. L’OCR opcional descarrega Tesseract.js i el model castellà. Cal revisar els camps i l’orientació. Per agrupar dues cares, mou la segona a la fitxa de la primera.

## Drive opcional
Activa Drive API i configura un client OAuth web de Google Cloud amb origen https://almogaver-lgtm.github.io i abast drive.file. Si el projecte està en proves, afegeix els dos comptes com a usuaris de prova. Introdueix només l’identificador públic a Destinacions. Connecta comptes diferents per al registre i per a fotos. Les autoritzacions duren una sessió limitada i es mantenen en memòria. Sincronitza després de reconnectar si cal. El lot intenta sincronitzar al final. Els JPEG amb detecció satisfactòria o corregits s’envien a l’arrel de Drive. El CSV per navegador inclou també les fitxes pendents. No es fusionen dades de diferents dispositius. La integració amb Google requereix configuració i proves reals.
