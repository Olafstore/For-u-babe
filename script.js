const canvas = document.getElementById('heartsCanvas');
const ctx = canvas.getContext('2d');

// --- Audio System Setup ---

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playPopSound() {
    if (!audioCtx) return;
    if (audioCtx.state === 'suspended') audioCtx.resume();
    
    // เสียงข้อความเข้าเบาๆ นุ่มๆ (C5 -> E5)
    const osc1 = audioCtx.createOscillator();
    const gain1 = audioCtx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(523.25, audioCtx.currentTime); // ลดความแหลมลง
    gain1.gain.setValueAtTime(0, audioCtx.currentTime);
    gain1.gain.linearRampToValueAtTime(0.015, audioCtx.currentTime + 0.05); // ลดความดังลงมาก ไม่กวนเพลง
    gain1.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.2);
    osc1.connect(gain1);
    gain1.connect(audioCtx.destination);
    osc1.start(audioCtx.currentTime);
    osc1.stop(audioCtx.currentTime + 0.2);
    
    const osc2 = audioCtx.createOscillator();
    const gain2 = audioCtx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(659.25, audioCtx.currentTime + 0.1); 
    gain2.gain.setValueAtTime(0, audioCtx.currentTime + 0.1);
    gain2.gain.linearRampToValueAtTime(0.015, audioCtx.currentTime + 0.15);
    gain2.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.4);
    osc2.connect(gain2);
    gain2.connect(audioCtx.destination);
    osc2.start(audioCtx.currentTime + 0.1);
    osc2.stop(audioCtx.currentTime + 0.4);
}

function playOpenSound() {
    if (!audioCtx) return;
    if (audioCtx.state === 'suspended') audioCtx.resume();
    
    // เสียงวิ้งๆ ตอนเปิดจดหมาย (เบามากๆ)
    for (let i = 0; i < 5; i++) {
        setTimeout(() => {
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(300 + i * 100, audioCtx.currentTime); // โทนเสียงต่ำลง ฟังละมุน
            gain.gain.setValueAtTime(0, audioCtx.currentTime);
            gain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.05); // ลดความดังลง
            gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.5);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start(audioCtx.currentTime);
            osc.stop(audioCtx.currentTime + 0.5);
        }, i * 150); // จังหวะทิ้งห่างให้ฟังสบาย
    }
}

let width, height;
function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

// --- Background Animation ---
const runningHearts = [];
const numRunning = 120; 
for (let i = 0; i < numRunning; i++) {
    runningHearts.push({
        t: (i / numRunning) * Math.PI * 2,
        speed: 0.003 + Math.random() * 0.002, 
        size: Math.random() * 3 + 3,
        zOffset: (Math.random() - 0.5) * 6,
        xOffset: (Math.random() - 0.5) * 1,
        yOffset: (Math.random() - 0.5) * 1,
        color: `hsl(${330 + Math.random() * 30}, 100%, ${70 + Math.random() * 20}%)`
    });
}

const floatingHearts = [];
const numFloating = window.innerWidth < 600 ? 60 : 150; 
for (let i = 0; i < numFloating; i++) {
    floatingHearts.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: Math.random() * 2.5 + 1.5,
        speedY: Math.random() * 0.8 + 0.5,
        drift: Math.random() * Math.PI * 2,
        driftSpeed: Math.random() * 0.02 + 0.01,
        color: `hsl(${340 + Math.random() * 20}, 100%, ${75 + Math.random() * 15}%)`
    });
}

// Foreground 3D hearts for extreme depth
const fgHearts = [];
const numFg = 15;
for (let i = 0; i < numFg; i++) {
    fgHearts.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: Math.random() * 15 + 10,
        speedY: Math.random() * 1.5 + 1,
        drift: Math.random() * Math.PI * 2,
        driftSpeed: Math.random() * 0.01 + 0.005,
        color: `hsla(${330 + Math.random() * 20}, 100%, 75%, 0.3)`
    });
}

