// Paint a single ridged height map from back to front. Reuse crops for the illustrations.
(() => {
    const canvas = document.querySelector('#terrain');
    const ctx = canvas.getContext('2d');
    const W = canvas.width = 1100, H = canvas.height = 1000;
    let seed = 121;
    const random = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296;
    const table = Float32Array.from({length: 65536}, random);
    function noise(x, y) {
        const a = Math.floor(x), b = Math.floor(y);
        const i = (a & 255) + (b & 255) * 256;
        const u = x - a, v = y - b;
        return (table[i] * (1-u) + table[(i+1)&65535] * u) * (1-v)
             + (table[(i+256)&65535] * (1-u) + table[(i+257)&65535] * u) * v;
    }
    const pixels = ctx.createImageData(W,H);
    const light = new Float32Array(W*H);
    for(let y=0; y<H; y++) {
        for(let x=0; x<W; x++) {
            let mist = 0;
            for(let f=1; f<=64; f*=2) mist += noise(x*f/310, y*f/135) / f;
            light[y*W+x] = 0.35 + y/780 + 0.38*(mist-1) - 0.22*x/W;
        }
    }
    const previous = new Float32Array(W);
    for(let z=0; z<950; z++) {
        const t = z/950;
        let last = 0;
        for(let x=0; x<W; x++) {
            const u = x/W;
            let h = 0;
            for(let f=1; f<=256; f*=2) {
                h += Math.abs(noise(3*u*f+45, 4*t*f+12)-0.5)/f;
            }
            const y = Math.floor(555 + 1010*t - 370*h - 680*Math.abs(u-.48) + 45*Math.sin(10*u+7*t));
            const dx = y-last, dz = y-previous[x];
            const shade = Math.max(0, (dx*.8 + Math.min(dz,3)*.22)/Math.sqrt(1+dx*dx+dz*dz*.2));
            const fog = Math.max(0, 0.58 - t*.91);
            const intensity = fog + (.58-t*.51)*shade + .035;
            for(let row=Math.max(0,y); row<(z===0 ? H : Math.min(H,Math.max(y+1,previous[x]+1))); row++)
                light[row*W+x] = intensity;
            previous[x] = y;
            last = y;
        }
    }
    for(let i=0; i<W*H; i++) {
        const x=i%W, y=Math.floor(i/W);
        const screen = Math.sin((x+y)*.91)*Math.sin((x-y)*.91);
        const l=Math.max(0,light[i]*(.89+screen*.24)+(random()-.5)*.11);
        pixels.data[4*i]=9+248*l;
        pixels.data[4*i+1]=7+22*l+130*Math.max(0,l-.89);
        pixels.data[4*i+2]=9+25*l+90*Math.max(0,l-.89);
        pixels.data[4*i+3]=255;
    }
    ctx.putImageData(pixels,0,0);
    document.querySelectorAll('.crop').forEach((el,i) => {
        el.width=880;
        el.height=480;
        el.getContext('2d').drawImage(canvas, [0,310,40,405,0][i], [120,175,300,75,60][i],
            690,380,0,0,880,480);
    });
})();
