// A two-tone bridge built from small vector dots. No raster assets.
(() => {
    const bridge = document.querySelector('.bridge');
    if (!bridge) return;
    const matrix = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
    const {sin, abs, exp, max, min} = Math;
    const paths = ['', '', ''];
    const deck = x => 204 - .195*x;
    const cable = x => x < 355
        ? 152 - .00374*(x-179)**2
        : 36 + 1.06*(x-355) - .003*(x-355)**2;
    function tower(x,y,center,base,scale) {
        const u=(x-center)/scale, v=(y-base)/scale;
        const width=17 + v*.041;
        if(v < -228 || v > 0) return 0;
        if (abs(abs(u)-width)<3.7) return .98;
        if (abs(u)<width && (v>-9 || abs(v+106)<4 || v<-221)) return .95;
        if (abs(u)<width && abs(abs(u)/width-abs(((v+225)%55)/27.5-1))<.17) return .89;
        return 0;
    }
    function scene(x,y) {
        const distance = abs(y-207);
        let tone = .34*exp(-distance/72);
        const ridge = 191 + 7*sin(x*.047)+3*sin(x*.113)+sin(x*.83);
        if(y>ridge) tone += .13;
        if(y>204) {
            tone=.31*exp(-distance/65)+.08*sin(y*2.7+x*.07);
            if(abs(x-355+sin(y*2.2)*8)<23+distance*.22) tone+=.52*exp(-distance/55);
        }
        const road=deck(x), line=cable(x);
        const weight = min(1,max(0,(x-44)/202));
        const depth = 1+x*.041;
        if(y>road && y<road+depth) {
            tone = max(tone,weight*(y<road+3 || y>road+depth-2 ? 1 : .83));
        }
        if (x>76 && abs(y-line)<1.9) tone=max(tone,weight*.98);
        if (x>76 && y>line && y<road && (x%12)<2) tone=max(tone,weight*.73);
        if(x>75) tone=max(tone,tower(x,y,355,233,1),tower(x,y,91,204,.36)*.62);
        if(y>224 && y<239 && abs(x-355)<42+2*(y-224)+3*sin(x)) tone=.94;
        if(y>205+sin(x*.08)*3+x*.25 && x<280) tone+=.32;
        return tone*min(1,x/105,(540-x)/55,y/22,(310-y)/54);
    }
    for(let row=0; row<155; row++) {
        for(let col=0; col<270; col++) {
            const x=col*2, y=row*2;
            const value=scene(x,y);
            if(value <= (matrix[(row%4)*4+col%4]+.5)/16) continue;
            const size=value>.78 ? 2 : value>.36 ? 1.55 : 1.1;
            const layer=size===2?2:size===1.55?1:0;
            paths[layer]+='M'+x+' '+y+'h'+size+'v'+size+'h-'+size+'Z';
        }
    }
    paths.forEach((d,i)=>{
        const layer=document.createElementNS('http://www.w3.org/2000/svg','path');
        layer.setAttribute('d',d);
        layer.setAttribute('opacity',[.64,.85,1][i]);
        bridge.append(layer);
    });
})();
