// ==========================================
// 1. STATUS & NAVIGASI
// ==========================================
let isMonoCompleted = false;

function autoScale() {
    const app = document.getElementById('app-container');
    const scale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    if (app) app.style.transform = `translate(-50%, -50%) scale(${scale})`;
}

window.onload = function() {
    autoScale();
    const splash = document.getElementById('scene-splash');
    if (splash) {
        setTimeout(() => {
            splash.style.opacity = '0';
            setTimeout(() => { goTo('scene-home'); }, 800);
        }, 3000);
    }
};

window.onresize = autoScale;

function goTo(sceneId) {
    document.querySelectorAll('.scene').forEach(s => s.classList.remove('active-scene'));
    const target = document.getElementById(sceneId);
    if (target) {
        target.classList.add('active-scene');
        if (sceneId === 'scene-workspace-mono') setTimeout(() => openMission('mono'), 500);
        if (sceneId === 'scene-workspace-f2') setTimeout(() => openMission('f2'), 500);
        if (sceneId === 'scene-workspace-dihi') setTimeout(() => openMission('dihi'), 500);
    }
}

// ==========================================
// 2. LOCK & MISSION LOGIC
// ==========================================
function checkDihiAccess() {
    if (isMonoCompleted) goTo('scene-workspace-dihi');
    else alert("Selesaikan tahapan Monohibrid sampai F2!");
}

function unlockDihibrid() {
    isMonoCompleted = true;
    const btnDihi = document.getElementById('btn-dihi');
    const imgDihi = document.getElementById('img-dihi');
    if (btnDihi) btnDihi.classList.remove('locked');
    if (imgDihi) imgDihi.src = "Assets/Dihibrid-Unlock.png";
}

function openMission(type) {
    const overlay = document.getElementById('mission-overlay');
    const img = document.getElementById('mission-img');
    let triggerId = 'clipboard-instruksi';
    if (type === 'f2') triggerId = 'clipboard-f2';
    if (type === 'dihi') triggerId = 'clipboard-dihi';
    const clip = document.getElementById(triggerId);

    if (clip) {
        clip.style.transform = 'scale(0.9)';
        setTimeout(() => {
            clip.style.transform = 'scale(1)';
            if (type === 'f2') img.src = "Assets/POP UP Mission f2.png";
            else if (type === 'dihi') img.src = "Assets/POP UP Mission dihi.png";
            else img.src = "Assets/POP UP Mission.png";
            
            overlay.style.display = 'flex';
        }, 150);
    }
}

function closeMission() { document.getElementById('mission-overlay').style.display = 'none'; }

// ==========================================
// 3. TAS & POOL LOGIC
// ==========================================
function showGenotypes() {
    document.getElementById('genotype-pool').classList.add('show');
    animateBag('asset-tas');
}

function showGenotypesF2() {
    document.getElementById('genotype-pool-f2').classList.add('show');
    animateBag('asset-tas-f2');
}

function showGenotypesDihi() {
    document.getElementById('genotype-pool-dihi').classList.add('show');
    animateBag('asset-tas-dihi');
}

function animateBag(id) {
    const bag = document.getElementById(id);
    if (bag) {
        bag.style.transform = 'scale(0.9)';
        setTimeout(() => { bag.style.transform = 'scale(1)'; }, 100);
    }
}

// ==========================================
// 4. DRAG & DROP ENGINE (WITH VALIDATION)
// ==========================================
function allowDrop(ev) { ev.preventDefault(); }
function drag(ev) { ev.dataTransfer.setData("text", ev.target.id); }

function isGametesComplete(sceneId) {
    let slots = [];
    if (sceneId === 'scene-workspace-mono') {
        slots = ['target-gamet-top-1', 'target-gamet-top-2', 'target-gamet-side-1', 'target-gamet-side-2'];
    } else if (sceneId === 'scene-workspace-f2') {
        slots = ['target-f2-top-1', 'target-f2-top-2', 'target-f2-side-1', 'target-f2-side-2'];
    } else {
        // Dihibrid butuh 8 gamet
        slots = ['target-dihi-top-1','target-dihi-top-2','target-dihi-top-3','target-dihi-top-4',
                 'target-dihi-side-1','target-dihi-side-2','target-dihi-side-3','target-dihi-side-4'];
    }
    return slots.every(id => document.getElementById(id).children.length > 0);
}

function drop(ev, expectedId) {
    ev.preventDefault();
    const data = ev.dataTransfer.getData("text");
    const el = document.getElementById(data);
    const target = ev.target;
    const activeScene = document.querySelector('.scene.active-scene').id;

    // VALIDASI: Gamet dulu baru genotipe
    if (target.id.includes('cell') && !isGametesComplete(activeScene)) {
        alert("Isi seluruh gamet induk terlebih dahulu!");
        return;
    }

    // Gunakan toLowerCase() agar pengecekan lebih fleksibel
    if (data.toLowerCase().includes(expectedId.toLowerCase())) {
        target.appendChild(el);
        // Reset style agar kartu pas di tengah kotak drop-zone
        el.style.position = "relative"; 
        el.style.left = "auto";
        el.style.top = "auto";
        el.style.transform = "scale(0.85)";
        el.setAttribute("draggable", "false");
        
        if (activeScene === 'scene-workspace-dihi') checkCompletionDihi();
        else if (activeScene === 'scene-workspace-f2') checkCompletionF2();
        else checkCompletionF1();
    } else { alert("Kombinasi alel tidak tepat!"); }
}

// ==========================================
// 5. COMPLETION CHECKS
// ==========================================
function checkCompletionF1() {
    const cells = ['cell-1-1', 'cell-1-2', 'cell-2-1', 'cell-2-2'];
    let filled = 0;
    cells.forEach(id => { if (document.getElementById(id).querySelector('.draggable')) filled++; });

    if (filled === 4) {
        cells.forEach(id => {
            const box = document.getElementById(id);
            box.querySelector('.draggable').style.display = 'none';
            box.querySelector('.flower-result').style.display = 'block';
        });
        setTimeout(() => {
            alert("F1 Selesai! Semua bunga berwarna Ungu. Mari lanjut ke F2.");
            goTo('scene-workspace-f2');
        }, 3000);
    }
}

function checkCompletionF2() {
    const cells = ['f2-cell-1-1', 'f2-cell-1-2', 'f2-cell-2-1', 'f2-cell-2-2'];
    let filled = 0;
    cells.forEach(id => { if (document.getElementById(id).querySelector('.draggable')) filled++; });

    if (filled === 4) {
        cells.forEach(id => {
            const box = document.getElementById(id);
            box.querySelector('.draggable').style.display = 'none';
            box.querySelector('.flower-result').style.display = 'block';
        });
        setTimeout(() => {
            alert("F2 Selesai! Bunga putih muncul (rasio 3:1). Dihibrid terbuka!");
            unlockDihibrid();
            goTo('scene-menu');
        }, 3000);
    }
}

function checkCompletionDihi() {
    const filled = document.querySelectorAll('.dihi-cell img').length;
    if (filled === 16) {
        setTimeout(() => {
            alert("Praktikum Dihibrid Selesai! Rasio 9:3:3:1 Terbukti. Selamat, kamu telah menyelesaikan seluruh praktikum!");
            goTo('scene-menu');
        }, 1500);
    }
}
// Tambahkan Fungsi Menampilkan Tas Dihibrid
function showGenotypesDihi() {
    document.getElementById('genotype-pool-dihi').classList.add('show');
    animateBag('asset-tas-dihi');
}
