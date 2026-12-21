#!/bin/bash

# Instalace mpg123 (přehrávač zvuku)
sudo apt install -y mpg123
# Vytvoření vlastního adresáře pro zvuky
mkdir -p ~/tmp
# Přesun zvuků do ~/tmp
cp ~/Downloads/purr.mp3 ~/tmp/purr.mp3
cp ~/Downloads/hiss.mp3 ~/tmp/hiss.mp3
# Vytvoření interaktivního PurrPing skriptu
sudo tee /usr/local/bin/purrping.sh > /dev/null << 'EOF'
#!/bin/bash
function normalize_ip() {
    local input="$1"
    case "$input" in
        8888) echo "8.8.8.8" ;;
        1111) echo "1.1.1.1" ;;
        9999) echo "9.9.9.9" ;;
        *) echo "$input" ;;
    esac
}
function purrping() {
    clear
    echo "=== PurrPing: Kočičí monitor sítě ==="
    echo "Zadej IP nebo doménu (např. 8.8.8.8 nebo google.com)"
    echo "TIP: místo teček můžeš zadat zkráceně jako '8888' – protože tečky nejsou pro kočky
"
    read -p "Cíl [default: 8888]: " RAW
    RAW=${RAW:-8888}
    TARGET=$(normalize_ip "$RAW")
    echo ""
    echo "Kočka mává packou na ${TARGET}..."
    OUTPUT=$(ping -c 1 "$TARGET")
    RET=$?
    SOUND_DIR="$HOME/tmp"
    if [ "$RET" -eq 0 ]; then
        echo "Mňau! Odezva ze ${TARGET} úspěšná:"
        echo "$OUTPUT" | grep 'bytes from' | grep 'time='
        mpg123 -q "$SOUND_DIR/purr.mp3"
    else
        echo "Haf! ${TARGET} se nenašla. Kočka syčí!"
        mpg123 -q "$SOUND_DIR/hiss.mp3"
    fi
}
while true; do
    purrping
    echo ""
    echo "Co dál?"
    echo "1) Ping znovu"
    echo "2) Změnit cíl"
    echo "3) Zobrazit kočičí povzbuzení"
    echo "4) Ukončit"
    echo "5) Zmateně se poškrábat pod bradou"
    read -p "Vyber číslo (1–5): " CHOICE
    case "$CHOICE" in
        1) ;;
        2) continue ;;
        3) echo "‚I když ztrácíš paket, nikdy neztrácej naději.‘"; sleep 2 ;;
        4) echo "Mňau mňau a nazdar!"; exit 0 ;;
        5) echo "Škrábání... Škrábání... Oukej, pojďme znova."; sleep 1 ;;
        *) echo "Neplatná volba. Kočka se zamračila."; sleep 1 ;;
    esac
done
EOF
# Nastavení spustitelnosti
sudo chmod +x /usr/local/bin/purrping.sh
# Vytvoření spouštěče pro KDE (konsole)
mkdir -p ~/.local/share/applications
tee ~/.local/share/applications/purrping.desktop > /dev/null << 'EOF'
[Desktop Entry]
Name=PurrPing
Comment=Kočičí monitor sítě s mňoukáním
Exec=konsole -e bash -c "/usr/local/bin/purrping.sh; read"
Icon=network-workgroup
Terminal=false
Type=Application
Categories=Utility;
EOF
# Obnovení nabídky aplikací v KDE
kbuildsycoca5 --noincremental
