// ===================================================
// 1. Interactive Background & Mouse Interaction
// ===================================================
const canvas = document.getElementById('interactive-canvas');
const ctx = canvas.getContext('2d');
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const mouse = {
    x: null,
    y: null,
    radius: 150
};

window.addEventListener('mousemove', (event) => {
    mouse.x = event.x;
    mouse.y = event.y;
});

window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    init();
});

let particlesArray = [];
const numberOfParticles = 100;

class Particle {
    constructor(x, y, directionX, directionY, size, color) {
        this.x = x;
        this.y = y;
        this.directionX = directionX;
        this.directionY = directionY;
        this.size = size;
        this.color = color;
    }

    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2, false);
        ctx.fillStyle = this.color;
        ctx.fill();
    }

    update() {
        // 壁に当たったら反転
        if (this.x > canvas.width || this.x < 0) {
            this.directionX = -this.directionX;
        }
        if (this.y > canvas.height || this.y < 0) {
            this.directionY = -this.directionY;
        }

        // マウスとのインタラクション処理 (修正版)
        // マウス座標が取得できている場合のみ、計算を実行する
        if (mouse.x !== null && mouse.y !== null) {
            let dx = mouse.x - this.x;
            let dy = mouse.y - this.y;
            let distance = Math.sqrt(dx * dx + dy * dy);

            // マウスの影響範囲内に入ったら
            if (distance < mouse.radius) {
                // パーティクルをマウスから少しだけ遠ざける
                this.x -= dx / 20;
                this.y -= dy / 20;
            }
        }

        // パーティクルを移動
        this.x += this.directionX;
        this.y += this.directionY;
        this.draw();
    }
}

function init() {
    particlesArray = [];
    for (let i = 0; i < numberOfParticles; i++) {
        let size = (Math.random() * 2) + 1;
        let x = (Math.random() * ((innerWidth - size * 2) - (size * 2)) + size * 2);
        let y = (Math.random() * ((innerHeight - size * 2) - (size * 2)) + size * 2);
        let directionX = (Math.random() * 0.4) - 0.2;
        let directionY = (Math.random() * 0.4) - 0.2;
        let color = 'rgba(240, 248, 255, 0.8)';
        particlesArray.push(new Particle(x, y, directionX, directionY, size, color));
    }
}

function connect() {
    let opacityValue = 1;
    for (let a = 0; a < particlesArray.length; a++) {
        for (let b = a; b < particlesArray.length; b++) {
            let distance = ((particlesArray[a].x - particlesArray[b].x) * (particlesArray[a].x - particlesArray[b].x)) +
                         ((particlesArray[a].y - particlesArray[b].y) * (particlesArray[a].y - particlesArray[b].y));
            if (distance < (canvas.width / 7) * (canvas.height / 7)) {
                opacityValue = 1 - (distance / 20000);
                ctx.strokeStyle = `rgba(240, 248, 255, ${opacityValue})`;
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
                ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
                ctx.stroke();
            }
        }
    }
}

function animate() {
    requestAnimationFrame(animate);
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (let i = 0; i < particlesArray.length; i++) {
        particlesArray[i].update();
    }
    connect();
}

init();
animate();

// ===================================================
// 2. Accordion Logic (for about.html)
// ===================================================
const accordionHeaders = document.querySelectorAll('.accordion-header');
accordionHeaders.forEach(header => {
    header.addEventListener('click', () => {
        const accordionContent = header.nextElementSibling;
        header.classList.toggle('active');
        if (header.classList.contains('active')) {
            accordionContent.style.maxHeight = accordionContent.scrollHeight + 'px';
            accordionContent.style.padding = '15px 20px';
        } else {
            accordionContent.style.maxHeight = '0';
            accordionContent.style.padding = '0 20px';
        }
    });
});

// ===================================================
// 3. Music Player Logic (修正版)
// ===================================================
document.addEventListener('DOMContentLoaded', () => {
    const musicPlayer = document.getElementById('bgm-player');
    const musicButton = document.getElementById('music-control-button');

    if (musicPlayer && musicButton) {
        const playIcon = musicButton.querySelector('.fa-play');
        const pauseIcon = musicButton.querySelector('.fa-pause');

        const updateButtonState = (isPlaying) => {
            if (isPlaying) {
                playIcon.style.display = 'none';
                pauseIcon.style.display = 'inline-block';
                musicButton.classList.add('playing');
            } else {
                playIcon.style.display = 'inline-block';
                pauseIcon.style.display = 'none';
                musicButton.classList.remove('playing');
            }
        };

        const lastPlayTime = sessionStorage.getItem('musicCurrentTime');
        if (lastPlayTime) {
            musicPlayer.currentTime = parseFloat(lastPlayTime);
        }

        const isPlaying = sessionStorage.getItem('musicIsPlaying') === 'true';
        updateButtonState(isPlaying);

        if (isPlaying) {
            const playPromise = musicPlayer.play();
            if (playPromise !== undefined) {
                playPromise.catch(error => {
                    console.log("自動再生がブロックされました。ユーザーによる操作が必要です。");
                    sessionStorage.setItem('musicIsPlaying', 'false');
                    updateButtonState(false);
                });
            }
        }

        musicButton.addEventListener('click', () => {
            const isCurrentlyPlaying = !musicPlayer.paused;
            if (isCurrentlyPlaying) {
                musicPlayer.pause();
                sessionStorage.setItem('musicIsPlaying', 'false');
                updateButtonState(false);
            } else {
                musicPlayer.play();
                sessionStorage.setItem('musicIsPlaying', 'true');
                updateButtonState(true);
            }
        });
        
        window.addEventListener('beforeunload', () => {
            sessionStorage.setItem('musicCurrentTime', musicPlayer.currentTime);
        });
    }
});