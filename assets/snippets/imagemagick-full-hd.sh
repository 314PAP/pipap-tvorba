find ./prace -type f \( -iname "*.jpg" -o -iname "*.jpeg" -o -iname "*.png" \) -print0 | while IFS= read -r -d $'\0' file; do
    # Vytvoří relativní cestu k souboru od původní složky 'prace'
    relative_path="${file#./prace/}"
    # Vytvoří kompletní cestu pro výstupní adresář v nové složce 'vystup'
    output_dir="./vystup/$(dirname "$relative_path")"
    # Vytvoří výstupní adresář, pokud neexistuje
    mkdir -p "$output_dir"
    # Sestaví celou cestu k výstupnímu souboru
    output_file="$output_dir/$(basename "$file")"
    echo "Zpracovávám: $file -> $output_file"
    # Zmenšení obrázku a nastavení kvality:
    # -auto-orient        : KLÍČOVÉ! Automaticky otočí obrázek podle jeho EXIF orientace.
    # -resize "1920x1920>" : Zmenší obrázek tak, aby jeho šířka NEBO výška (delší strana) nepřesáhla 1920 pixelů.
    #                       Poměr stran se zachová. ">" zajistí, že se zmenšují jen obrázky VĚTŠÍ než 1920px.
    # -quality 85%        : Nastaví kvalitu výstupního JPEG souboru na 85%. Pro PNG se ignoruje.
    # -strip              : Odstraní EXIF data (může sníží velikost souboru).
    # -sampling-factor 4:2:0 : Optimalizuje barevné vzorkování pro menší JPEG soubory.
    # -define jpeg:fancy-upsampling=off : Další optimalizace pro JPEG.
    convert "$file" -auto-orient -resize "1920x1920>" -quality 85% -strip -sampling-factor 4:2:0 -define jpeg:fancy-upsampling=off "$output_file"
done