function drawHeart(x, y, size, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.moveTo(0, -size*0.3);
    ctx.bezierCurveTo(size*0.5, -size, size*1.5, size*0.3, 0, size*1.2);
    ctx.bezierCurveTo(-size*1.5, size*0.3, -size*0.5, -size, 0, -size*0.3);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
}

let angleY = 0;

function animate() {
    ctx.clearRect(0, 0, width, height);
    angleY += 0.005;
    
    // Sakura effect
    floatingHearts.forEach(h => {
        h.y += h.speedY; 
        h.drift += h.driftSpeed;
        h.x += Math.sin(h.drift) * 1.5; 
        
        if (h.y > height + 20) {
            h.y = -20;
            h.x = Math.random() * width;
        }
        
        ctx.save();
        ctx.globalAlpha = 0.6;
        ctx.shadowBlur = 8;
        ctx.shadowColor = h.color;
        drawHeart(h.x, h.y, h.size, h.color);
        ctx.restore();
    });

    // 3D Running Hearts
    const cx = width / 2;
    const cy = height / 2 - 20; 
    const scale = Math.min(width, height) / 50; 
    
    const renderList = [];

    runningHearts.forEach(h => {
        h.t += h.speed;
        if (h.t > Math.PI * 2) h.t -= Math.PI * 2;
        
        let base_x = 16 * Math.pow(Math.sin(h.t), 3) + h.xOffset;
        let base_y = -(13 * Math.cos(h.t) - 5 * Math.cos(2 * h.t) - 2 * Math.cos(3 * h.t) - Math.cos(4 * h.t)) + h.yOffset;
        let base_z = h.zOffset;
        
        let x_rot = base_x * Math.cos(angleY) - base_z * Math.sin(angleY);
        let z_rot = base_x * Math.sin(angleY) + base_z * Math.cos(angleY);
        
        const angleX = 0.25;
        let y_rot = base_y * Math.cos(angleX) - z_rot * Math.sin(angleX);
        let z_rot2 = base_y * Math.sin(angleX) + z_rot * Math.cos(angleX);
        
        const fov = 40;
        const perspective = fov / (fov + z_rot2);
        
        const screenX = cx + x_rot * scale * perspective;
        const screenY = cy + y_rot * scale * perspective;
        
        const currentSize = h.size * perspective * (1 + 0.1 * Math.sin(h.t * 8));
        
        renderList.push({
            x: screenX,
            y: screenY,
            z: z_rot2,
            size: currentSize,
            color: h.color,
            perspective: perspective
        });
    });
    
    renderList.sort((a, b) => b.z - a.z);
    
    renderList.forEach(item => {
        ctx.save();
        ctx.globalAlpha = Math.max(0.1, Math.min(1, item.perspective));
        ctx.shadowBlur = 15 * item.perspective; 
        ctx.shadowColor = item.color;
        drawHeart(item.x, item.y, Math.max(0.1, item.size), '#ffebf0');
        ctx.restore();
    });

    // Foreground hearts (depth of field)
    fgHearts.forEach(h => {
        h.y += h.speedY;
        h.drift += h.driftSpeed;
        h.x += Math.sin(h.drift) * 2;
        if (h.y > height + 50) {
            h.y = -50;
            h.x = Math.random() * width;
        }
        ctx.save();
        ctx.globalAlpha = 0.3;
        ctx.filter = 'blur(4px)'; // ทำให้ดูเบลอๆ เหมือนอยู่ใกล้กล้องมากๆ
        drawHeart(h.x, h.y, h.size, h.color);
        ctx.restore();
    });
    
    requestAnimationFrame(animate);
}
animate();

// --- Background Media System ---
const imageFiles = ['ps1.jpg', 'ps2.jpg', 'ps3.jpg', 'ps4.png'];
const videoFiles = ['v1.mov', 'v2.mov', 'v3.mov', 'v4.mov', 'v5.mov', 'v6.mov', 'v7.mov'];
const mediaBackground = document.getElementById('mediaBackground');

// เล่นไล่ตามลำดับ v1 ถึง v7 แล้ววนลูปกลับไปที่เดิม
let currentVideoIndex = 0;
let activeVideoPlayer = 1;

