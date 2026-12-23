/* Все личные данные и тексты редактируются здесь. */
const CONFIG = {
  name: 'Анастасия',
  from: 'Твоё имя',
  startDate: '2020-06-15T00:00:00', // замени датой начала ваших отношений
  timeline: [
    { date: 'День, который всё изменил', text: 'День, когда я встретил тебя — и мир стал немного добрее.' },
    { date: 'Наш первый разговор', text: 'Я ещё не знал, сколько всего нам предстоит сказать друг другу.' },
    { date: 'Первая встреча', text: 'Время будто замедлилось, а обычный день стал особенным.' },
    { date: 'Первое «люблю»', text: 'Слова, в которых оказалось больше правды, чем я мог объяснить.' },
    { date: 'Наша свадьба', text: 'День, когда я выбрал тебя — и продолжаю выбирать каждый день.' },
    { date: 'Сегодня и всегда', text: 'Самая красивая часть нашей истории всё ещё впереди.' }
  ],
  confession: 'Ты — то, о чём я не смел мечтать. Ты — мой дом, моё утро, мой тихий вечер. Каждый день рядом с тобой — подарок. Спасибо, что выбрала меня.',
  secretLetter: 'Моя родная,\\n\\nЕсли ты читаешь эти строки, значит, нашла маленький секрет. Я хочу, чтобы ты знала: даже в самые обычные дни я благодарен за то, что мы есть друг у друга. Мне хочется быть рядом, держать тебя за руку, смеяться с тобой и вместе встречать всё, что приготовит жизнь.\\n\\nЯ люблю тебя — не только в большие моменты, но и в самой простой повседневности.\\n\\nНавсегда твой.',
  promises: ['Всегда быть рядом', 'Слышать и беречь', 'Выбирать нас каждый день']
};

