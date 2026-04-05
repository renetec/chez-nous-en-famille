# Chez Nous en Famille

Petit MVP statique en français pour aider les familles du Québec à repérer des aides, crédits et ressources utiles.

## Ouvrir l'application

Comme les données sont séparées dans [programmes.json](/home/rene/chez-nous-en-famille/programmes.json), il faut ouvrir l'application avec un petit serveur local.

Exemple :

```bash
python3 -m http.server 8082
```

Puis ouvrez `http://127.0.0.1:8082`.

Ou utilisez le script :

```bash
bash start.sh
```

## Ce que contient le MVP

- un questionnaire très court en français
- un premier jeu de programmes et ressources pour jeunes familles
- des résultats avec documents à préparer
- un lien officiel et une date de vérification pour chaque ressource
- un fichier de données séparé pour faciliter les mises à jour

## Vérifier les liens avant de publier

```bash
python3 validate_links.py
```

Le script tente d'abord un `HEAD`, puis un `GET` si nécessaire, et signale les liens brisés ou suspects.
