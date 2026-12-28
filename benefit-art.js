// Static artwork. Each panel is painted once as it approaches the viewport.
(() => {
    function paint(canvas, index) {
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const w = canvas.width = 720, h = canvas.height = 648;
        let seed = 391 + index;
        const rand = () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296;
        function glow(x,y,r,color) {
            const g = ctx.createRadialGradient(x,y,0,x,y,r);
            g.addColorStop(0,color);
            g.addColorStop(1,'transparent');
            ctx.fillStyle = g;
            ctx.fillRect(x-r,y-r,2*r,2*r);
        }
        ctx.fillStyle = '#09090a';
        ctx.fillRect(0,0,w,h);
        glow(w/2,80,480,'#34414a');
        for (let n=0;n<520;n++) {
            ctx.fillStyle = 'rgba(255,255,255,' + rand()*.5 + ')';
            const s = .4+rand()*1.7;
            ctx.fillRect(rand()*w,rand()*430,s,s);
        }
        const orbits = [[342,346,290],null,[570,135,212],[160,230,202],null,[365,320,273]];
        if (orbits[index]) {
            const [x,y,r] = orbits[index];
            ctx.save();
            ctx.shadowColor = '#ff300a';
            ctx.shadowBlur = 32;
            ctx.beginPath();
            ctx.arc(x,y,r,0,Math.PI*2);
            const shade = ctx.createRadialGradient(x,y,0,x,y,r);
            shade.addColorStop(0,'#090809');
            shade.addColorStop(.8,'#110e0e');
            shade.addColorStop(.985,'#38241e');
            shade.addColorStop(1,'#ed4b23');
            ctx.fillStyle=shade;
            ctx.fill();
            ctx.restore();
            glow(x,y-r,130,'#ffb38088');
            glow(x,y-r,32,'#fffada');
        }
        const beams = [[],[90,360,630],[535],[177,576],[263,360,457],[]];
        for (const x of beams[index]) {
            ctx.save();
            ctx.translate(x,180);
            ctx.scale(1,8);
            glow(0,0,62,'#fe1b0059');
            glow(0,0,12,'#ff000075');
            ctx.restore();
            ctx.fillStyle='#ff6146';
            ctx.fillRect(x,0,1.6,492);
        }
        glow(365,462,408,'#ff1800c0');
        const horizon = 482;
        for (let y=horizon;y<h;y++) {
            ctx.fillStyle='#12090a';
            ctx.fillRect(0,y,w,1);
            for (let n=0;n<45;n++) {
                const x = rand()*w;
                ctx.fillStyle='rgba(255,56,17,'+rand()*.45*Math.exp(-Math.abs(x-355)/90)+')';
                ctx.fillRect(x,y,rand()*40,1);
            }
        }
        // Layered ridgelines with smaller, rougher details toward the viewer.
        for (let layer=0;layer<5;layer++) {
            const offsets = Array.from({length:9},()=>rand()*6.28);
            for(let x=0;x<w;x++){
                const v = Math.abs(x/w-.5)*2;
                let ridge = 0;
                for(let i=0;i<9;i++) ridge += Math.sin(offsets[i]+x*.012*2**i)*.59**i;
                const y = horizon+layer*27 + (ridge*29-130)*v**1.8;
                ctx.fillStyle=['#76231b','#4b1813','#2a1010','#190b0b','#0a0808'][layer];
                ctx.fillRect(x,y,1,h-y);
                ctx.fillStyle='rgba(255,80,54,'+rand()*.35+')';
                ctx.fillRect(x,y,1,1+rand()*3);
            }
        }
        const image=ctx.getImageData(0,0,w,h);
        for(let i=0;i<image.data.length;i+=4){
            const grain = (rand()-.5)*19;
            for(let j=0;j<3;j++) image.data[i+j]+=grain;
        }
        ctx.putImageData(image,0,0);
    }
    const panels = [...document.querySelectorAll('.benefit-art canvas')];
    const observer = new IntersectionObserver(entries => {
        for(const entry of entries) {
            if (!entry.isIntersecting) continue;
            observer.unobserve(entry.target);
            paint(entry.target,panels.indexOf(entry.target));
        }
    }, {rootMargin:'500px'});
    panels.forEach(canvas=>observer.observe(canvas));
})();
