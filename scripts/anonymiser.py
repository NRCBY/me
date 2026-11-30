#!/usr/bin/env python3
"""
Anonymise une capture d'écran avant publication : floute des zones, recadre,
redimensionne à 1280 px de large, ajoute un voile de flou léger sur toute l'image
(presque lisible, pour qu'un tiers ne puisse pas la reprendre comme sienne)
et exporte en WebP sans aucune métadonnée.

    python3 scripts/anonymiser.py assets/brut/capture.png assets/projets/<fiche>/01-titre.webp \
        --recadrer 0,120,1365,718 --flouter 1100,122,1365,162 --masquer 0,600,400,720

--flouter rend un texte illisible ; --masquer cache entièrement une zone (fenêtre
personnelle à l'arrière-plan, messagerie, explorateur de fichiers).

Les coordonnées sont en pixels de l'image ORIGINALE (x0,y0,x1,y1). Le recadrage
sert à retirer la barre d'onglets, la barre d'adresse, les favoris et la barre des tâches.
Les originaux restent dans assets/brut/ (ignoré par git, jamais publié).
Prérequis : pip install pillow
"""
import argparse
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps, ImageStat

FILIGRANE = ('Nathan Rama · Portfolio BTS SIO', 'nrcby.github.io/me')
POLICE = Path(__file__).resolve().parent.parent / 'fonts' / 'Geist-Variable.woff2'


def police(taille):
    try:
        f = ImageFont.truetype(str(POLICE), taille)
        try:
            f.set_variation_by_name('Medium')
        except Exception:
            pass
        return f
    except Exception:
        return ImageFont.load_default(size=taille)


def filigrane(image):
    """Filigrane centré, adouci et semi-transparent : visible sans gêner la lecture.
    Blanc sur fond sombre, noir sur fond clair, pour rester propre sur les deux."""
    largeur, hauteur = image.size
    t1 = max(13, round(min(largeur * 0.045, hauteur * 0.2)))
    t2 = max(10, round(t1 * 0.62))
    f1, f2 = police(t1), police(t2)
    calque = Image.new('RGBA', image.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(calque)
    b1 = d.textbbox((0, 0), FILIGRANE[0], font=f1)
    b2 = d.textbbox((0, 0), FILIGRANE[1], font=f2)
    ecart = round(t1 * 0.35)
    total = (b1[3] - b1[1]) + ecart + (b2[3] - b2[1])
    y = (hauteur - total) // 2
    # luminosité moyenne de la zone du filigrane
    zone = image.convert('L').crop((largeur // 4, max(0, y - t1), largeur * 3 // 4, min(hauteur, y + total + t1)))
    clair = ImageStat.Stat(zone).mean[0] > 140
    couleur = (0, 0, 0, 42) if clair else (255, 255, 255, 64)
    for texte, f, b in ((FILIGRANE[0], f1, b1), (FILIGRANE[1], f2, b2)):
        x = (largeur - (b[2] - b[0])) // 2 - b[0]
        d.text((x, y - b[1]), texte, font=f, fill=couleur)
        y += (b[3] - b[1]) + ecart
    calque = calque.filter(ImageFilter.GaussianBlur(0.5))
    base = image.convert('RGBA')
    base.alpha_composite(calque)
    return base.convert('RGB')

def boite(texte):
    valeurs = tuple(int(v) for v in texte.split(','))
    if len(valeurs) != 4:
        raise argparse.ArgumentTypeError('format attendu : x0,y0,x1,y1')
    return valeurs


def flouter(image, zone):
    morceau = image.crop(zone)
    largeur, hauteur = morceau.size
    # Pixelisation forte puis flou : le texte devient illisible et non reconstructible.
    morceau = morceau.resize((max(1, largeur // 14), max(1, hauteur // 14)), Image.BILINEAR)
    morceau = morceau.resize((largeur, hauteur), Image.NEAREST).filter(ImageFilter.GaussianBlur(10))
    image.paste(morceau, zone[:2])


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('source')
    parser.add_argument('sortie', help='fichier .webp de destination')
    parser.add_argument('--recadrer', type=boite, help='zone à garder : x0,y0,x1,y1')
    parser.add_argument('--flouter', type=boite, action='append', default=[], help='zone à flouter (répétable)')
    parser.add_argument('--masquer', type=boite, action='append', default=[],
                        help='zone à cacher entièrement par un aplat sombre, pour un arrière-plan sans rapport (répétable)')
    parser.add_argument('--largeur', type=int, default=1280)
    parser.add_argument('--filigrane', action='store_true',
                        help='ajoute un filigrane centré « Nathan Rama · Portfolio BTS SIO », adouci et semi-transparent')
    parser.add_argument('--voile', type=float, default=None,
                        help="flou léger sur toute l'image (rayon en px). Par défaut 1.0 si l'image fait 1000 px de large ou plus, 1.3 sinon ; 0 pour le désactiver")
    args = parser.parse_args()

    # exif_transpose : les photos de téléphone gardent le bon sens une fois les métadonnées retirées
    image = ImageOps.exif_transpose(Image.open(args.source)).convert('RGB')
    for zone in args.flouter:
        flouter(image, zone)
    for zone in args.masquer:
        image.paste((24, 24, 26), zone)
    if args.recadrer:
        image = image.crop(args.recadrer)
    if image.width > args.largeur:
        image = image.resize((args.largeur, round(image.height * args.largeur / image.width)), Image.LANCZOS)
    # Voile : la capture reste presque lisible mais ne peut pas être reprise telle quelle par un tiers.
    rayon = args.voile if args.voile is not None else (1.0 if image.width >= 1000 else 1.3)
    if rayon > 0:
        image = image.filter(ImageFilter.GaussianBlur(rayon))
    if args.filigrane:
        image = filigrane(image)
    image.save(args.sortie, 'WEBP', quality=86, method=6)
    print(f'{args.sortie}  {image.width}×{image.height}  (width="{image.width}" height="{image.height}")')


if __name__ == '__main__':
    main()
