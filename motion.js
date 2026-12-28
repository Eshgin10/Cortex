(() => {
    const scene = document.querySelector('.scene');
    const logo = scene.querySelector('.monogram');
    const control = scene.querySelector('button');
    const field = document.querySelector('#field');
    const ctx = field.getContext('2d');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const desktop = matchMedia('(hover:hover) and (pointer:fine)');
    const active = new Set();
    const seen = new WeakSet();
    let enabled = false, frame = 0, last = 0, time = 0;
    let x = 0, y = 0, targetX = 0, targetY = 0;
    const ease = 'cubic-bezier(.16,1,.3,1)';

    function animate(el, frames, duration, delay = 0) {
        if (!enabled) return;
        const animation = el.animate(frames, {duration, delay, easing:ease, fill:'backwards'});
        active.add(animation);
        animation.onfinish = animation.oncancel = () => active.delete(animation);
    }
    function rise(el, delay = 0) {
        animate(el, [{opacity:0, transform:'translateY(22px)'}, {opacity:1,transform:'none'}], 660, delay);
    }

    // Separate the two rings so each highlight travels its own perimeter.
    const mark = logo.querySelector('path');
    const rings = mark.getAttribute('d').match(/M[^Z]+Z/g).map((d,i) => {
        const ring = mark.cloneNode();
        ring.setAttribute('d', d);
        ring.setAttribute('pathLength', '1');
        const highlight = ring.cloneNode();
        highlight.setAttribute('class', i ? 'trace inner' : 'trace');
        logo.append(ring, highlight);
        return ring;
    });
    mark.remove();

    // Project successive rows of a moving mesh toward the viewer.
    const accent = getComputedStyle(scene).getPropertyValue('--red').trim();
    const sparks = Array.from({length:54}, () => [Math.random(), Math.random(), Math.random()]);
    function sizeField() {
        const ratio = Math.min(1.5, devicePixelRatio);
        field.width = Math.round(scene.clientWidth * ratio);
        field.height = Math.round(scene.clientHeight * ratio);
        ctx.setTransform(field.width/600, 0, 0, field.height/600, 0, 0);
    }
    new ResizeObserver(sizeField).observe(scene);
    scene.addEventListener('pointermove', event => {
        if (!enabled || !desktop.matches) return;
        const bounds = scene.getBoundingClientRect();
        targetX = (event.clientX - bounds.left) / bounds.width - .5;
        targetY = (event.clientY - bounds.top) / bounds.height - .5;
    });
    scene.addEventListener('pointerleave', () => {targetX = targetY = 0});
    function render(now) {
        frame = requestAnimationFrame(render);
        if (now - last < 1000/32) return;
        time += Math.min(60, now-last)/1000;
        last = now;
        x += (targetX-x)*.12;
        y += (targetY-y)*.12;
        logo.style.transform = 'perspective(700px) translate(' + (x*30) + 'px,' +
            (y*26 + 5*Math.sin(time*1.25)) + 'px) rotateY(' + x*32 + 'deg) rotateX(' + -y*32 + 'deg)';
        ctx.clearRect(0,0,600,600);
        ctx.lineWidth = .85;
        for (let row=0; row<26; row++) {
            const depth = (row + (time*.95)%1)/26;
            const phase = depth*6 - time*.6;
            ctx.globalAlpha = Math.sin(depth*Math.PI) * .55;
            ctx.strokeStyle = accent;
            ctx.beginPath();
            for (let u=-4; u<=604; u+=4) {
                const v = (u-300)/300 - x*.18;
                const wave = 18*Math.sin(v*5 + phase) + 10*Math.cos(8*v-phase*1.4);
                const height = 472 + depth*164 - 108*v*v + wave + y*18;
                ctx.lineTo(u,height);
            }
            ctx.stroke();
        }
        ctx.fillStyle = '#fff';
        for(const [a,b,c] of sparks) {
            const life = (b+time*(.035+c*.055))%1;
            ctx.globalAlpha = Math.sin(life*Math.PI)*(.25+.7*c);
            ctx.fillRect(a*600 + 14*Math.sin(time*.7+b*30)+x*35*c, (1-life)*600, 1+c, 1+2*c);
        }
        ctx.globalAlpha = 1;
    }
    function schedule() {
        cancelAnimationFrame(frame);
        if (enabled && !document.hidden && scene.classList.contains('running')) {
            last = performance.now();
            frame = requestAnimationFrame(render);
        }
    }
    document.addEventListener('visibilitychange', schedule);

    function enter(el) {
        if (seen.has(el) || !enabled) return;
        seen.add(el);
        if (el === scene) {
            rings.forEach((ring,i) => animate(ring, [
                {strokeDasharray:'1',strokeDashoffset:1,fillOpacity:0,transform:'scale(.76) rotate(-18deg)'},
                {strokeDasharray:'1',strokeDashoffset:0,fillOpacity:1,transform:'none'}
            ], 1650, i*160));
        } else if (el.matches('.visual')) {
            const widget = el.querySelector('.widget');
            animate(widget, [{clipPath:'inset(48% 50%)'},{clipPath:'inset(48% 0)'},{clipPath:'inset(0)'}], 850);
            widget.querySelectorAll('span,strong').forEach((item,i) => rise(item,330+i*165));
            const code = widget.querySelector('code');
            if (code) animate(code,[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}],1050,390);
            widget.querySelectorAll('i').forEach((bar,i) =>
                animate(bar,[{scale:'1 0'},{scale:'1 1'}],500,300+i*28));
        } else if (el.matches('.footer-hero')) {
            animate(el,[{clipPath:'inset(100% 0 0)',letterSpacing:'.03em'},{clipPath:'inset(0)',letterSpacing:'-.07em'}],1100);
        } else if (el.matches('.intro')) {
            el.querySelectorAll('.tag,h1>span,p,.hero-actions').forEach((child,i)=>rise(child,i*75));
        } else rise(el);
    }
    const observer = new IntersectionObserver(entries => {
        for (const {target, isIntersecting} of entries) {
            target.classList.toggle('running',isIntersecting);
            if (isIntersecting) enter(target);
            if (target === scene) schedule();
        }
    }, {threshold:0});
    document.querySelectorAll('.scene,.intro,.visual,.copy,section h2,.footer-hero').forEach(el=>observer.observe(el));
    document.querySelectorAll('.bars i,.widget span em').forEach((el,i) =>
        el.style.setProperty('--lag', -(i*.37%3)+'s'));
    document.querySelectorAll('.lang-btn,.toggle-btn,.faq-question').forEach(btn =>
        btn.addEventListener('click', () => {
            if (btn.matches('.toggle-btn')) document.querySelectorAll('.price').forEach(price => {
                price.style.display = 'inline-block';
                rise(price);
            });
            else if (btn.matches('.lang-btn')) rise(document.querySelector('.code-display pre'));
            else if (btn.getAttribute('aria-expanded') === 'true') rise(btn.nextElementSibling);
        }));

    function setMotion(value) {
        enabled = value;
        document.body.classList.toggle('moving',value);
        control.classList.toggle('play',!value);
        control.title = value ? 'Pause animations' : 'Play animations';
        control.setAttribute('aria-label',control.title);
        if (!value) {
            active.forEach(animation => animation.cancel());
            ctx.clearRect(0,0,600,600);
            logo.style.transform = '';
            x = y = targetX = targetY = 0;
        }
        schedule();
    }
    let paused = false;
    try { paused = localStorage.getItem('cortex-paused') === 'true'; } catch {}
    control.hidden = false;
    control.addEventListener('click', () => {
        setMotion(!enabled);
        paused = !enabled;
        try { localStorage.setItem('cortex-paused', String(paused)); } catch {}
    });
    reduced.addEventListener('change', () => setMotion(!reduced.matches && !paused));
    setMotion(!reduced.matches && !paused);
})();
