# Site MECI

Site statique pour MEC-INOV : démonstration du plan à la commande (`index.html`), prix du marché (`marche.html`), audit TI (`audit-ti.html`) et documentation d'utilisation (`docs/`).

**Dépôt public :** n'y déposer aucun prix de MECI, document interne, donnée de client ou clé d'accès.

## Mettre la documentation à jour

Les pages de `docs/` sont générées à partir du dépôt PRODUCT__MEC_INOV. Ne pas les modifier à la main.

```bash
pip install markdown
python scripts/construire_docs.py ../PRODUCT__MEC_INOV
```

Le script lit la branche `origin/main` (faire `git fetch` avant), publie seulement les documents déclarés dans `PAGES` et s'arrête s'il trouve un contenu à ne pas publier.
