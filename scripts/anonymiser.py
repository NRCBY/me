#!/usr/bin/env python3
"""
Anonymise une capture d'écran avant publication : floute des zones, recadre,
redimensionne à 1280 px de large et exporte en WebP sans aucune métadonnée.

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
from PIL import Image, ImageFilter, ImageOps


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
    image.save(args.sortie, 'WEBP', quality=86, method=6)
    print(f'{args.sortie}  {image.width}×{image.height}  (width="{image.width}" height="{image.height}")')


if __name__ == '__main__':
    main()