function getNextVideoSrc() {
    if (videoFiles.length === 0) return '';
    const src = videoFiles[currentVideoIndex];
    currentVideoIndex = (currentVideoIndex + 1) % videoFiles.length; // วนกลับไปคลิปแรกเมื่อถึงตัวสุดท้าย
    return src;
}

function initVideoBackground() {
    if (videoFiles.length === 0) return;
    
    currentVideoIndex = 0; // บังคับเริ่มคลิปแรกเสมอ
    
    const vid1 = document.getElementById('bgVideo1');
    const vid2 = document.getElementById('bgVideo2');
    
    vid1.src = getNextVideoSrc();
    vid1.load();
    if (videoFiles.length > 1) {
        vid2.src = getNextVideoSrc();
        vid2.load();
    }
}

let crossfadeTimer = null;

function scheduleCrossfade(videoElement) {
    if (crossfadeTimer) clearTimeout(crossfadeTimer);
    
    function setTimer() {
        let duration = videoElement.duration;
        
        // แก้บัคมือถือ: ถ้า iOS ยังโหลด duration ไม่เสร็จ (เป็น NaN) ให้เช็คซ้ำจนกว่าจะได้ค่า
        if (!duration || isNaN(duration) || duration === Infinity) {
            setTimeout(setTimer, 100);
            return;
        }
        
        // เล่นให้ลึกที่สุด (ตัดช่วงท้ายแค่ 0.6 วิเพื่อทำ Fade) จะได้ไม่ต้องพึ่งระบบ Loop ที่ชอบบัคใน iOS
        let playTime = (duration - 0.6) * 1000;
        if (playTime < 0) playTime = 500;
        
        crossfadeTimer = setTimeout(() => {
            if (!videoElement.isFadingOut) {
                videoElement.isFadingOut = true;
                triggerCrossfade();
            }
        }, playTime);
    }
    
    setTimer(); // เรียกทำงานทันที
}

function startVideoBackground() {
    if (videoFiles.length === 0) return;
    const vid1 = document.getElementById('bgVideo1');
    vid1.isFadingOut = false;
    
    const playPromise = vid1.play();
    if (playPromise !== undefined) {
        playPromise.then(() => {
            scheduleCrossfade(vid1);
        }).catch(e => console.log(e));
    }
}

function triggerCrossfade() {
    if (videoFiles.length <= 1) return; // คลิปเดียวให้วนลูปไปเลย
    
    const vid1 = document.getElementById('bgVideo1');
    const vid2 = document.getElementById('bgVideo2');
    
    if (activeVideoPlayer === 1) {
        vid2.isFadingOut = false;
        
        const playPromise = vid2.play();
        if (playPromise !== undefined) {
            playPromise.then(() => scheduleCrossfade(vid2))
                       .catch(() => { vid2.isFadingOut = true; triggerCrossfade(); }); // ถ้าเล่นไม่ได้ ข้ามทันที
        }
        
        vid2.classList.add('active');
        vid1.classList.remove('active');
        activeVideoPlayer = 2;
        
        setTimeout(() => { 
            vid1.src = getNextVideoSrc(); 
            vid1.load(); 
        }, 1500); // โหลดเร็วขึ้นหลังจากเริ่ม Fade
    } else {
        vid1.isFadingOut = false;
        
        const playPromise = vid1.play();
        if (playPromise !== undefined) {
            playPromise.then(() => scheduleCrossfade(vid1))
                       .catch(() => { vid1.isFadingOut = true; triggerCrossfade(); });
        }
        
        vid1.classList.add('active');
        vid2.classList.remove('active');
        activeVideoPlayer = 1;
        
        setTimeout(() => { 
            vid2.src = getNextVideoSrc(); 
            vid2.load(); 
        }, 1500);
    }
}

let spawnSideIsLeft = true; // สลับซ้ายขวาเพื่อไม่ให้ทับกัน

