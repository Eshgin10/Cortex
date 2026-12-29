(() => {
    const scene = document.querySelector('.scene');
    const control = scene.querySelector('button');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const active = new Set();
    const seen = new WeakSet();
    let enabled = false;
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

    // Snap the tool tiles and wire bends to a grid anchored at the headline.
    const network = scene.querySelector('.network');
    const box = document.querySelector('.agent-box');
    const routes = network.querySelector('.routes');
    const nodes = [...network.querySelectorAll('.tool-node')];
    function drawNetwork() {
        const bounds = scene.getBoundingClientRect();
        const rect = box.getBoundingClientRect();
        const cx = bounds.width/2, cy = rect.top - bounds.top + rect.height/2;
        const unit = parseFloat(getComputedStyle(nodes[0]).width)/2;
        const mobile = matchMedia('(max-width:600px)').matches;
        const extent = Math.floor(cx/unit - 1.25);
        const outer = Math.min(15,extent);
        const inner = mobile ? outer : outer - (bounds.width < 1100 ? 2 : 3);
        const reach = mobile ? 5 : 4;
        network.style.setProperty('--cx', cx+'px');
        network.style.setProperty('--cy', cy+'px');
        routes.replaceChildren();
        function wire(d, delay, rail=false) {
            for(const type of [rail?'rail':'wire','pulse']) {
                const line = document.createElementNS('http://www.w3.org/2000/svg','path');
                line.setAttribute('d',d);
                line.setAttribute('pathLength','1');
                line.setAttribute('class',type);
                line.style.animationDelay = -delay+'s';
                routes.append(line);
            }
        }
        const edge = document.createElementNS('http://www.w3.org/2000/svg','rect');
        edge.setAttribute('x',rect.left-bounds.left);
        edge.setAttribute('y',rect.top-bounds.top);
        edge.setAttribute('width',rect.width);
        edge.setAttribute('height',rect.height);
        edge.setAttribute('class','pulse');
        edge.setAttribute('pathLength','1');
        routes.append(edge);
        nodes.forEach((node,i)=>{
            const dir = i<3 ? -1 : 1;
            const row = i%3-1;
            if (mobile && !row) return;
            const x = cx + dir*(row ? inner : outer)*unit;
            const y = cy + row*reach*unit;
            node.style.left = x+'px';
            node.style.top = y+'px';
            const port = cx+dir*rect.width/2;
            const endY = cy + row*rect.height*.34;
            const elbow = cx + dir*Math.ceil((rect.width/2 + Math.abs(x-cx))/(2*unit))*unit;
            wire('M'+x+' '+y+'H'+elbow+'V'+endY+'H'+port, i*.61);
            if (row && !mobile) {
                const bend = x + dir*2*unit;
                wire('M'+x+' '+y+'H'+bend+'V'+(y+row*2*unit)+'H'+(cx+dir*(inner-2)*unit),i*.88,true);
            }
        });
    }
    const layout = new ResizeObserver(drawNetwork);
    [scene,box,nodes[0]].forEach(el=>layout.observe(el));
    document.fonts.ready.then(drawNetwork);
    drawNetwork();

    function enter(el) {
        if (seen.has(el) || !enabled) return;
        seen.add(el);
        if (el === scene) return;
        if (el.matches('.visual')) {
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
            el.querySelectorAll('.tag,p,.hero-actions').forEach((child,i)=>rise(child,i*75));
        } else rise(el);
    }
    const observer = new IntersectionObserver(entries => {
        for (const {target, isIntersecting} of entries) {
            target.classList.toggle('running',isIntersecting);
            if (isIntersecting && !target.matches('.benefit-art')) enter(target);

        }
    }, {threshold:0});
    document.querySelectorAll('.scene,.intro,.visual,.copy,section h2,.footer-hero,.benefit-art').forEach(el=>observer.observe(el));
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
        }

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
