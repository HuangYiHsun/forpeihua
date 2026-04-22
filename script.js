const starCanvas = document.getElementById("stars");
const meteorCanvas = document.getElementById("meteors");
const starCtx = starCanvas.getContext("2d");
const meteorCtx = meteorCanvas.getContext("2d");
const whisper = document.getElementById("whisper");
const audioHint = document.getElementById("audioHint");
const bgm = document.getElementById("bgm");

let width = window.innerWidth;
let height = window.innerHeight;
let dpr = Math.min(window.devicePixelRatio || 1, 2);

const stars = [];
const meteors = [];

const STAR_COUNT = 200;
const METEOR_LIMIT = 3;

const lines = [
  "這一片夜空 想留給很認真的妳",
  "我們不急 我也不想催妳做決定",
  "我只是想告訴妳",
  "妳的猶豫 妳的不安 還有妳想的那些事",
  "甚至是擔心我會受傷",
  "我都有好好地聽見跟認真地聽懂",
  "我知道妳不是不想靠近",
  "只是怕自己還不夠篤定",
  "但對我來說",
  "不管延伸出什麼支線劇情我都不會怪妳",
  "所以沒關係 真的沒關係",
  "妳不用急著變勇敢",
  "也不用急著給我一個很漂亮的答案",
  "妳可以先照顧好自己的心",
  "慢慢想 慢慢確認 慢慢靠近",
  "而我會做的 就是把真心留著",
  "等到妳準備好的那天",
  "我們都可以放心地走向彼此",
  "就像這一片屬於妳的夜空",
  "妳只要抬頭看看 就會發現我一直都在",
  "若是剛好有一顆流星劃破夜空",
  "那就容許我 先替我們許下一個願望吧",
  "但如果妳現在想先停一下",
  "那也沒關係",
  "我不希望這份喜歡變成妳的壓力",
  "我也不會把等待說得像一種委屈",
  "妳不用急著替我想太多",
  "更不用急著怕我失望",
  "因為我喜歡妳這件事",
  "我本來就不是為了換一個立刻的結果",
  "妳想慢一點 我就陪妳",
  "妳想先把自己的心照顧好",
  "我就先把想說的話輕輕放著",
  "只是安安靜靜地把位置留給妳",
  "如果有一天妳願意回頭看看",
  "我希望妳看到的",
  "不是壓力 不是虧欠",
  "而是一個跟原本的我",
  "還在原地好好喜歡妳",
  "直到妳真的準備好了為止"
];

let lineIndex = 0;
let whisperTimer = null;
let lastTime = 0;
let meteorCooldown = 0;
let experienceStarted = false;

function random(min, max) {
  return Math.random() * (max - min) + min;
}

function resizeScene() {
  width = window.innerWidth;
  height = window.innerHeight;
  dpr = Math.min(window.devicePixelRatio || 1, 2);

  [starCanvas, meteorCanvas].forEach((canvas) => {
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
  });

  starCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  meteorCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

  buildStars();
}

function buildStars() {
  stars.length = 0;

  for (let i = 0; i < STAR_COUNT; i += 1) {
    const band = Math.random();
    const yBias = band < 0.82 ? Math.pow(Math.random(), 1.55) : Math.random();

    stars.push({
      x: Math.random() * width,
      y: yBias * height * 0.8,
      r: random(0.45, 2.05),
      alpha: random(0.24, 1),
      twinkleSpeed: random(0.35, 1.15),
      twinkleOffset: random(0, Math.PI * 2),
      drift: random(-0.015, 0.015)
    });
  }
}

function drawStars(time) {
  starCtx.clearRect(0, 0, width, height);

  for (const star of stars) {
    const flicker = 0.56 + Math.sin(time * star.twinkleSpeed + star.twinkleOffset) * 0.28;
    const alpha = Math.max(0.08, Math.min(1, star.alpha * flicker));

    star.x += star.drift;
    if (star.x < -2) star.x = width + 2;
    if (star.x > width + 2) star.x = -2;

    starCtx.beginPath();
    starCtx.fillStyle = `rgba(255,255,255,${alpha})`;
    starCtx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    starCtx.fill();

    if (star.r > 1.35 && alpha > 0.55) {
      starCtx.strokeStyle = `rgba(255,255,255,${alpha * 0.16})`;
      starCtx.lineWidth = 1;
      starCtx.beginPath();
      starCtx.moveTo(star.x - star.r * 3, star.y);
      starCtx.lineTo(star.x + star.r * 3, star.y);
      starCtx.moveTo(star.x, star.y - star.r * 3);
      starCtx.lineTo(star.x, star.y + star.r * 3);
      starCtx.stroke();
    }
  }
}

