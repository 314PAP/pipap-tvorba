(function() {
    // 1. Bezpečné skrytí kurzoru bez použití vkládání HTML
    document.documentElement.style.setProperty('cursor', 'none', 'important');
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    // pointer-events: none umožní klikat SKRZ kód na web pod ním
    canvas.style.cssText = 'position:fixed;top:0;left:0;z-index:999998;pointer-events:none;background:transparent;';
    document.body.appendChild(canvas);
    // 2. Samostatná klikací zóna pro EXIT (vytvořena bezpečně přes style objekty)
    const exitZone = document.createElement('div');
    exitZone.style.position = 'fixed';
    exitZone.style.bottom = '0';
    exitZone.style.right = '0';
    exitZone.style.width = '120px';
    exitZone.style.height = '60px';
    exitZone.style.zIndex = '999999';
    exitZone.style.cursor = 'none';
    document.body.appendChild(exitZone);
    exitZone.onclick = () => location.reload();
    let columns = 0;
    let drops = [];
    const fontSize = 12; // Ještě menší písmo pro extrémní hustotu
    let mouseX = -100;
    let mouseY = -100;
    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });
    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        // Extrémní hustota: sloupce těsně vedle sebe
        columns = Math.floor(canvas.width / (fontSize - 1));
        drops = new Array(columns).fill(0).map(() => Math.floor(Math.random() * -200));
    }
    window.addEventListener('resize', resize);
    resize();
    const chars = "日ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789";
    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.font = `bold ${fontSize}px monospace`;
        for (let i = 0; i < drops.length; i++) {
            const text = chars[Math.floor(Math.random() * chars.length)];
            // Extrémně dlouhé ocasy (20 znaků) pro efekt digitální stěny
            for (let j = 0; j < 20; j++) {
                const opacity = 1 - (j * 0.05);
                ctx.fillStyle = `rgba(0, 255, 70, ${opacity})`;
                if (j === 0) ctx.fillStyle = "#fff"; // Svítící hlava
                ctx.fillText(text, i * (fontSize - 1), (drops[i] - j) * fontSize);
            }
            // Častější resetování, aby tam nebyla prázdná místa
            if (drops[i] * fontSize > canvas.height && Math.random() > 0.92) {
                drops[i] = 0;
            }
            drops[i]++;
        }
        const hue = (Date.now() / 10) % 360;
        const color = `hsl(${hue}, 100%, 60%)`;
        // Vizuální EXIT
        ctx.font = "bold 25px monospace";
        ctx.fillStyle = color;
        ctx.fillText("EXIT", window.innerWidth - 80, window.innerHeight - 30);
        // Barevný @ kurzor bez křížku a šipky
        ctx.font = "bold 35px monospace";
        ctx.fillStyle = "white";
        ctx.fillText("@", mouseX - 12, mouseY + 12);
        ctx.fillStyle = color;
        ctx.globalAlpha = 0.4;
        ctx.fillText("@", mouseX - 14, mouseY + 14);
        ctx.globalAlpha = 1.0;
    }
    // Vyšší FPS pro plynulejší hustý déšť
    const mainLoop = setInterval(draw, 30);
    console.log("Matrix Master v3: TrustedTypes fix, Ultra-Dense mode.");
})();
