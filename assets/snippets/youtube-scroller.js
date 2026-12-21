window.danixRunning = false;
window.scrollSecs = 5;
async function initDanixYT() {
    const wait = ms => new Promise(res => setTimeout(res, ms));
    let container = document.getElementById('danix-yt-ui');
    if (container) container.remove();
    // --- HLAVNÍ KONTEJNER ---
    container = document.createElement('div');
    container.id = 'danix-yt-ui';
    Object.assign(container.style, {
        position: 'fixed', top: '80px', right: '20px', zIndex: '999999',
        width: '260px', background: 'rgba(0, 0, 0, 0.9)', border: '2px solid #ff0000',
        borderRadius: '15px', padding: '15px', color: '#fff',
        fontFamily: 'monospace', textAlign: 'center', boxShadow: '0 0 20px rgba(255,0,0,0.5)',
        transition: 'all 0.3s ease', overflow: 'hidden', opacity: '1'
    });
    document.body.appendChild(container);
    // --- TLAČÍTKO PRO SBALENÍ [X] ---
    const closeBtn = document.createElement('div');
    closeBtn.textContent = "[X]";
    Object.assign(closeBtn.style, {
        position: 'absolute', top: '8px', left: '10px', cursor: 'pointer',
        fontSize: '12px', color: '#ff0000', fontWeight: 'bold', zIndex: '10'
    });
    container.appendChild(closeBtn);
    const title = document.createElement('div');
    title.textContent = "YT SHORTS SCROLLER";
    Object.assign(title.style, { fontWeight: 'bold', fontSize: '14px', marginBottom: '15px', color: '#ff0000' });
    container.appendChild(title);
    const display = document.createElement('div');
    Object.assign(display.style, {
        height: '50px', background: '#1a0000', border: '1px solid #ff0000',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '28px', color: '#ff0000', marginBottom: '15px', borderRadius: '8px',
        cursor: 'default', transition: 'all 0.3s ease'
    });
    display.textContent = "READY";
    container.appendChild(display);
    const controlsWrap = document.createElement('div');
    container.appendChild(controlsWrap);
    // --- VOLBA ČASU ---
    const intRow = document.createElement('div');
    intRow.style.display = 'flex'; intRow.style.gap = '4px'; intRow.style.flexWrap = 'wrap';
    [1, 3, 5, 10, 'AUTO'].forEach(s => {
        const b = document.createElement('button');
        b.textContent = s + (typeof s === 'number' ? 's' : '');
        Object.assign(b.style, {
            flex: '1', minWidth: '40px', padding: '5px', fontSize: '11px',
            background: window.scrollSecs === s ? '#ff0000' : '#111',
            color: window.scrollSecs === s ? '#000' : '#ff0000', border: '1px solid #ff0000', borderRadius: '4px', cursor: 'pointer'
        });
        b.onclick = (e) => {
            e.stopPropagation();
            window.scrollSecs = s;
            Array.from(intRow.children).forEach(btn => { btn.style.background = '#111'; btn.style.color = '#ff0000'; });
            b.style.background = '#ff0000'; b.style.color = '#000';
        };
        intRow.appendChild(b);
    });
    controlsWrap.appendChild(intRow);
    const startBtn = document.createElement('button');
    startBtn.textContent = "START SCROLL";
    Object.assign(startBtn.style, { width: '100%', marginTop: '15px', padding: '12px', background: '#ff0000', color: '#000', fontWeight: 'bold', cursor: 'pointer', borderRadius: '8px', border: 'none' });
    const stopBtn = document.createElement('button');
    stopBtn.textContent = "STOP";
    Object.assign(stopBtn.style, { width: '100%', marginTop: '8px', padding: '12px', background: '#ff0000', color: '#000', fontWeight: 'bold', cursor: 'pointer', borderRadius: '8px', border: 'none' });
    startBtn.onclick = (e) => { e.stopPropagation(); if(!window.danixRunning) { window.danixRunning = true; mainLoop(); }};
    stopBtn.onclick = (e) => { e.stopPropagation(); window.danixRunning = false; display.textContent = "OFF"; };
    controlsWrap.appendChild(startBtn);
    controlsWrap.appendChild(stopBtn);
    const footer = document.createElement('a');
    footer.href = "https://pipap.cz";
    footer.target = "_blank";
    Object.assign(footer.style, {
        display: 'block', marginTop: '20px', fontSize: '14px', fontWeight: 'bold',
        color: '#00ff41', textDecoration: 'none', letterSpacing: '2px',
        textShadow: '0 0 5px #00ff41, 0 0 10px #00ff41', cursor: 'pointer'
    });
    footer.textContent = "BY PIPAP.CZ";
    controlsWrap.appendChild(footer);
    // --- LOGIKA PŘEPÍNÁNÍ STAVŮ ---
    let isMinimized = false;
    const toggleMode = () => {
        isMinimized = !isMinimized;
        if (isMinimized) {
            Object.assign(container.style, { width: '60px', height: '60px', borderRadius: '50%', padding: '5px', opacity: '0.6' });
            Object.assign(display.style, { fontSize: '16px', height: '100%', margin: '0', border: 'none', background: 'transparent', cursor: 'pointer' });
            closeBtn.style.display = 'none';
            title.style.display = 'none';
            controlsWrap.style.display = 'none';
        } else {
            Object.assign(container.style, { width: '260px', height: 'auto', borderRadius: '15px', padding: '15px', opacity: '1' });
            Object.assign(display.style, { fontSize: '28px', height: '50px', marginBottom: '15px', border: '1px solid #ff0000', background: '#1a0000', cursor: 'default' });
            closeBtn.style.display = 'block';
            title.style.display = 'block';
            controlsWrap.style.display = 'block';
        }
    };
    closeBtn.onclick = toggleMode;
    display.onclick = () => { if(isMinimized) toggleMode(); };
    // --- HLAVNÍ LOGIKA ---
    async function mainLoop() {
        while (window.danixRunning) {
            if (!isMinimized) display.textContent = "SCROLL";
            document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', code: 'ArrowDown', keyCode: 40, which: 40, bubbles: true }));
            window.scrollBy({ top: window.innerHeight, behavior: 'smooth' });
            await wait(2000);
            let activeVideo = Array.from(document.querySelectorAll('video')).find(v => {
                const rect = v.getBoundingClientRect();
                return rect.top < window.innerHeight / 2 && rect.bottom > window.innerHeight / 2;
            });
            if (window.scrollSecs === 'AUTO') {
                if (activeVideo) {
                    while (window.danixRunning) {
                        if (activeVideo.ended || (activeVideo.paused && activeVideo.currentTime > 0)) break;
                        let rem = Math.round(activeVideo.duration - activeVideo.currentTime);
                        display.textContent = isNaN(rem) ? (isMinimized ? "LV" : "LIVE") : rem + "s";
                        if (!isNaN(rem) && (activeVideo.duration - activeVideo.currentTime) < 0.5) {
                           activeVideo.pause();
                           break;
                        }
                        await wait(400);
                    }
                } else {
                    display.textContent = isMinimized ? "SRCH" : "SEARCH";
                    await wait(3000);
                }
            } else {
                let left = window.scrollSecs;
                while (left > 0 && window.danixRunning) {
                    display.textContent = left + "s";
                    await wait(1000);
                    left--;
                }
                if(activeVideo) activeVideo.pause();
            }
            await wait(600);
        }
    }
}
initDanixYT();