function spawnFloatingMedia() {
    if (!isOpened || imageFiles.length === 0) return; 
    
    const polaroid = document.createElement('div');
    polaroid.className = 'floating-media';
    
    // แบ่งโซนเกิดซ้าย/ขวา อย่างชัดเจน และป้องกันรูปล้นจอในมือถือ
    if (spawnSideIsLeft) {
        polaroid.style.left = `${Math.random() * 5 + 2}%`; // โซนซ้าย
    } else {
        polaroid.style.right = `${Math.random() * 5 + 2}%`; // โซนขวา อิงจากขอบขวา
        polaroid.style.left = 'auto'; // ล้างค่า left
    }
    spawnSideIsLeft = !spawnSideIsLeft; // สลับฝั่ง
    
    // ระยะเวลาลอยให้ช้าลงและลดจำนวนลง
    const duration = Math.random() * 15 + 30; // 30s to 45s
    const startRotation = (Math.random() - 0.5) * 30; // -15 to 15 deg
    const endRotation = startRotation + (Math.random() - 0.5) * 60; 
    
    polaroid.style.animationDuration = `${duration}s`;
    polaroid.style.setProperty('--start-rot', `${startRotation}deg`);
    polaroid.style.setProperty('--end-rot', `${endRotation}deg`);
    
    const file = imageFiles[Math.floor(Math.random() * imageFiles.length)];
    polaroid.innerHTML = `<img src="${file}">`;
    
    mediaBackground.appendChild(polaroid);
    
    setTimeout(() => {
        polaroid.remove();
    }, duration * 1000);
}

// Initial setup
initVideoBackground();

// --- Message Sequence Logic ---

const textLines = [
    "สวัสดีครับ",
    "ผมถูกสร้างขึ้นมา",
    "เพื่อส่งความรู้สึกบางอย่างให้คุณ",
    "มีข้อความเล็กๆ ที่รอให้คุณเปิดอ่าน...",
    "สวัสดีนะ...นี่เค้าเอง",
    "ขอบคุณนะที่อยู่ข้างๆ กันมาจนถึงวันนี้",
    "อาจมีน้อยใจกันบ้าง...ทะเลาะกันบ้าง",
    "แต่รู้ไหม เค้าดีใจมากเลยนะ",
    "ดีใจที่เรายังจับมือกันไว้",
    "ดีใจที่วันนั้นเราได้เจอกัน",
    "ดีใจที่เธอรักเค้า",
    "และดีใจมากๆ ที่เธอเข้ามาเติมสีสันให้ชีวิตเค้า",
    "ถึงบางครั้งเค้าอาจทำเหมือนไม่อะไร",
    "แต่ในใจเค้าคิดถึงเธอตลอดเลยนะ",
    "ช่วงนี้เธออาจเหนื่อยกับหลายๆ อย่าง",
    "บางวันอาจรู้สึกหนัก บางวันอาจอยากเงียบไปเฉยๆ",
    "ไม่เป็นไรนะ เธอไม่ต้องเก่งตลอดเวลาก็ได้",
    "ไม่ต้องฝืนถ้าวันไหนมันไม่ไหว",
    "เค้าอยากให้เธอรู้ไว้ว่า เธอไม่ได้อยู่คนเดียวนะ",
    "เค้าอยากเป็นบ้านอีกหลังให้เธอ",
    "อยากเป็นเซฟโซนในวันที่เธอเหนื่อย",
    "อยากเป็นบ้านหลังเล็กๆ ที่เธอกลับมาแล้วรู้สึกสบายใจ",
    "เค้าอาจแก้ทุกปัญหาให้เธอไม่ได้",
    "แต่เค้าจะคอยฟัง คอยกอด คอยอยู่ข้างๆ",
    "ถ้าวันไหนเธอเหนื่อยมากๆ",
    "ไม่ต้องพูดอะไรก็ได้ แค่อยู่ใกล้ๆ เค้าก็พอ",
    "เค้าอาจไม่ใช่คนพูดเก่งเท่าไหร่",
    "งั้นเค้าขอใช้สิ่งที่เค้าถนัด",
    "บอกความรู้สึกให้เธอฟังนะ",
    "ถึงช่วงนี้เราอาจไม่ค่อยมีโมเมนต์หวานๆ",
    "ถึงแต่ละวันของเราอาจดูเรียบๆ เนิบๆ",
    "แต่ความรู้สึกของเค้าไม่เคยน้อยลงเลย",
    "โดยเฉพาะคำว่ารักอ่ะ",
    "บางทีไม่ต้องพูดออกมา",
    "ก็รู้สึกได้เสมอ",
    "เค้ารักเธอ...เธอก็รู้ใช่ไหม",
    "เธอรักเค้า...เค้าก็รู้เหมือนกัน",
    "ถึงเราอาจไม่ค่อยหวาน",
    "แต่เค้ารักเธอทุกวันเลยนะ",
    "เค้าอยากโตไปพร้อมกับเธอ",
    "อยากผ่านทั้งวันที่ดีและวันที่ยากไปด้วยกัน",
    "อยากเป็นคนที่เธอนึกถึง เวลาต้องการกำลังใจ",
    "และอยากให้เธอรู้ว่า ไม่ว่าเธอจะเป็นยังไง",
    "เธอยังน่ารัก และยังมีค่ากับเค้าเสมอ",
    "สุดท้ายนี้",
    "เค้าแค่อยากบอกเธอเบาๆ ว่า...",
    "เค้ารักบี๋นะ <span class='glowing-heart'>💖</span>",
    "อยู่ข้างกันไปจนสุดทางเลยนะ",
    "A Thousand Years For U"
];

