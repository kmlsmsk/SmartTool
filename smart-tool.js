(async function() {
    console.log("🚀 Smart Tool v9.0 (Adaptive Positioning & Logo) Başlatılıyor...");

    // --- GLOBAL DEĞİŞKENLER ---
    let ocrWorker = null;
    let isWorkerLoading = false;
    let isDragging = false;
    let dragOffsetX, dragOffsetY;

    // --- 1. STİL VE UI (Adaptive Tooltip Logic) ---
    const styleId = 'smart-tool-styles-v9';
    if (!document.getElementById(styleId)) {
        const css = `
            /* --- ANA PANEL --- */
            #st-widget {
                position: fixed; top: 100px; right: 20px; z-index: 2147483647;
                display: flex; flex-direction: column; align-items: center; gap: 10px;
                padding: 12px 6px;
                border-radius: 8px; /* Köşeli modern yapı */
                background: rgba(20, 20, 20, 0.92);
                backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
                border: 1px solid rgba(255, 255, 255, 0.15);
                box-shadow: 0 15px 40px rgba(0, 0, 0, 0.7);
                width: 54px;
                transition: transform 0.1s;
                cursor: move;
                font-family: 'Segoe UI', system-ui, sans-serif;
            }
            
            /* --- TEPE LOGO (YENİ) --- */
            .st-app-logo {
                width: 32px; height: 32px;
                margin-bottom: 5px;
                filter: drop-shadow(0 0 5px rgba(0, 198, 255, 0.5));
                user-select: none; pointer-events: none;
            }

            /* --- BUTONLAR --- */
            .st-btn-icon {
                width: 40px; height: 40px;
                border-radius: 6px;
                border: none; cursor: pointer;
                display: flex; align-items: center; justify-content: center;
                font-size: 18px; color: white;
                box-shadow: 0 4px 12px rgba(0,0,0,0.3);
                transition: all 0.2s ease;
                position: relative; /* Tooltip için referans */
            }
            .st-btn-icon:hover { transform: translateY(-2px) scale(1.05); filter: brightness(1.2); }
            .st-btn-icon:active { transform: scale(0.95); }
            
            .btn-snap { background: linear-gradient(135deg, #00c6ff, #0072ff); }
            .btn-ocr  { background: linear-gradient(135deg, #f093fb, #f5576c); }
            .btn-close { 
                background: linear-gradient(135deg, #ff416c, #ff4b2b); 
                width: 32px; height: 32px; font-size: 14px; 
                margin-top: 5px; border-radius: 4px;
            }

            /* --- AKILLI TOOLTIP (IPUCU) --- */
            .st-btn-icon::after {
                content: attr(data-tooltip);
                position: absolute; top: 50%; transform: translateY(-50%);
                background: #222; color: #fff; padding: 5px 10px; border-radius: 4px;
                font-size: 11px; white-space: nowrap; pointer-events: none;
                border: 1px solid #444; opacity: 0; visibility: hidden;
                transition: opacity 0.2s, visibility 0.2s;
                box-shadow: 0 5px 15px rgba(0,0,0,0.5);
                z-index: 999;
            }
            .st-btn-icon:hover::after { opacity: 1; visibility: visible; }

            /* Panel SAĞDA ise -> Tooltip SOLA açılır */
            #st-widget[data-side="right"] .st-btn-icon::after { right: 50px; left: auto; }
            
            /* Panel SOLDA ise -> Tooltip SAĞA açılır (YENİ) */
            #st-widget[data-side="left"] .st-btn-icon::after { left: 50px; right: auto; }

            /* --- İMZA MÜHRÜ --- */
            .st-sig-circle {
                width: 36px; height: 36px; border-radius: 50%;
                background: linear-gradient(45deg, #FFD700, #FDB931);
                display: flex; align-items: center; justify-content: center;
                margin-top: 8px; margin-bottom: 2px;
                box-shadow: 0 0 12px rgba(255, 215, 0, 0.3);
                border: 2px solid rgba(255,255,255,0.1);
            }
            .st-sig-text { font-size: 12px; font-weight: 900; color: #222; letter-spacing: -0.5px; }

            /* --- MODALLER --- */
            #st-overlay { position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(0,0,0,0.3); z-index: 2147483646; cursor: crosshair; display: none; }
            #st-selection { border: 2px dashed #00ff00; background: rgba(0, 255, 0, 0.05); position: absolute; display: none; pointer-events: none; box-shadow: 0 0 0 9999px rgba(0, 0, 0, 0.5); }
            #st-modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.85); z-index: 2147483648; display: flex; justify-content: center; align-items: center; backdrop-filter: blur(5px); }
            #st-modal-content { background: #1e1e1e; padding: 20px; border-radius: 12px; display: flex; flex-direction: column; gap: 15px; box-shadow: 0 0 40px rgba(0,0,0,0.9); border: 1px solid #444; max-width: 90vw; max-height: 90vh; }
            #st-preview-img { max-width: 100%; max-height: 65vh; object-fit: contain; }
            #st-preview-text { width: 500px; height: 300px; background: #111; color: #fff; border: 1px solid #333; padding: 10px; resize: none; outline: none; }
            .st-modal-actions { display: flex; justify-content: flex-end; gap: 10px; border-top: 1px solid #333; padding-top: 15px; }
            .modal-btn { padding: 8px 16px; border-radius: 4px; border:none; cursor:pointer; color:white; }
            .btn-primary { background: #0070f3; } .btn-sec { background: #10b981; } .btn-danger { background: #ef4444; }
        `;
        const style = document.createElement('style');
        style.id = styleId;
        style.appendChild(document.createTextNode(css));
        document.head.appendChild(style);
    }

    // --- 2. YARDIMCI ---
    const loadScript = (src) => {
        return new Promise((r, j) => {
            if (document.querySelector(`script[src="${src}"]`)) return r();
            const s = document.createElement('script'); s.src = src; s.crossOrigin = "anonymous"; s.onload = r; s.onerror = j; document.head.appendChild(s);
        });
    };

    // UI Temizle
    if (document.getElementById('st-widget')) document.getElementById('st-widget').remove();
    if (document.getElementById('st-overlay')) document.getElementById('st-overlay').remove();
    if (document.getElementById('st-modal-overlay')) document.getElementById('st-modal-overlay').remove();

    // --- WIDGET ---
    const widget = document.createElement('div');
    widget.id = 'st-widget';
    // Varsayılan olarak sağda başlar
    widget.setAttribute('data-side', 'right'); 
    
    // Logo URL'si (Güvenilir CDN - AI/Lens Icon)
    const logoUrl = "https://cdn-icons-png.flaticon.com/512/3685/3685253.png"; 

    widget.innerHTML = `
        <!-- TEPE İKONU -->
        <img src="${logoUrl}" class="st-app-logo" alt="Logo" />
        
        <button id="btn-snap" class="st-btn-icon btn-snap" data-tooltip="Ekran Görüntüsü">📸</button>
        <button id="btn-ocr" class="st-btn-icon btn-ocr" data-tooltip="Yazı Çevir (OCR)">📝</button>
        
        <div style="flex-grow:1;"></div>
        
        <!-- İMZA -->
        <div class="st-sig-circle" title="Developed by K.Ş">
            <span class="st-sig-text">K.Ş</span>
        </div>

        <button id="btn-quit" class="st-btn-icon btn-close" data-tooltip="Kapat">✖</button>
    `;
    document.body.appendChild(widget);

    const overlay = document.createElement('div'); overlay.id = 'st-overlay';
    const selectionBox = document.createElement('div'); selectionBox.id = 'st-selection';
    overlay.appendChild(selectionBox); document.body.appendChild(overlay);

    // --- SÜRÜKLEME VE YÖN HESAPLAMA (ADAPTIVE LOGIC) ---
    const handleDrag = (e) => {
        if (!isDragging) return;
        e.preventDefault();
        
        // Yeni konumu hesapla
        let newLeft = e.clientX - dragOffsetX;
        let newTop = e.clientY - dragOffsetY;
        
        widget.style.left = newLeft + 'px';
        widget.style.top = newTop + 'px';
        widget.style.right = 'auto'; // Right değerini sıfırla

        // --- MÜHENDİSLİK DOKUNUŞU: EKRANIN NERESİNDEYİZ? ---
        const screenMiddle = window.innerWidth / 2;
        // Eğer widget ekranın sol yarısındaysa 'left', sağındaysa 'right' ata
        if (e.clientX < screenMiddle) {
            widget.setAttribute('data-side', 'left');
        } else {
            widget.setAttribute('data-side', 'right');
        }
    };

    widget.addEventListener('mousedown', (e) => {
        if (e.target.tagName === 'BUTTON' || e.target.closest('button')) return;
        isDragging = true;
        dragOffsetX = e.clientX - widget.getBoundingClientRect().left;
        dragOffsetY = e.clientY - widget.getBoundingClientRect().top;
        widget.style.cursor = 'grabbing';
    });

    document.addEventListener('mousemove', handleDrag);
    document.addEventListener('mouseup', () => { isDragging = false; widget.style.cursor = 'move'; });

    // Lib Load
    try {
        await loadScript('https://html2canvas.hertzen.com/dist/html2canvas.min.js');
        await loadScript('https://cdn.jsdelivr.net/npm/tesseract.js@4/dist/tesseract.min.js');
    } catch (e) { console.error(e); }

    // AI Worker
    async function initOcrWorker() {
        if (ocrWorker) return ocrWorker;
        if (isWorkerLoading) return null;
        isWorkerLoading = true; widget.style.cursor = 'wait';
        try {
            ocrWorker = await Tesseract.createWorker();
            await ocrWorker.loadLanguage('tur+eng'); await ocrWorker.initialize('tur+eng');
            await ocrWorker.setParameters({ tessedit_pageseg_mode: Tesseract.PSM.AUTO });
            isWorkerLoading = false; widget.style.cursor = 'move'; return ocrWorker;
        } catch (err) { console.error(err); isWorkerLoading = false; widget.style.cursor = 'move'; return null; }
    }
    initOcrWorker();

    // Modal & Logic
    function showModal(type, data) {
        if(document.getElementById('st-modal-overlay')) document.getElementById('st-modal-overlay').remove();
        const modal = document.createElement('div'); modal.id = 'st-modal-overlay';
        let c = type === 'img' ? `<img id="st-preview-img" src="${data}" />` : `<textarea id="st-preview-text">${data}</textarea>`;
        let b = type === 'img'
            ? `<button class="modal-btn btn-danger" id="m-close">İptal</button><button class="modal-btn btn-primary" id="m-save">Kaydet</button>`
            : `<button class="modal-btn btn-danger" id="m-close">Kapat</button><button class="modal-btn btn-sec" id="m-copy">Kopyala</button><button class="modal-btn btn-primary" id="m-save-txt">.txt İndir</button>`;
        modal.innerHTML = `<div id="st-modal-content"><div style="color:white;font-weight:bold;border-bottom:1px solid #444;padding-bottom:10px;">${type==='img'?'📸 Önizleme':'📝 Sonuç'}</div><div style="background:#111;padding:10px;border-radius:8px;display:flex;justify-content:center;">${c}</div><div class="st-modal-actions">${b}</div></div>`;
        document.body.appendChild(modal);
        const close = () => modal.remove(); document.getElementById('m-close').onclick = close;
        if(type==='img') { document.getElementById('m-save').onclick=()=>{const a=document.createElement('a');a.download=`snap_${Date.now()}.png`;a.href=data;a.click();close();} }
        else { document.getElementById('m-copy').onclick=()=>{navigator.clipboard.writeText(document.getElementById('st-preview-text').value);}; document.getElementById('m-save-txt').onclick=()=>{const bl=new Blob([document.getElementById('st-preview-text').value],{type:'text/plain'});const a=document.createElement('a');a.download=`ocr_${Date.now()}.txt`;a.href=URL.createObjectURL(bl);a.click();close();};}
    }

    function addPadding(canvas, px=50) {
        const c = document.createElement('canvas'); const x = c.getContext('2d');
        c.width = canvas.width+px*2; c.height = canvas.height+px*2;
        x.fillStyle="#fff"; x.fillRect(0,0,c.width,c.height); x.drawImage(canvas,px,px); return c;
    }

    function selectArea() {
        return new Promise(res => {
            widget.style.display='none'; overlay.style.display='block';
            let d=false, sx, sy, r={x:0,y:0,w:0,h:0}; const b=selectionBox;
            const md=e=>{d=true;sx=e.clientX;sy=e.clientY;b.style.display='block';b.style.left=sx+'px';b.style.top=sy+'px';b.style.width=0;b.style.height=0;};
            const mm=e=>{if(!d)return;r.w=Math.abs(e.clientX-sx);r.h=Math.abs(e.clientY-sy);r.x=Math.min(e.clientX,sx);r.y=Math.min(e.clientY,sy);b.style.width=r.w+'px';b.style.height=r.h+'px';b.style.left=r.x+'px';b.style.top=r.y+'px';};
            const mu=()=>{d=false;overlay.removeEventListener('mousedown',md);overlay.removeEventListener('mousemove',mm);overlay.removeEventListener('mouseup',mu);overlay.style.display='none';b.style.display='none';widget.style.display='flex';res(r.w<5?null:r);};
            overlay.addEventListener('mousedown',md);overlay.addEventListener('mousemove',mm);overlay.addEventListener('mouseup',mu);
        });
    }

    async function capture(r, s) { await new Promise(x=>setTimeout(x,150)); return html2canvas(document.body,{x:r.x+window.scrollX,y:r.y+window.scrollY,width:r.w,height:r.h,scale:s,useCORS:true,logging:false,ignoreElements:e=>e.id.startsWith('st-')}); }

    document.getElementById('btn-snap').onclick = async () => { const r=await selectArea(); if(!r)return; document.body.style.cursor='wait'; const c=await capture(r,1.5); document.body.style.cursor='default'; if(c)showModal('img',c.toDataURL()); };
    document.getElementById('btn-ocr').onclick = async () => {
        if(!ocrWorker&&!isWorkerLoading)initOcrWorker(); const r=await selectArea(); if(!r)return; document.body.style.cursor='wait'; const raw=await capture(r,2.5); if(!raw)return; const pad=addPadding(raw,50);
        try{ while(isWorkerLoading)await new Promise(x=>setTimeout(x,200)); if(!ocrWorker)await initOcrWorker(); const {data:{text}}=await ocrWorker.recognize(pad.toDataURL()); document.body.style.cursor='default'; if(!text.trim())alert("Metin yok"); else showModal('txt',text); }catch(e){console.error(e);document.body.style.cursor='default';}
    };
    document.getElementById('btn-quit').onclick=async()=>{if(ocrWorker)await ocrWorker.terminate();widget.remove();overlay.remove();if(document.getElementById('st-modal-overlay'))document.getElementById('st-modal-overlay').remove();};

})();
