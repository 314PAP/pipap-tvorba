(function() {
    let isMinimized = false;
    let totalCO2 = 0;
    let secondsElapsed = 0;
    const EMISSION_FACTOR = 430;
    const old = document.getElementById('pipap-co2-ui');
    if (old) old.remove();
    const estimateCurrentWatts = () => {
        const v = document.querySelector('video');
        if (!v) return 0;
        const threads = navigator.hardwareConcurrency || 4;
        let base = threads > 8 ? 85 : 45;
        const videoLoad = (v.videoWidth * v.videoHeight) / (1920 * 1080) * 65;
        const jitter = (Math.random() * 6) - 3;
        return Math.max(15, Math.round(base + videoLoad + jitter));
    };
    const ui = document.createElement('div');
    ui.id = 'pipap-co2-ui';
    Object.assign(ui.style, {
        position: 'fixed', top: '80px', right: '20px', zIndex: '2147483647',
        width: '270px', background: 'rgba(0, 10, 20, 0.96)',
        backdropFilter: 'blur(15px)', border: '2px solid #00f2ff',
        borderRadius: '20px', padding: '18px', color: '#00f2ff',
        fontFamily: 'monospace', textAlign: 'center',
        boxShadow: '0 0 35px rgba(0, 242, 255, 0.4)', transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
    });
    document.body.appendChild(ui);
    // Horní lišta s ovládáním
    const topBar = document.createElement('div');
    Object.assign(topBar.style, { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' });
    ui.appendChild(topBar);
    // Ikona pro zmenšení (protišipky)
    const toggleBtn = document.createElement('div');
    toggleBtn.textContent = "⇲"; // Stylová šipka pro smrštění
    Object.assign(toggleBtn.style, {
        cursor: 'pointer', fontSize: '18px', width: '24px', height: '24px',
        lineHeight: '24px', borderRadius: '50%', background: 'rgba(0,242,255,0.1)',
        transition: '0.2s'
    });
    topBar.appendChild(toggleBtn);
    // Ikona pro reset (kolečko se šipkou)
    const rBtn = document.createElement('div');
    rBtn.textContent = "⟲";
    Object.assign(rBtn.style, { cursor: 'pointer', fontSize: '18px', fontWeight: 'bold' });
    topBar.appendChild(rBtn);
    const title = document.createElement('div');
    title.textContent = "StreamCo2Meter";
    title.style.fontSize = '20px'; title.style.fontWeight = '900';
    ui.appendChild(title);
    const timerDisplay = document.createElement('div');
    timerDisplay.style.fontSize = '12px'; timerDisplay.style.opacity = '0.7';
    timerDisplay.textContent = "ČAS: 00:00";
    ui.appendChild(timerDisplay);
    const val = document.createElement('div');
    val.style.fontSize = '34px'; val.style.fontWeight = 'bold'; val.style.margin = '10px 0';
    val.textContent = "0.0000 g";
    ui.appendChild(val);
    const infoBox = document.createElement('div');
    Object.assign(infoBox.style, { background: 'rgba(0,242,255,0.15)', padding: '15px', borderRadius: '15px', border: '1px solid rgba(0,242,255,0.3)' });
    ui.appendChild(infoBox);
    const gsText = document.createElement('div');
    gsText.style.fontSize = '26px'; gsText.style.fontWeight = '900'; gsText.style.color = '#fff';
    gsText.style.textShadow = '0 0 15px #00f2ff';
    infoBox.appendChild(gsText);
    const wattText = document.createElement('div');
    wattText.style.fontSize = '11px'; wattText.style.marginTop = '5px';
    infoBox.appendChild(wattText);
    const footer = document.createElement('a');
    footer.href = "https://pipap.cz"; footer.target = "_blank";
    footer.textContent = "WWW.PIPAP.CZ";
    Object.assign(footer.style, { display: 'block', marginTop: '15px', fontSize: '12px', color: '#00f2ff', textDecoration: 'none', fontWeight: 'bold' });
    ui.appendChild(footer);
    // Akce
    rBtn.onclick = (e) => {
        e.stopPropagation();
        totalCO2 = 0; secondsElapsed = 0;
        val.textContent = "0.0000 g";
        timerDisplay.textContent = "ČAS: 00:00";
    };
    toggleBtn.onclick = (e) => {
        e.stopPropagation();
        isMinimized = !isMinimized;
        ui.style.width = isMinimized ? "130px" : "270px";
        ui.style.padding = isMinimized ? "10px" : "18px";
        [title, footer, infoBox, timerDisplay, rBtn].forEach(el => el.style.display = isMinimized ? "none" : "block");
        val.style.fontSize = isMinimized ? "16px" : "34px";
        val.style.margin = isMinimized ? "5px 0" : "10px 0";
        toggleBtn.textContent = isMinimized ? "⇱" : "⇲";
    };
    setInterval(() => {
        const v = document.querySelector('video');
        if (v && !v.paused && !v.ended && v.readyState > 2) {
            const w = estimateCurrentWatts();
            let inc = (w * (1 / 3600) * EMISSION_FACTOR);
            totalCO2 += inc;
            secondsElapsed++;
            val.textContent = totalCO2.toFixed(4) + " g";
            timerDisplay.textContent = `ČAS: ${Math.floor(secondsElapsed/60).toString().padStart(2,'0')}:${(secondsElapsed%60).toString().padStart(2,'0')}`;
            gsText.textContent = `+${inc.toFixed(4)} g/s`;
            wattText.textContent = `VÝKON: ${w}W`;
            ui.style.opacity = "1";
        } else {
            ui.style.opacity = "0.6";
            gsText.textContent = "PAUZA";
        }
    }, 1000);
})();
