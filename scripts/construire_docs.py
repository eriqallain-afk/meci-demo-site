#!/usr/bin/env python3
"""Génère docs/ à partir du dépôt PRODUCT__MEC_INOV (source unique, jamais modifiée ici).

Usage : python scripts/construire_docs.py [chemin_du_depot] [--ref origin/main] [--check]
Dépendance : pip install markdown
Seuls les documents déclarés dans PAGES sont publiés : ce site est accessible à tous.
Ne modifiez pas docs/ à la main : corrigez la source, puis relancez ce script.
"""
import argparse, html, json, re, subprocess, sys
from pathlib import Path
import markdown

RACINE = Path(__file__).resolve().parent.parent
K, R = "MECI-SHARED/50_KNOWLEDGE/", "MECI-SHARED/80_RUNBOOKS/"
PLAN = "40_PLUGINS/claude/meci-staging/examples/demo-diamant/PLAN_FICTIF.pdf"
GROUPES = [
    ("Soumissions", ["MECI-PlanReader", "MECI-QuoteMaster", "MECI-OrderMaster"]),
    ("Accueil et dossiers", ["MECI-OPS-RouterIA", "MECI-OPS-DossierIA"]),
    ("Implantation et vérifications", ["MECI-LiaisonMaster", "MECI-EndpointAuditor", "MECI-AccessAuditor",
     "MECI-NetworkAuditor", "MECI-FlowTester", "MECI-DeployMaster", "MECI-ReportMaster"]),
    ("Bases de données Diamant", ["MECI-DiamantDBA"]),
]
NON_OFFERTS = {"MECI-QAMaster", "MECI-OPS-SyncFactory"}
# Garde-fou : la génération s'arrête si une page contient un de ces motifs.
INTERDITS = [r"\d ?\$", r"\bOVH\b", r"SQLEXPRESS", r"C:\\", r"d[ée]cision EA", r"github\.com",
             r"[\w.]+@[\w.]+\.\w+", r"exclusions?_", r"\bSyncFactory\b", r"sk-[A-Za-z0-9]{8}"]


def remplacer(t, avant, apres):
    if t.count(avant) != 1:
        sys.exit(f"Source modifiée, à revoir : « {avant[:70]} » trouvé {t.count(avant)} fois")
    return t.replace(avant, apres)


def sections(t, titres):
    blocs = re.split(r"(?m)^(?=## )", t)
    pris = [b for b in blocs if any(b.startswith("## " + x) for x in titres)]
    if len(pris) != len(titres):
        sys.exit(f"Section absente de la source : {titres}")
    return "\n".join(pris)


def presentation(lire):
    t = lire("00_DOCS/PRESENTATION_ET_GUIDE_MECI.md")
    return remplacer(t, f"[`PLAN_FICTIF.pdf`](../{PLAN})", "[ouvrir le plan fictif (PDF)](PLAN_FICTIF.pdf)")


def plan_commande(lire):
    return lire("00_DOCS/GUIDE_PLAN_A_COMMANDE.md")


def commandes(lire):
    lignes = re.findall(r"(?m)^\| `(MECI-[\w-]+)` \| `(.+?)` \| (.+?) \|$", lire(K + "REF__AGENT_COMMAND_REFERENCE_V1.md"))
    connus = {a for _, x in GROUPES for a in x} | NON_OFFERTS
    if inconnus := {a for a, _, _ in lignes} - connus:
        sys.exit(f"Agent à classer dans GROUPES : {inconnus}")
    out = ["# Commandes des assistants", "", "Écrivez la commande dans l'assistant indiqué. "
           "Remplacez le texte entre crochets par votre information."]
    for g, agents in GROUPES:
        out += ["", f"## {g}"]
        for a in agents:
            siennes = [(c, d) for x, c, d in lignes if x == a]
            if not siennes:
                sys.exit(f"Aucune commande pour {a}")
            out += ["", f"### {a}", "", "| Commande | Ce qu'elle fait |", "|---|---|"]
            out += [f"| `{c.replace('|', ' ou ')}` | {d.replace('humain/EA', 'humain')} |" for c, d in siennes]
    return "\n".join(out)


def interventions(lire):
    p = sections(lire(R + "PILOTE.md"), ["Usine", "Distributeur"])
    p = remplacer(p, " SyncFactory peut produire un brouillon de digest local avec les deux approbations requises.", "")
    d = sections(lire(R + "DOSSIER_ET_PV.md"), ["Dossier", "Procès-verbal de recette"])
    return "# Parcours d'intervention et dossier\n\n" + p + "\n" + d


def descriptif(lire):
    t = lire(K + "DESCRIPTIF_OUVERTURES.md")
    return re.sub(r"\A# .*", "# Descriptif des portes et fenêtres", t)


