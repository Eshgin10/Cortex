// Reuse the hero's rendered terrain with a different camera crop for each panel.
(() => {
    const terrain = document.querySelector('#terrain');
    const crops = [
        [0, 115, 860, 774], [365, 75, 710, 639], [60, 10, 1020, 918],
        [0, 30, 1100, 990], [170, 140, 740, 666], [90, 40, 980, 882]
    ];
    function paint(canvas, index) {
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const article = canvas.closest('.insight-image');
        const w = canvas.width = 720, h = canvas.height = article ? 405 : 648;
        ctx.fillStyle = '#09090a';
        ctx.fillRect(0,0,w,h);
        ctx.save();
        if (index % 2) {
            ctx.translate(w,0);
            ctx.scale(-1,1);
        }
        ctx.globalAlpha = .56;
        ctx.drawImage(terrain, ...crops[index], 0,0,w,h);
        ctx.restore();

        function stroke(points, opacity, width = 1) {
            ctx.strokeStyle = 'rgba(255,20,10,' + opacity + ')';
            ctx.lineWidth = width;
            ctx.beginPath();
            for (const [x,y] of points) ctx.lineTo(x,y);
            ctx.stroke();
        }
        function node(x,y) {
            ctx.fillStyle = '#ff1000';
            ctx.fillRect(x-4,y-4,8,8);
            ctx.fillStyle = 'white';
            ctx.fillRect(x-1,y-1,2,2);
        }
        // Keep the grid aligned across both sections.
        ctx.fillStyle = '#ffffff10';
        for(let x=0;x<w;x+=72) ctx.fillRect(x,0,1,h);
        for(let y=0;y<h;y+=72) ctx.fillRect(0,y,w,1);
        ctx.globalCompositeOperation = 'screen';
        ctx.save();
        if (article && index === 4) {
            ctx.translate(0, 100);
            ctx.scale(1,1.15);
        }
        switch(index) {
            case 0: // Deployment trails
                for(let i=0;i<42;i++){
                    const x=(i*173)%900-90, y=(i*97)%540;
                    stroke([[x-270,y+148],[x,y]],.22+i%4*.13,i%7===0?3:1);
                    if(i%5===0) node(x,y);
                }
                break;
            case 1: // Falling contour lines
                for(let i=0;i<26;i++){
                    ctx.beginPath();
                    ctx.moveTo(0,28+i*12);
                    ctx.bezierCurveTo(270,270-i*10,450,-150+i*9,w,232+i*4);
                    ctx.strokeStyle = 'rgba(255,22,10,'+(.65-i*.019)+')';
                    ctx.lineWidth=1.6;
                    ctx.stroke();
                }
                break;
            case 2: // Rising columns
                for(let i=0;i<39;i++){
                    const x=i*19;
                    const top=238-4*i+58*Math.sin(i*.53)+28*Math.sin(i*12);
                    stroke([[x,520],[x,top]],.38,1.3);
                    stroke([[x,top+36],[x,top]],.68,3);
                    if(i%4===0) node(x,top);
                }
                break;
            case 3: // Nested outlines echo the angular Cortex mark
                for(let i=0;i<11;i++){
                    const r=248+i*13;
                    const ring=[];
                    for(let j=0;j<=6;j++){
                        const a=j*Math.PI/3;
                        ring.push([360+r*Math.sin(a),332-r*Math.cos(a)*.89]);
                    }
                    stroke(ring,i%4 === 0 ? .85 : .32,i%4===0?2:1);
                }
                break;
            case 4: // Voice waveform
                for(let i=0;i<101;i++){
                    const amp=9+Math.pow(Math.cos(i*.098),4)*65*Math.abs(Math.sin(i*1.63));
                    stroke([[i*7.2,101-amp],[i*7.2,101+amp]],.78,2.4);
                }
                break;
            case 5: // Connected routes
                for(let side=0;side<2;side++){
                    ctx.save();
                    if(side){ctx.translate(w,0);ctx.scale(-1,1)}
                    for(let i=0;i<9;i++){
                        const x=44+i*32, y=40+(i*53)%110;
                        stroke([[x,y],[x,y+40],[x+99,y+139],[x+99,450]],.64,1.8);
                        node(x,y);
                    }
                    ctx.restore();
                }
                break;
        }
        ctx.restore();
        ctx.globalCompositeOperation='source-over';
        const shade=ctx.createLinearGradient(0,0,0,h);
        shade.addColorStop(0,'#08060822');
        shade.addColorStop(.6,'#09060715');
        shade.addColorStop(1,article ? '#09090a88' : '#09090aee');
        ctx.fillStyle=shade;
        ctx.fillRect(0,0,w,h);
    }
    // A small fixed grain tile keeps texture stable while the background pans.
    const tile = document.createElement('canvas');
    tile.width = tile.height = 192;
    const grain = tile.getContext('2d');
    const pixels = grain.createImageData(192,192);
    for(let i=0;i<pixels.data.length;i+=4) {
        const value = Math.random() ** 3 * 182;
        pixels.data[i] = pixels.data[i+1] = pixels.data[i+2] = value;
        pixels.data[i+3] = 44;
    }
    grain.putImageData(pixels,0,0);
    document.documentElement.style.setProperty('--grain', 'url(' + tile.toDataURL() + ')');

    const panels = [...document.querySelectorAll('.benefit-art canvas, .insight-image canvas')];
    const observer = new IntersectionObserver(entries => {
        for(const entry of entries) {
            if (!entry.isIntersecting) continue;
            observer.unobserve(entry.target);
            paint(entry.target, Number(entry.target.dataset.pattern ?? panels.indexOf(entry.target)));
        }
    }, {rootMargin:'500px'});
    panels.forEach(canvas=>observer.observe(canvas));
})();