let currentIndex = 0;
const messageBox = document.getElementById('messageBox');
const messageText = document.getElementById('messageText');

function showNextMessage() {
    if (currentIndex >= textLines.length) return;
    
    messageText.innerHTML = textLines[currentIndex];
    
    messageBox.classList.remove('hide');
    messageBox.classList.add('show');
    playPopSound(); 
    
    let displayTime = 3500;
    if (textLines[currentIndex] && textLines[currentIndex].includes("เค้ารักบี๋นะ")) {
        displayTime = 4500; 
    }
    
    if (currentIndex === textLines.length - 1) {
        // Last message shown -> trigger final mode
        setTimeout(() => {
            messageBox.classList.add('final-mode');
        }, 1500); // รอให้คนอ่านแปปนึง แล้วค่อยแอนิเมทแผ่นเสียง
        return;
    }
    
    setTimeout(() => {
        messageBox.classList.remove('show');
        messageBox.classList.add('hide');
        
        currentIndex++;
        setTimeout(showNextMessage, 1000); 
    }, displayTime);
}

const giftContainer = document.getElementById('giftContainer');
let isOpened = false;

giftContainer.addEventListener('click', function() {
    if (isOpened) return;
    isOpened = true;
    
    // ปลดล็อก Audio และ Video ทันทีที่เป็นการคลิก ป้องกัน iOS Safari Block
    if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
    const vid1 = document.getElementById('bgVideo1');
    const vid2 = document.getElementById('bgVideo2');
    if (vid1) vid1.play().catch(e => console.log(e));
    if (vid2) vid2.play().catch(e => console.log(e));
    if (bgMusic) {
        bgMusic.volume = 0.5;
        bgMusic.play().catch(e => console.log("รอเล่นเพลง"));
    }

    this.classList.add('shaking');
    
    setTimeout(() => {
        this.classList.remove('shaking');
        this.classList.add('open');
        playOpenSound(); 
        
        setTimeout(() => {
            messageBox.classList.remove('hide');
            messageBox.classList.add('show');
            showNextMessage();
            
            // เริ่มเล่นวิดีโอพื้นหลังสลับไปเรื่อยๆ
            startVideoBackground();
            
            // เริ่มสุ่มรูปภาพ (โพลารอยด์) แบบหลบข้อความและไม่ทับกัน
            setTimeout(spawnFloatingMedia, 500);  // ฝั่งซ้าย
            setTimeout(spawnFloatingMedia, 3500); // ฝั่งขวา
            setInterval(spawnFloatingMedia, 7000); // เกิดใหม่ทุก 7 วินาที (น้อยลง ไม่รก)
            
        }, 1000); 
    }, 1000); 
});