(() => {
  'use strict';
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = matchMedia('(pointer: coarse)').matches;
  const rand = (min, max) => Math.random() * (max - min) + min;
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

  // Общие сообщения показываются в интерфейсе, без alert/prompt.
  let toastTimer;
  function toast(message) {
    const node = $('#toast');
    node.textContent = message;
    node.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => node.classList.remove('show'), 3200);
  }

  // Разбиваем имя на буквы, чтобы создать мягкое поочерёдное появление.
  function setLetterText(node, text, delay = 80) {
    node.textContent = '';
    [...text].forEach((letter, i) => {
      const span = document.createElement('span');
      span.textContent = letter === ' ' ? '\u00a0' : letter;
      span.style.animationDelay = `${i * delay}ms`;
      node.append(span);
    });
  }
  setLetterText($('#hero-title'), CONFIG.name, 85);
  $('#confession-name').textContent = CONFIG.name;
  $('#footer-initials').textContent = `${[...CONFIG.name][0] || ''} · ${[...CONFIG.from][0] || ''}`;
  $('#year').textContent = new Date().getFullYear();

  // Reveal один раз: наблюдатель удаляет уже показанные элементы.
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.18 });
  $$('.reveal').forEach(el => revealObserver.observe(el));

  // Таймлайн создаётся из CONFIG, а SVG-линия прорисовывается по скроллу.
  const timelineItems = $('#timeline-items');
  CONFIG.timeline.forEach((item, index) => {
    const article = document.createElement('article');
    article.className = 'timeline-item reveal';
    article.style.transitionDelay = `${index * 70}ms`;
    const date = document.createElement('span');
    date.className = 'timeline-date';
    date.textContent = item.date;
    const heading = document.createElement('h3');
    heading.textContent = item.text.split(/[.!?]/)[0];
    const description = document.createElement('p');
    description.textContent = item.text;
    article.append(date, heading, description);
    timelineItems.append(article);
    revealObserver.observe(article);
  });
  const timelineProgress = $('.timeline-progress');
  const timelinePathLength = timelineProgress.getTotalLength();
  timelineProgress.style.strokeDasharray = `${timelinePathLength}`;
  timelineProgress.style.strokeDashoffset = `${timelinePathLength}`;

  // Декоративные точки сердца на фоне второго акта.
  const heart = $('.constellation-heart');
  for (let i = 0; i < 75; i++) {
    const t = Math.PI * 2 * i / 75;
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = 13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t);
    const dot = document.createElement('span');
    dot.style.left = `${50 + x * 1.15}%`;
    dot.style.top = `${50 - y * 1.15}%`;
    dot.style.opacity = `${rand(.15,.7)}`;
    dot.style.transform = `scale(${rand(.5,1.5)})`;
    heart.append(dot);
  }

  // Универсальная настройка canvas с учётом Retina и изменения размеров.
  function setupCanvas(canvas) {
    const ctx = canvas.getContext('2d');
    let width = 0, height = 0, dpr = 1;
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });
    return { ctx, get width() { return width; }, get height() { return height; }, resize };
  }

  // Звёздное поле: мерцание и спокойный дрейф, пауза при скрытой вкладке.
  const starCanvas = setupCanvas($('#stars'));
  const stars = [];
  function seedStars() {
    stars.length = 0;
    const count = Math.min(reducedMotion ? 45 : 150, Math.round(starCanvas.width * starCanvas.height / 9500));
    for (let i = 0; i < count; i++) stars.push({
      x: rand(0, starCanvas.width), y: rand(0, starCanvas.height),
      r: rand(.35, 1.5), phase: rand(0, Math.PI*2), speed: rand(.25, 1.2),
      drift: rand(-.08, .08), gold: Math.random() > .83
    });
  }
  seedStars();
  let lastTime = 0, scrollY = window.scrollY, rafPending = false;
  function drawStars(time, dt) {
    const { ctx, width, height } = starCanvas;
    ctx.clearRect(0, 0, width, height);
    stars.forEach(s => {
      s.phase += dt * .001 * s.speed;
      s.y += s.drift * dt * .02;
      if (s.y < -3) s.y = height + 3;
      if (s.y > height + 3) s.y = -3;
      const alpha = .2 + (Math.sin(s.phase) + 1) * .32;
      ctx.beginPath();
      ctx.fillStyle = s.gold ? `rgba(245,201,122,${alpha})` : `rgba(220,239,255,${alpha})`;
      ctx.arc(s.x, s.y - scrollY * .035, s.r, 0, Math.PI*2);
      ctx.fill();
    });
  }

  // Море: синусоидальные волны, световые лучи и пузырьки.
  const oceanCanvas = setupCanvas($('#ocean-canvas'));
  const bubbles = Array.from({ length: isTouch ? 18 : 34 }, () => ({
    x: rand(0, oceanCanvas.width || innerWidth), y: rand(0, oceanCanvas.height || innerHeight),
    r: rand(1, 4), speed: rand(10, 30), phase: rand(0, 7)
  }));
  const fish = [];
  function drawOcean(time, dt) {
    const { ctx, width: w, height: h } = oceanCanvas;
    ctx.clearRect(0, 0, w, h);
    // Световые конусы сверху.
    for (let i = 0; i < 5; i++) {
      const x = w * (.12 + i * .19) + Math.sin(time*.0002 + i) * 35;
      const grad = ctx.createLinearGradient(x, 0, x + 80, h*.8);
      grad.addColorStop(0, 'rgba(94,234,212,.075)');
      grad.addColorStop(1, 'rgba(94,234,212,0)');
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.moveTo(x-25, 0); ctx.lineTo(x+45, 0); ctx.lineTo(x+180, h*.82); ctx.closePath(); ctx.fill();
    }
    // Три слоя полупрозрачных волн.
    for (let layer = 0; layer < 3; layer++) {
      const base = h * (.63 + layer*.095);
      ctx.beginPath(); ctx.moveTo(0, h);
      for (let x = 0; x <= w + 5; x += 5) {
        const y = base + Math.sin(x*.008 + time*.00055 + layer*1.6)*12 + Math.sin(x*.018 - time*.00032)*5;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w,h); ctx.closePath();
      ctx.fillStyle = `rgba(${layer===0?'94,234,212':'56,189,248'},${.045 + layer*.025})`; ctx.fill();
    }
    bubbles.forEach(b => {
      b.y -= b.speed * dt / 1000;
      b.x += Math.sin(time*.001 + b.phase) * dt * .012;
      if (b.y < -10) { b.y = h + rand(0,80); b.x = rand(0,w); }
      ctx.beginPath(); ctx.arc(b.x,b.y,b.r,0,Math.PI*2);
      ctx.strokeStyle = 'rgba(190,250,255,.3)'; ctx.lineWidth = 1; ctx.stroke();
    });
    // Рисунки становятся маленькими морскими обитателями.
    fish.forEach(f => {
      const age = Math.min(1, (time - f.born) / 500);
      const x = f.x + f.direction * f.speed * (time - f.born) / 1000;
      if (x < -f.w-20 || x > w+f.w+20) f.direction *= -1;
      const xx = clamp(x, -f.w, w+f.w);
      const yy = f.y + Math.sin(time*.0015 + f.phase)*f.float;
      ctx.save();
      ctx.globalAlpha = age;
      ctx.translate(xx, yy);
      ctx.scale(f.direction, 1);
      const breathe = 1 + Math.sin(time*.002 + f.phase)*.025;
      ctx.scale(breathe, breathe);
      ctx.shadowColor = 'rgba(94,234,212,.28)'; ctx.shadowBlur = 12;
      ctx.drawImage(f.canvas, -f.w/2, -f.h/2, f.w, f.h);
      ctx.restore();
    });
  }

  // Подготовка рисунка: уменьшаем большие файлы и делаем светлый фон прозрачным.
  const fileInput = $('#fish-file'), previewCanvas = $('#preview-canvas');
  const previewCtx = previewCanvas.getContext('2d', { willReadFrequently: true });
  const thresholdInput = $('#threshold');
  let originalImageData = null, processedCanvas = null;
  function processDrawing() {
    if (!originalImageData) return;
    const { width, height, data } = originalImageData;
    const image = new ImageData(new Uint8ClampedArray(data), width, height);
    const threshold = Number(thresholdInput.value);
    for (let i = 0; i < image.data.length; i += 4) {
      const luminance = .299*image.data[i] + .587*image.data[i+1] + .114*image.data[i+2];
      // Светлая бумага становится прозрачной; тёмные линии рисунка сохраняются.
      const alpha = clamp((threshold - luminance) * 8, 0, 255);
      image.data[i+3] = Math.min(image.data[i+3], alpha);
    }
    previewCtx.clearRect(0,0,previewCanvas.width,previewCanvas.height);
    previewCtx.putImageData(image,0,0);
    processedCanvas = document.createElement('canvas');
    processedCanvas.width = width; processedCanvas.height = height;
    processedCanvas.getContext('2d').putImageData(image,0,0);
  }
  function loadDrawing(file) {
    if (!file || !file.type.startsWith('image/')) {
      toast('Выбери изображение в формате JPG, PNG или WebP.');
      return;
    }
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      const scale = Math.min(1, 1000 / Math.max(image.naturalWidth, image.naturalHeight));
      const w = Math.max(1, Math.round(image.naturalWidth * scale));
      const h = Math.max(1, Math.round(image.naturalHeight * scale));
      const temp = document.createElement('canvas'); temp.width = w; temp.height = h;
      const tempCtx = temp.getContext('2d', { willReadFrequently: true });
      tempCtx.drawImage(image,0,0,w,h);
      try {
        originalImageData = tempCtx.getImageData(0,0,w,h);
        previewCanvas.width = w; previewCanvas.height = h;
        $('#preview-wrap').hidden = false;
        $('#upload-label').textContent = file.name;
        $('#fish-status').textContent = '';
        processDrawing();
      } catch {
        $('#fish-status').textContent = 'Не удалось обработать файл. Попробуй сохранить рисунок и загрузить его снова.';
      } finally { URL.revokeObjectURL(url); }
    };
    image.onerror = () => { URL.revokeObjectURL(url); toast('Не удалось открыть изображение. Попробуй другой файл.'); };
    image.src = url;
  }
  fileInput.addEventListener('change', () => loadDrawing(fileInput.files[0]));
  thresholdInput.addEventListener('input', () => {
    $('#threshold-value').value = thresholdInput.value;
    processDrawing();
  });
  const dropZone = $('#drop-zone');
  ['dragenter','dragover'].forEach(eventName => dropZone.addEventListener(eventName, e => {
    e.preventDefault(); dropZone.classList.add('dragging');
  }));
  ['dragleave','drop'].forEach(eventName => dropZone.addEventListener(eventName, e => {
    e.preventDefault(); dropZone.classList.remove('dragging');
  }));
  dropZone.addEventListener('drop', e => loadDrawing(e.dataTransfer.files[0]));
  $('#add-fish').addEventListener('click', () => {
    if (!processedCanvas) { $('#fish-status').textContent = 'Сначала выбери рисунок.'; return; }
    const maxW = Math.min(150, oceanCanvas.width * .25);
    const ratio = processedCanvas.height / processedCanvas.width;
    const w = Math.max(40, maxW), h = Math.max(25, w*ratio);
    fish.push({ canvas: processedCanvas, w, h, x: rand(w,oceanCanvas.width-w), y: rand(oceanCanvas.height*.2,oceanCanvas.height*.75), born: performance.now(), speed: rand(15,35), direction: Math.random()>.5?1:-1, phase: rand(0,7), float: rand(5,16) });
    $('#fish-status').textContent = 'Твоя рыбка отправилась плавать ♥';
  });
  $('#clear-fish').addEventListener('click', () => {
    fish.length = 0; processedCanvas = null; originalImageData = null;
    $('#preview-wrap').hidden = true; fileInput.value = '';
    $('#fish-status').textContent = 'Море снова чистое. Можно запустить новых рыбок.';
  });

  // Признание печатается только когда секция становится видимой.
  let confessionStarted = false;
  const confessionText = $('#confession-text');
  const confessionObserver = new IntersectionObserver(entries => {
    if (!entries.some(e => e.isIntersecting) || confessionStarted) return;
    confessionStarted = true;
    confessionText.classList.add('type-cursor');
    if (reducedMotion) {
      confessionText.textContent = CONFIG.confession;
      finishConfession();
      return;
    }
    let i = 0;
    const type = () => {
      if (document.hidden) { setTimeout(type, 250); return; }
      confessionText.textContent = CONFIG.confession.slice(0, i++);
      if (i <= CONFIG.confession.length) setTimeout(type, /[,.!?]/.test(CONFIG.confession[i-2] || '') ? 360 : 42);
      else finishConfession();
    };
    type();
  }, { threshold: .35 });
  confessionObserver.observe($('#confession'));
  function finishConfession() {
    confessionText.classList.remove('type-cursor');
    $('#signature').textContent = `Ты — лучшее, что случилось со мной. Навсегда твой, ${CONFIG.from}.`;
    setTimeout(() => $('#signature').classList.add('visible'), 650);
    CONFIG.promises.forEach((promise, i) => {
      const tag = document.createElement('span');
      tag.className = 'promise';
      tag.textContent = promise;
      tag.style.transitionDelay = `${i*120}ms`;
      $('#promises').append(tag);
    });
  }

  // Финальный заголовок и счётчик времени отношений.
  setLetterText($('#final-title'), `Я люблю тебя, ${CONFIG.name}`, 45);
  function updateCounter() {
    const start = new Date(CONFIG.startDate).getTime();
    if (!Number.isFinite(start) || start > Date.now()) {
      $('#days').textContent = '—'; $('#hours').textContent = '—'; $('#minutes').textContent = '—'; $('#seconds').textContent = '—';
      return;
    }
    let seconds = Math.floor((Date.now() - start) / 1000);
    const days = Math.floor(seconds / 86400); seconds %= 86400;
    const hours = Math.floor(seconds / 3600); seconds %= 3600;
    const minutes = Math.floor(seconds / 60); seconds %= 60;
    $('#days').textContent = days.toLocaleString('ru-RU');
    $('#hours').textContent = String(hours).padStart(2,'0');
    $('#minutes').textContent = String(minutes).padStart(2,'0');
    $('#seconds').textContent = String(seconds).padStart(2,'0');
  }
  updateCounter();
  setInterval(() => { if (!document.hidden) updateCounter(); }, 1000);

  // Финальный салют: частицы с затуханием, гравитацией и цветными искрами.
  const fireworkCanvas = setupCanvas($('#fireworks'));
  const sparks = [];
  function burst(x, y) {
    const colors = ['#f5c97a','#ff6b8a','#fda4af','#5eead4','#38bdf8','#ffffff'];
    const count = isTouch ? 75 : 145;
    for (let i=0;i<count;i++) {
      const angle = Math.PI*2*i/count + rand(-.08,.08), speed = rand(50,260);
      sparks.push({ x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,life:rand(.8,1.7),max:1.7,size:rand(1,3),color:colors[Math.floor(Math.random()*colors.length)],spin:rand(-5,5),angle:rand(0,7) });
    }
  }
  $('#firework-button').addEventListener('click', () => {
    burst(fireworkCanvas.width*.5, fireworkCanvas.height*.48);
    setTimeout(() => burst(rand(fireworkCanvas.width*.2,fireworkCanvas.width*.8),rand(fireworkCanvas.height*.2,fireworkCanvas.height*.65)), 260);
  });
  function drawFireworks(dt) {
    const {ctx,width,height} = fireworkCanvas;
    ctx.clearRect(0,0,width,height);
    for (let i=sparks.length-1;i>=0;i--) {
      const p=sparks[i];
      p.life -= dt/1000;
      if (p.life<=0) { sparks.splice(i,1); continue; }
      p.vy += 90*dt/1000; p.x += p.vx*dt/1000; p.y += p.vy*dt/1000;
      p.vx *= .994; p.vy *= .994; p.angle += p.spin*dt/1000;
      ctx.globalAlpha = clamp(p.life/p.max,0,1);
      ctx.fillStyle = p.color; ctx.shadowColor=p.color; ctx.shadowBlur=10;
      ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);
      ctx.fillRect(-p.size/2,-p.size/2,p.size,p.size*1.8);ctx.restore();
    }
    ctx.globalAlpha=1;ctx.shadowBlur=0;
  }

  // Секретное письмо: нативный dialog поддерживает Escape и доступность.
  $('#letter-body').textContent = CONFIG.secretLetter;
  const modal = $('#letter-modal');
  $('#secret-open').addEventListener('click', () => modal.showModal());
  $('#secret-close').addEventListener('click', () => modal.close());
  modal.addEventListener('click', e => { if (e.target === modal) modal.close(); });

  // Кастомный курсор и магнитные кнопки — только для устройств с мышью.
  if (!isTouch && !reducedMotion) {
    const cursor = $('.cursor-glow');
    let mx = innerWidth/2, my = innerHeight/2, cx = mx, cy = my;
    window.addEventListener('pointermove', e => { mx=e.clientX;my=e.clientY; }, { passive:true });
    function moveCursor() {
      cx += (mx-cx)*.18; cy += (my-cy)*.18;
      cursor.style.transform = `translate(${cx}px,${cy}px) translate(-50%,-50%)`;
      requestAnimationFrame(moveCursor);
    }
    moveCursor();
    $$('.magnetic').forEach(button => {
      button.addEventListener('pointermove', e => {
        const r=button.getBoundingClientRect();
        button.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.12}px,${(e.clientY-r.top-r.height/2)*.12}px)`;
      });
      button.addEventListener('pointerleave', () => { button.style.transform=''; });
    });
  }

  // Скролл, прогресс и параллакс объединены в одном requestAnimationFrame.
  window.addEventListener('scroll', () => {
    scrollY = window.scrollY;
    if (!rafPending) {
      rafPending = true;
      requestAnimationFrame(() => {
        const maxScroll = document.documentElement.scrollHeight - innerHeight;
        $('.scroll-progress').style.width = `${maxScroll > 0 ? scrollY/maxScroll*100 : 0}%`;
        const rect = $('.timeline').getBoundingClientRect();
        const progress = clamp((innerHeight*.8 - rect.top)/(rect.height + innerHeight*.1),0,1);
        timelineProgress.style.strokeDashoffset = `${timelinePathLength*(1-progress)}`;
        rafPending = false;
      });
    }
  }, { passive:true });

  // Единый цикл анимации использует deltaTime и не работает в скрытой вкладке.
  function animate(time) {
    requestAnimationFrame(animate);
    if (document.hidden) { lastTime = time; return; }
    const dt = Math.min(40, lastTime ? time-lastTime : 16);
    lastTime = time;
    if (!reducedMotion) drawStars(time,dt);
    else { starCanvas.ctx.clearRect(0,0,starCanvas.width,starCanvas.height); drawStars(time,0); }
    drawOcean(time, reducedMotion ? 0 : dt);
    drawFireworks(reducedMotion ? 0 : dt);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) lastTime = performance.now(); });
  window.addEventListener('resize', () => {
    seedStars();
    bubbles.forEach(b => { b.x=clamp(b.x,0,oceanCanvas.width); b.y=clamp(b.y,0,oceanCanvas.height); });
  }, { passive:true });
  requestAnimationFrame(animate);
})(); 