PAGES = [
    ("plan-commande", "Du plan à la commande", "Lecture du plan, vérification des erreurs, soumission, import dans Diamant et commande à l'usine.", plan_commande, ["00_DOCS/GUIDE_PLAN_A_COMMANDE.md"]),
    ("presentation", "Présentation et guide", "Ce que fait MECI, un exemple complet, le guide d'utilisation et les garanties.", presentation, ["00_DOCS/PRESENTATION_ET_GUIDE_MECI.md"]),
    ("commandes", "Commandes des assistants", "Toutes les commandes, assistant par assistant, avec leur rôle.", commandes, [K + "REF__AGENT_COMMAND_REFERENCE_V1.md"]),
    ("descriptif", "Descriptif des portes et fenêtres", "Lecture d'un plan, gros plans par lots, format du fichier et contrôles.", descriptif, [K + "DESCRIPTIF_OUVERTURES.md"]),
    ("interventions", "Parcours d'intervention et dossier", "Les étapes en usine et chez un distributeur, le dossier et le procès-verbal.", interventions, [R + "PILOTE.md", R + "DOSSIER_ET_PV.md"]),
]
LOGO = '<span class="brand-lockup"><span class="mark"><span class="ea">EA</span><span class="bar">|</span><span class="ia">IA</span></span><span class="brand-tagline">Intelligence artificielle opérationnelle</span></span><span class="brand-sep"></span><span class="product">MECI <small>MEC-INOV</small></span>'


def gabarit(titre, corps, actif, pied):
    menu = "".join(f'<a href="{s}.html"{" aria-current=page" if s == actif else ""}>{html.escape(t)}</a>' for s, t, *_ in PAGES)
    return f"""<!DOCTYPE html>
<html lang="fr-CA">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>{html.escape(titre)} | MECI</title>
<link rel="stylesheet" href="../style.css">
<link rel="stylesheet" href="../eaia-theme.css">
<link rel="stylesheet" href="../docs.css">
</head>
<body>
<header class="topbar"><div class="shell top-inner"><a href="../index.html" class="brand" aria-label="MECI, accueil">{LOGO}</a><nav aria-label="Navigation principale"><a href="index.html">Documentation</a><a href="../index.html#demo">Démonstration</a><a href="../marche.html">Prix du marché</a></nav></div></header>
<main class="shell doc-shell"><aside class="doc-menu" aria-label="Documents">{menu}</aside><article class="doc">
{corps}
<p class="doc-source">{pied}</p></article></main>
</body>
</html>
"""


def main():
    p = argparse.ArgumentParser()
    p.add_argument("depot", nargs="?", default=str(RACINE.parent / "PRODUCT__MEC_INOV"))
    p.add_argument("--ref", default="origin/main")
    p.add_argument("--check", action="store_true", help="échoue si docs/ n'est pas à jour")
    a = p.parse_args()

    def git(*args):
        return subprocess.run(["git", "-C", a.depot, *args], check=True, capture_output=True).stdout

    def lire(f):
        return git("show", f"{a.ref}:{f}").decode("utf-8")

    sortie = {"PLAN_FICTIF.pdf": git("show", f"{a.ref}:{PLAN}")}
    cartes = ""
    for slug, titre, desc, fonction, sources in PAGES:
        texte = fonction(lire)
        for motif in INTERDITS:
            if m := re.search(motif, texte):
                sys.exit(f"{slug} : contenu à ne pas publier ({m.group(0)!r}). Rien n'a été écrit.")
        corps = markdown.markdown(texte, extensions=["tables", "fenced_code", "sane_lists", "toc"])
        corps = corps.replace("<table>", '<div class="table-wrap"><table>').replace("</table>", "</table></div>")
        if liens := [x for x in re.findall(r'href="([^"]+)"', corps) if x != "PLAN_FICTIF.pdf"]:
            sys.exit(f"{slug} : lien à vérifier {liens}")
        date = git("log", "-1", "--format=%cs", a.ref, "--", *sources).decode().strip()
        sortie[f"{slug}.html"] = gabarit(titre, corps, slug, f"Document mis à jour le {date}. MECI est en phase d'essai.").encode()
        cartes += f'<a class="resource" href="{slug}.html"><div><h3>{html.escape(titre)}</h3><p>{html.escape(desc)}</p></div></a>'
    accueil = f'<h1>Documentation</h1><p>Les documents de MECI pour les équipes de MEC-INOV.</p><div class="resource-grid">{cartes}</div>'
    sortie["index.html"] = gabarit("Documentation", accueil, "", "MECI est en phase d'essai.").encode()

    demo = Path(PLAN).parent.as_posix()
    avant, final = (json.loads(lire(f"{demo}/{n}.json")) for n in ("QUESTIONS_AVANT_VENDEUR", "SOUMISSION_TEST"))
    donnees = {"lignes": final["lignes"], "questions": avant["questions_au_vendeur"]}
    sortie["donnees-demo.js"] = ("// Généré par scripts/construire_docs.py : ne pas modifier.\nconst DEMO=" + json.dumps(donnees, ensure_ascii=False) + ";\n").encode()

    docs = RACINE / "docs"
    if a.check:
        ecarts = [n for n, c in sortie.items() if not (docs / n).exists() or (docs / n).read_bytes() != c]
        sys.exit(f"docs/ n'est pas à jour : {ecarts}" if ecarts else print("docs/ à jour"))
    docs.mkdir(exist_ok=True)
    for n, c in sortie.items():
        (docs / n).write_bytes(c)
    print(f"{len(sortie)} fichiers écrits dans docs/")


if __name__ == "__main__":
    main()
