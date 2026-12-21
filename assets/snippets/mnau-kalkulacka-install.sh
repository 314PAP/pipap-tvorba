#!/bin/bash

# Instalace KCalc (pokud není)
sudo apt install -y kcalc
# Vytvoření vlastního adresáře tmp v HOME
mkdir -p ~/tmp
# Přesun zvuku z Downloads do vlastního tmp
cp ~/Downloads/mnau.mp3 ~/tmp/mnau.mp3
# Vytvoření nového skriptu
sudo tee /usr/local/bin/mnau_calc.sh > /dev/null << 'EOF'
#!/bin/bash
# Spuštění KCalc
if command -v kcalc &> /dev/null; then
    kcalc &
else
    echo "KCalc není nainstalována."
fi
# Přehrání zvuku
MEOW_FILE="$HOME/tmp/mnau.mp3"
if [ -f "$MEOW_FILE" ]; then
    if command -v mpg123 &> /dev/null; then
        mpg123 "$MEOW_FILE"
    elif command -v ffplay &> /dev/null; then
        ffplay -nodisp -autoexit "$MEOW_FILE"
    else
        echo "Žádný přehrávač MP3 není dostupný."
    fi
else
    echo "Zvuk mňoukání nebyl nalezen."
fi
EOF
# Nastavení spustitelnosti
sudo chmod +x /usr/local/bin/mnau_calc.sh
# Vytvoření .desktop souboru
mkdir -p ~/.local/share/applications
tee ~/.local/share/applications/mnau_calc.desktop > /dev/null << 'EOF'
[Desktop Entry]
Name=Mnau KCalc
Comment=Stylová černá kalkulačka s mňoukáním
Exec=/usr/local/bin/mnau_calc.sh
Icon=accessories-calculator
Terminal=false
Type=Application
Categories=Utility;
EOF
