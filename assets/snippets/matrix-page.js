(function() {
    document.documentElement.style.overflow = 'hidden';
    document.body.replaceChildren();
    document.body.style.margin = '0';
    document.body.style.background = 'black';
    document.body.style.cursor = 'none';
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.style.position = 'fixed';
    canvas.style.top = '0';
    canvas.style.left = '0';
    canvas.style.zIndex = '999999';
    document.body.appendChild(canvas);
    let columns = 0;
    let drops = [];
    const fontSize = 18;
    let mouseX = -100;
    let mouseY = -100;
    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });
    // Exit detekce kliknutí
    window.addEventListener('click', (e) => {
        const exitX = window.innerWidth - 100;
        const exitY = window.innerHeight - 50;
        if (e.clientX > exitX && e.clientY > exitY) {
            location.reload();
        }
    });
    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        columns = Math.floor(canvas.width / fontSize);
        drops = new Array(columns).fill(0).map(() => Math.floor(Math.random() * -100));
    }
    window.addEventListener('resize', resize);
    resize();
    const chars = "日ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789";
    function draw() {
        ctx.fillStyle = "rgba(0, 0, 0, 0.1)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.font = `bold ${fontSize}px monospace`;
        for (let i = 0; i < drops.length; i++) {
            const text = chars[Math.floor(Math.random() * chars.length)];
            const opacity = Math.random() * 0.5 + 0.5;
            ctx.fillStyle = `rgba(0, 255, 70, ${opacity})`;
            if (Math.random() > 0.95) {
                ctx.fillStyle = "#fff";
            }
            ctx.fillText(text, i * fontSize, drops[i] * fontSize);
            if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
                drops[i] = 0;
            }
            drops[i]++;
        }
        const hue = (Date.now() / 10) % 360;
        const color = `hsl(${hue}, 100%, 60%)`;
        // Vykreslení EXIT nápisu (vpravo dole)
        ctx.font = "bold 25px monospace";
        ctx.fillStyle = color;
        ctx.fillText("EXIT", window.innerWidth - 80, window.innerHeight - 30);
        // Barevný kurzor
        ctx.font = "bold 35px monospace";
        ctx.fillStyle = "white";
        ctx.fillText("@", mouseX - 12, mouseY + 12);
        ctx.fillStyle = color;
        ctx.globalAlpha = 0.5;
        ctx.fillText("@", mouseX - 14, mouseY + 14);
        ctx.globalAlpha = 1.0;
    }
    const mainLoop = setInterval(draw, 40);
    console.log("Matrix v2 (Stabilní) s EXITem spuštěn!");
})();