function spawnMeteor() {
  if (meteors.length >= METEOR_LIMIT) return;

  const startX = random(width * 0.88, width * 1.16);
  const startY = random(-height * 0.08, height * 0.25);
  const vx = -random(760, 1040);
  const vy = random(300, 470);

  meteors.push({
    x: startX,
    y: startY,
    vx,
    vy,
    length: random(100, 170),
    width: random(1.3, 2.2),
    life: 0,
    ttl: random(0.9, 1.35),
    alpha: random(0.76, 1)
  });
}

function drawMeteors(delta) {
  meteorCtx.clearRect(0, 0, width, height);

  meteorCooldown -= delta;
  if (meteorCooldown <= 0) {
    spawnMeteor();
    meteorCooldown = random(1.9, 4.3);
  }

  for (let i = meteors.length - 1; i >= 0; i -= 1) {
    const meteor = meteors[i];
    meteor.life += delta;
    meteor.x += meteor.vx * delta;
    meteor.y += meteor.vy * delta;

    const progress = meteor.life / meteor.ttl;
    const fade = Math.max(0, 1 - progress);

    const speed = Math.hypot(meteor.vx, meteor.vy);
    const nx = meteor.vx / speed;
    const ny = meteor.vy / speed;
    const tailX = meteor.x - nx * meteor.length;
    const tailY = meteor.y - ny * meteor.length;

    const gradient = meteorCtx.createLinearGradient(meteor.x, meteor.y, tailX, tailY);
    gradient.addColorStop(0, `rgba(255,255,255,${meteor.alpha * fade})`);
    gradient.addColorStop(0.18, `rgba(220,235,255,${meteor.alpha * fade * 0.72})`);
    gradient.addColorStop(1, "rgba(255,255,255,0)");

    meteorCtx.strokeStyle = gradient;
    meteorCtx.lineWidth = meteor.width;
    meteorCtx.beginPath();
    meteorCtx.moveTo(meteor.x, meteor.y);
    meteorCtx.lineTo(tailX, tailY);
    meteorCtx.stroke();

    meteorCtx.fillStyle = `rgba(255,255,255,${meteor.alpha * fade})`;
    meteorCtx.beginPath();
    meteorCtx.arc(meteor.x, meteor.y, meteor.width * 1.25, 0, Math.PI * 2);
    meteorCtx.fill();

    const outside =
      meteor.x < -meteor.length * 1.5 ||
      meteor.y > height * 0.92 ||
      meteor.y < -meteor.length * 1.2;

    if (progress >= 1 || outside) {
      meteors.splice(i, 1);
    }
  }
}

function showNextLine() {
  whisper.textContent = lines[lineIndex];
  lineIndex = (lineIndex + 1) % lines.length;

  whisper.animate(
    [
      { opacity: 0, transform: "translateX(-50%) translateY(10px)", filter: "blur(8px)" },
      { opacity: 1, transform: "translateX(-50%) translateY(0)", filter: "blur(0px)", offset: 0.24 },
      { opacity: 1, transform: "translateX(-50%) translateY(0)", filter: "blur(0px)", offset: 0.72 },
      { opacity: 0, transform: "translateX(-50%) translateY(-8px)", filter: "blur(8px)" }
    ],
    {
      duration: 7200,
      easing: "ease-out",
      fill: "forwards"
    }
  );
}

function startWhisperLoop() {
  showNextLine();
  clearInterval(whisperTimer);
  whisperTimer = setInterval(showNextLine, 7200);
}

async function startExperience() {
  if (experienceStarted) return;
  experienceStarted = true;

  audioHint.classList.add("hidden");
  startWhisperLoop();

  if (bgm) {
    bgm.volume = 0.34;

    try {
      await bgm.play();
    } catch (error) {
      // Ignore autoplay failure after user gesture.
    }
  }
}

function animationFrame(now) {
  const time = now * 0.001;
  const delta = Math.min(0.033, (now - lastTime) * 0.001 || 0.016);
  lastTime = now;

  drawStars(time);
  drawMeteors(delta);

  requestAnimationFrame(animationFrame);
}

window.addEventListener("resize", resizeScene);
window.addEventListener("pointerdown", startExperience);
window.addEventListener("keydown", startExperience);
audioHint.addEventListener("click", startExperience);

document.addEventListener("visibilitychange", () => {
  if (!document.hidden && experienceStarted && bgm && bgm.paused) {
    bgm.play().catch(() => {});
  }
});

resizeScene();
requestAnimationFrame(animationFrame);