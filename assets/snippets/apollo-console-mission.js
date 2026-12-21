(function() {
    // --- KONFIGURACE KONSPIRO---
    const TEXTY_VYSMECHU = [
        "KDE JE HVĚZDY?!",
        "GLOBALISTICKÝ PODVOD!",
        "KUBRICK TO REŽÍRUJE",
        "SMRDÍ TO PŘEKLIŽKOU",
        "HOUSTONE, MÁME PROBLÉM S GRAVITACÍ",
        "NA TOHLE STAČÍ ALOBAL A LEPICÍ PÁSKA",
        "A KDE JE VLajka ve vakuu?"
    ];
    // --- KONEC KONFIGURACE ---
    // 1. Příprava plátna
    const canvas = document.createElement('canvas');
    canvas.style.position = 'fixed';
    canvas.style.top = '0';
    canvas.style.left = '0';
    canvas.style.width = '100vw';
    canvas.style.height = '100vh';
    canvas.style.zIndex = '999999';
    canvas.style.pointerEvents = 'none';
    document.body.appendChild(canvas);
    const origTransform = document.body.style.transform;
    const ctx = canvas.getContext('2d');
    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;
    // Přidáme filtr pro "televizní" vzhled 60. let
    canvas.style.filter = 'contrast(120%) grayscale(20%) sepia(10%)';
    // 2. Fyzika "Alobalového Zázraku" – nestabilní a pochybná
    const apollo = {
        x: width / 2,
        y: height - 150,
        speedY: 0,
        speedX: 0,
        acceleration: 0.008, // Ještě pomalejší, tahle křáp se sotva zvedne
        wobble: 0,           // Pro třesení samotného modulu
        maxSpeed: 5,         // Nízká maximálka, pak to "zmizí"
        width: 100
    };
    const particles = [];
    // Barvy spíše jako hořící odpadky a levná pyrotechnika než raketové palivo
    const colors = ['#888888', '#555555', '#441100', '#222222', '#ffcc00'];
    let textSpawnTimer = 0;
    // 3. Efekt třesení obrazovky (při startu silné, pak ustává)
    function shakeScreen() {
        if (apollo.y > 0) {
            // Třesení závisí na tom, jak moc se ten krám snaží vzletět
            const intensity = Math.max(0, 15 * (1 - (height - apollo.y) / (height / 2)));
            if (intensity > 0.1) {
                const dx = (Math.random() - 0.5) * intensity;
                const dy = (Math.random() - 0.5) * intensity;
                document.body.style.transform = `translate(${dx}px, ${dy}px) rotate(${(Math.random()-0.5)*0.5}deg)`;
                return;
            }
        }
        document.body.style.transform = origTransform;
    }
    // 4. Generování pochybného kouře a "odpadávajících dílů"
    function emitSmoke() {
        // Obrovské množství kouře, které zaspamuje obrazovku (zakrytí podvodu)
        const particleCount = apollo.speedY < 0.5 ? 20 : 10;
        for (let i = 0; i < particleCount; i++) {
            particles.push({
                x: apollo.x + (Math.random() * 60 - 30),
                y: apollo.y + 60,
                // Na začátku obrovské černé mraky
                size: apollo.speedY < 1 ? (Math.random() * 40 + 20) : (Math.random() * 10 + 5),
                speedX: (Math.random() - 0.5) * (10 + apollo.speedY),
                speedY: (Math.random() * 4 + 1) + (apollo.speedY * 0.2),
                color: colors[Math.floor(Math.random() * colors.length)],
                alpha: 0.9,
                decay: Math.random() * 0.005 + 0.003, // Pomalu mizí, aby zaspamoval obraz
                gravity: -0.01 // Černý těžký kouř
            });
        }
        // Občas odpadne kus alobalu nebo šroubek
        if (Math.random() < 0.1) {
            particles.push({
                x: apollo.x + (Math.random() * 40 - 20),
                y: apollo.y + 20,
                size: Math.random() * 5 + 2,
                speedX: (Math.random() - 0.5) * 5,
                speedY: Math.random() * 2 + 1,
                color: '#C0C0C0', // Stříbrná (alobal)
                alpha: 1,
                decay: 0.005,
                gravity: 0.1, // Rychle padá dolů
                isDebris: true
            });
        }
    }
    // Funkce pro vykreslení parodického modelu
    function drawFakeApollo(ctx, x, y, size) {
        ctx.save();
        ctx.translate(x, y);
        // Nestabilní kývání (vypadá to jako na provázku)
        apollo.wobble += 0.1;
        ctx.rotate(Math.sin(apollo.wobble) * 0.05);
        // Hlavní tělo - pokrčený alobal (nepravidelný tvar)
        ctx.fillStyle = '#A9A9A9';
        ctx.strokeStyle = '#888888';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-size/2, -size/4);
        ctx.lineTo(-size/3, -size/2);
        ctx.lineTo(size/3, -size/2);
        ctx.lineTo(size/2, -size/4);
        ctx.lineTo(size/2, size/4);
        ctx.lineTo(0, size/2); // Špičatý spodek? Proč ne.
        ctx.lineTo(-size/2, size/4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Přidání textury "pomačkanosti"
        ctx.beginPath();
        ctx.strokeStyle = '#777777';
        ctx.lineWidth = 1;
        for(let i=0; i<5; i++) {
            ctx.moveTo(Math.random()*size - size/2, Math.random()*size - size/2);
            ctx.lineTo(Math.random()*size - size/2, Math.random()*size - size/2);
        }
        ctx.stroke();
        // "Nohy" - vypadají jako lešenářské trubky spojené páskou
        ctx.strokeStyle = '#D2B48C'; // Izolačka/páska
        ctx.lineWidth = 6;
        // Noha vlevo
        ctx.beginPath(); ctx.moveTo(-size/2, size/4); ctx.lineTo(-size*0.8, size*0.8); ctx.stroke();
        // Noha vpravo
        ctx.beginPath(); ctx.moveTo(size/2, size/4); ctx.lineTo(size*0.8, size*0.8); ctx.stroke();
        // Talíře na nohách (vypadají jako poklice od hrnce)
        ctx.fillStyle = '#C0C0C0';
        ctx.beginPath(); ctx.arc(-size*0.8, size*0.8, 15, 0, Math.PI*2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(size*0.8, size*0.8, 15, 0, Math.PI*2); ctx.fill(); ctx.stroke();
        // Anténa (vypadá jako drátěný věšák)
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, -size/2); ctx.lineTo(0, -size); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-10, -size*0.9); ctx.lineTo(10, -size*0.9); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-5, -size); ctx.lineTo(5, -size); ctx.stroke();
        // Okénko (vypadá jak přilepený papír)
        ctx.fillStyle = '#fff';
        ctx.fillRect(-10, -20, 20, 15);
        ctx.fillStyle = '#000';
        ctx.font = '10px Arial';
        ctx.fillText("HERCI", -15, -10);
        ctx.restore();
    }
    // Funkce pro vyskakovací konspirační texty
    function spawnConspiracyText() {
        if (textSpawnTimer <= 0) {
            const text = TEXTY_VYSMECHU[Math.floor(Math.random() * TEXTY_VYSMECHU.length)];
            const size = Math.random() * 20 + 20;
            particles.push({
                x: Math.random() * (width - 200) + 100,
                y: Math.random() * (height - 200) + 100,
                speedX: (Math.random() - 0.5) * 2,
                speedY: (Math.random() - 0.5) * 2,
                alpha: 1,
                decay: 0.01,
                gravity: 0,
                isText: true,
                textContent: text,
                textSize: size,
                color: `hsl(${Math.random()*360}, 100%, 50%)` // Náhodná barva pro epileptický efekt
            });
            textSpawnTimer = Math.random() * 50 + 20; // Interval mezi texty
        }
        textSpawnTimer--;
    }
    console.log("\n KLAPKA! Jedeme! Alobal připraven? Herci na značky! OTEVŘÍT KOUŘOVOD!");
    // 5. Hlavní animační smyčka
    function animate() {
        ctx.clearRect(0, 0, width, height);
        // Simulace "vakua" - přidáme na pozadí pár statických pixelů (šum)
        ctx.fillStyle = "rgba(255,255,255,0.05)";
        for(let i=0; i<100; i++) {
            ctx.fillRect(Math.random()*width, Math.random()*height, 1, 1);
        }
        // Pomalé, nejisté zrychlování
        apollo.speedY = Math.min(apollo.maxSpeed, apollo.speedY + apollo.acceleration);
        apollo.y -= apollo.speedY;
        // Občasný ústřel do strany (jakoby vítr v ateliéru)
        if (Math.random() < 0.05) apollo.speedX = (Math.random() - 0.5) * 2;
        apollo.x += apollo.speedX;
        apollo.speedX *= 0.98; // Tlumení bočního pohybu
        // Generování spalin a spamu
        if (apollo.y > -200) {
            emitSmoke();
            spawnConspiracyText();
        }
        // Vykreslení parodie na Apollo
        if (apollo.y > -200) {
            drawFakeApollo(ctx, apollo.x, apollo.y, apollo.width);
        }
        // Aktualizace a vykreslení částic (kouř, trosky, texty)
        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.x += p.speedX;
            p.y += p.speedY;
            p.speedY += p.gravity;
            p.alpha -= p.decay;
            if (p.alpha <= 0) {
                particles.splice(i, 1);
                continue;
            }
            ctx.save();
            ctx.globalAlpha = p.alpha;
            if (p.isText) {
                // Vykreslení blikajícího textu
                ctx.font = `bold ${p.textSize}px Comic Sans MS`; // Comic Sans pro extra cringe
                ctx.fillStyle = (Math.random() < 0.2) ? "white" : p.color;
                ctx.textAlign = 'center';
                // Černý obrys pro čitelnost
                ctx.strokeStyle = 'black';
                ctx.lineWidth = 3;
                ctx.strokeText(p.textContent, p.x, p.y);
                ctx.fillText(p.textContent, p.x, p.y);
            } else if (p.isDebris) {
                // Rotující kusy alobalu
                ctx.translate(p.x, p.y);
                ctx.rotate(p.alpha * 10);
                ctx.fillStyle = p.color;
                ctx.fillRect(-p.size/2, -p.size/2, p.size, p.size);
            } else {
                // Kouřové mraky (čtvercové, protože simulace je levná)
                ctx.fillStyle = p.color;
                ctx.fillRect(p.x, p.y, p.size, p.size);
            }
            ctx.restore();
        }
        // Aplikace třesení obrazovky
        shakeScreen();
        // Pokračovat, dokud se kouř nerozptýlí
        if (apollo.y > -200 || particles.length > 0) {
            requestAnimationFrame(animate);
        } else {
            document.body.style.transform = origTransform;
            canvas.remove();
            console.log("\n STOP! To stačí. To nikdo nepozná. Jdeme na pivo.");
            console.log("Nezapomeňte smazat záznamy o drátech!");
        }
    }
    animate();
})();
