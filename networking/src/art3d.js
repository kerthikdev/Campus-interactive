// Original models built from projected solids, with the same origin as the stage grid.
const project = ([x, y, z]) => [(x - y) * 29.445, (x + y) * 17 - z * 34];
const points = vertices => vertices.map(vertex => project(vertex).map(n => n.toFixed(2)).join(',')).join(' ');

export const DEVICE_ART = ['nic','repeater','hub','bridge','l3switch','modem','ap','wlc','firewall','lb','proxy','ids','ips','gateway','sensor'];

export const NETWORK_ART = ['browser', 'dns', 'router', 'server', 'eve', 'ca', 'phone', 'switch', 'cloud', 'earbuds', 'backbone', 'isp', 'printer', ...DEVICE_ART];

export function drawArt3D(parent, create, kind, { label, address = '', page = '', labelSize, activePorts = [] } = {}) {
  if (!NETWORK_ART.includes(kind)) return;
  const root = create('g', { class: 'net-art', role: 'img', 'aria-label': label }, parent);
  const shape = (tag, attributes) => create(tag, attributes, root);
  const poly = (vertices, cls) => shape('polygon', { points: points(vertices), class: cls });
  const line = (a, b, cls = 'net-detail') => shape('polyline', { points: points([a, b]), class: cls });
  const box = (x, y, z, w, d, h, tone) => {
    const a = [x,y,z+h], b = [x+w,y,z+h], c = [x+w,y+d,z+h], e = [x,y+d,z+h];
    poly([e,c,[x+w,y+d,z],[x,y+d,z]], 'net-solid net-mid net-' + tone);
    poly([b,c,[x+w,y+d,z],[x+w,y,z]], 'net-solid net-dark net-' + tone);
    poly([a,b,c,e], 'net-solid net-top net-' + tone);
  };
  const text = (x,y,content,cls = 'net-model-text') => {
    shape('text',{x,y,class:cls,'text-anchor':'middle'}).textContent = content;
  };
  const lamp = (vertex, cls = 'net-led') => {
    const [cx,cy] = project(vertex);
    shape('circle',{cx,cy,r:2.7,class:cls});
  };
  shape('ellipse',{cx:5,cy:40,rx:90,ry:22,class:'net-shadow'});
  box(-1.45,-1.30,0,2.90,2.60,.32,'paper');

  const port = (vertex, number, radius = 4) => {
    const [cx,cy] = project(vertex);
    shape('circle',{cx,cy,r:radius,class:'net-port'+(activePorts.includes(number)?' net-port-active':'')});
  };
  const glyph = (d, cls = 'net-glyph') => shape('path',{d,class:cls});
  const wireless = (y) => {
    glyph(`M-27 ${y}q27-23 54 0 M-17 ${y+8}q17-14 34 0 M-7 ${y+16}q7-6 14 0`,'net-arc');
  };
  const chassis = (w,d,h) => box(-w/2,-d/2,.33,w,d,h,kind);
  if (kind === 'nic') {
    chassis(1.9,1.35,.11);
    box(-.95,-.7,.44,.2,1.45,.5,'steel');
    box(-.67,-.45,.44,.53,.6,.33,'steel');
    port([-.66,.16,.6],1,5);
    for(let i=0;i<6;i++) line([-.4+i*.19,.52,.46],[-.4+i*.19,.68,.46],'net-pin');
    box(.12,-.25,.44,.44,.42,.16,'steel');
  }
  if (kind === 'repeater') {
    chassis(1.45,1.1,.42);
    port([-.42,.56,.52],1); port([.42,.56,.52],2);
    glyph('M-31 -21q4-6 8 0t8 0 M-8 -21h11 M8 -21q7-17 14 0t14 0','net-wave');
  }
  if (kind === 'hub') {
    chassis(2.1,1,.34);
    for(let i=0;i<4;i++) port([-.78+i*.5,.51,.5],i+1);
    glyph('M0 -15v-16m-5 6 5-6 5 6M0 -15l-23 2m6-6-6 6 7 4M0 -15l23 2m-6-6 6 6-7 4');
  }
  if (kind === 'bridge') {
    chassis(2.25,.75,.53);
    port([-.89,.39,.57],1); port([.89,.39,.57],2);
    glyph('M-28 -20h56 M-24 -20q24-28 48 0 M-24 -20v9m48-9v9');
  }
  if (kind === 'l3switch') {
    chassis(2.55,1.58,.58);
    for(let i=0;i<8;i++) port([-1+i*.28,.81,.57],i+1,2.8);
    shape('ellipse',{cx:0,cy:-30,rx:25,ry:13,class:'net-route-badge'});
    glyph('M-17 -30h34 M0 -39v18 M11 -35l6 5-6 5 M-11 -35l-6 5 6 5');
  }
  if (kind === 'modem') {
    chassis(.7,1.23,1.6);
    port([-.36,.33,.8],1,6);
    for(let i=0;i<4;i++) lamp([.36,.38,.62+i*.27]);
    glyph('M-12 -50q6-7 12 0t12 0m-24 8q6-7 12 0t12 0','net-wave');
  }
  if (kind === 'ap') {
    for(const [cy,shade] of [[-9,'mid'],[-17,'top']])
      shape('ellipse',{cx:0,cy,rx:47,ry:21,class:'net-solid net-'+shade+' net-ap'});
    wireless(-61);
    lamp([.58,.09,.55]);
  }
  if (kind === 'wlc') {
    chassis(2.66,1.6,.61);
    wireless(-46);
    box(-.82,.72,.5,.55,.11,.23,'steel');
    for(let i=0;i<4;i++) port([.08+i*.26,.81,.51],i+1,3);
  }
  if (kind === 'firewall') {
    for(let row=0;row<3;row++) {
      for(let ix=0;ix<3;ix++) box(-1.17+ix*.79+(row%2)*.12,-.27,.33+row*.43,.74,.61,.4,kind);
    }
    glyph('M0 -29q-18-8-6-25 2 11 7 9 7-5 5-12 13 19-6 28Z');
  }
  if (kind === 'lb') {
    chassis(1.94,1.58,.72);
    glyph('M-27 -30H-6M-6 -30L21 -44 M-6 -30H27 M-6 -30l27 14 M15 -44h6l-2 6 M21 -35l6 5-6 5 M15 -16h6l-2-6');
  }
  if (kind === 'proxy') {
    chassis(1.26,1.16,1.05);
    glyph('M-25 -34q25-14 50 0l-5 12h-14l-6-7-6 7h-14Z M-15 -30h6m18 0h6');
  }
  if (kind === 'ids' || kind === 'ips') {
    chassis(kind==='ids'?1.88:1.42,1.33,kind==='ids'?.45:1.04);
    glyph(kind==='ids'?'M-26 -22q26-24 52 0-26 24-52 0Z':'M-24 -51L0 -58l24 7v15Q24 -18 0 -10q-24-8-24-26Z M-15 -37q15-15 30 0-15 15-30 0Z');
    shape('circle',{cx:0,cy:kind==='ids'?-22:-37,r:4,class:'net-port'});
  }
  if (kind === 'sensor') {
    chassis(.85,.73,.82);
    shape('circle',{cx:1,cy:-20,r:11,class:'net-lens'});
    line([.19,-.25,.9],[.19,-.25,1.48],'net-antenna');
    lamp([.36,.25,.92]);
  }
  if (kind === 'gateway') {
    chassis(2.36,.95,.82);
    port([-.73,.49,.7],1,6);
    const [x,y]=project([.76,.49,.71]);
    shape('rect',{x:x-5,y:y-5,width:10,height:10,class:'net-port'});
    glyph('M-25 -34h50l-7-6 M25 -21h-50l7 6');
  }

  if (kind === 'browser') {
    box(-1,-.91,.33,2,1.84,.17,'steel');
    box(-1,-.95,.50,2,.12,1.57,'steel');
    poly([[-.88,-.82,.62],[.88,-.82,.62],[.88,-.82,1.95],[-.88,-.82,1.95]],'net-screen');
    poly([[-.83,-.81,1.73],[.83,-.81,1.73],[.83,-.81,1.91],[-.83,-.81,1.91]],'net-bar');
    if (address) {
      const [x,y] = project([0,-.80,1.79]);
      const addr = shape('text',{x:0,y:0,class:'net-address',transform:`matrix(.866 .5 0 1 ${x} ${y})`,'text-anchor':'middle'});
      addr.textContent = address;
    }
    for (let j=0;j<3;j++) for(let i=0;i<8;i++) {
      const x=-.84+i*.22,y=-.63+j*.24;
      poly([[x,y,.51],[x+.17,y,.51],[x+.17,y+.15,.51],[x,y+.15,.51]],'net-key');
    }
    poly([[-.28,.20,.51],[.28,.20,.51],[.28,.65,.51],[-.28,.65,.51]],'net-trackpad');
    if (page) {
      poly([[-.73,-.81,1.14],[.73,-.81,1.14],[.73,-.81,1.62],[-.73,-.81,1.62]],'net-page net-'+page);
      for(const z of [.92,.77]) line([-.72,-.81,z],[.68,-.81,z],'net-screen-line');
      if(page==='complete') poly([[.05,-.80,1.18],[.55,-.80,1.18],[.29,-.80,1.48]],'net-picture');
    }
  }
  if (kind === 'server') {
    for (let i=0;i<3;i++) {
      const z=.32+i*.52;
      box(-.94,-.68,z,1.88,1.34,.49,'steel');
      for (const x of [-.79,-.30,.19]) line([x,.68,z+.26],[x+.33,.68,z+.26]);
      lamp([.75,.69,z+.26]);
    }
  }
  if (kind === 'dns') {
    box(-.70,-.50,.32,1.22,1.02,.55,'amber');
    shape('circle',{cx:-13,cy:-46,r:29,class:'net-globe'});
    shape('ellipse',{cx:-13,cy:-46,rx:12,ry:28,class:'net-meridian'});
    shape('ellipse',{cx:-13,cy:-46,rx:28,ry:11,class:'net-meridian'});
    box(.48,-.2,.33,.63,.80,.51,'paper');
    line([.58,.62,.65],[.99,.62,.65]);
    line([.58,.62,.49],[.99,.62,.49]);
  }
  if (kind === 'phone') {
    box(-.54,-.93,.33,1.08,1.86,.21,'steel');
    poly([[-.43,-.78,.55],[.43,-.78,.55],[.43,.68,.55],[-.43,.68,.55]],'net-screen');
  }
  if (kind === 'earbuds') {
    box(-.77,-.57,.33,1.54,1.14,.27,'steel');
    lamp([-.30,0,.67]);
    lamp([.30,0,.67]);
  }
  if (kind === 'backbone') {
    box(-1.1,-.16,.33,2.2,.32,.23,'amber');
    for (const x of [-.8,0,.8]) box(x,-.28,.56,.17,.56,.13,'steel');
  }
  if (kind === 'switch') {
    // Wide, thin 1U slab with a row of ports and link lights: "many cables in one box".
    box(-1.25,-.62,.33,2.5,1.24,.34,'switch');
    for (let i=0;i<8;i++) {
      const x=-1.08+i*.27;
      poly([[x,.63,.40],[x+.19,.63,.40],[x+.19,.63,.56],[x,.63,.56]],'net-port'+(activePorts.includes(i+1)?' net-port-active':''));
      lamp([x+.095,.63,.62],'net-led net-led--small');
    }
    // two opposite arrows on the lid: frames in, frames out
    line([-.75,-.18,.68],[.55,-.18,.68],'net-glyph');
    poly([[.55,-.30,.68],[.80,-.18,.68],[.55,-.06,.68]],'net-glyph-head');
    line([.75,.22,.68],[-.55,.22,.68],'net-glyph');
    poly([[-.55,.10,.68],[-.80,.22,.68],[-.55,.34,.68]],'net-glyph-head');
  }
  if (kind === 'cloud') {
    shape('path',{d:'M-52,-29 Q-70,-36 -58,-54 Q-50,-67 -32,-64 Q-26,-86 -1,-83 Q20,-82 28,-62 Q47,-64 56,-51 Q66,-31 43,-24Z',class:'net-cloud'});
  }
  if (kind === 'router') {
    // Round "puck" with four routing arrows on top: the classic router symbol.
    const [, yTop] = project([0,0,.98]);
    const [, yBot] = project([0,0,.34]);
    const rx = 40, ry = 23;
    shape('path',{d:`M${-rx},${yTop} L${-rx},${yBot} A${rx},${ry} 0 0 0 ${rx},${yBot} L${rx},${yTop} Z`,class:'net-solid net-mid net-router'});
    shape('path',{d:`M0,${yTop+ry} A${rx},${ry} 0 0 0 ${rx},${yTop} L${rx},${yBot} A${rx},${ry} 0 0 1 0,${yBot+ry} Z`,class:'net-solid net-dark net-router'});
    shape('ellipse',{cx:0,cy:yTop,rx,ry,class:'net-solid net-top net-router'});
    const arrow = (dx, dy, out) => {
      const [ax, ay, bx, by] = out ? [dx*.18, dy*.18, dx*.78, dy*.78] : [dx*.78, dy*.78, dx*.22, dy*.22];
      shape('path',{d:`M${ax*rx},${yTop+ay*ry} L${bx*rx},${yTop+by*ry}`,class:'net-glyph'});
      const hx = bx*rx, hy = yTop+by*ry, ux = (bx-ax)*rx, uy = (by-ay)*ry, len = Math.hypot(ux,uy) || 1;
      const nx = ux/len, ny = uy/len;
      shape('path',{d:`M${hx+nx*5},${hy+ny*5} L${hx-ny*5-nx*3},${hy+nx*5-ny*3} L${hx+ny*5-nx*3},${hy-nx*5-ny*3} Z`,class:'net-glyph-head'});
    };
    arrow(-.72,-.72,true); arrow(.72,.72,true); arrow(.72,-.72,false); arrow(-.72,.72,false);
    for (const x of [-30,-20,-10]) shape('circle',{cx:x+14,cy:yBot-6,r:2.4,class:'net-led net-led--small'});
  }
  if (kind === 'isp') {
    // Provider building with a radio mast: "the company that connects you".
    box(-.90,-.70,.32,1.80,1.40,1.55,'isp');
    for (const z of [.95,1.35,1.70]) for (const x of [-.70,-.25,.20]) poly([[x,.71,z],[x+.30,.71,z],[x+.30,.71,z+.22],[x,.71,z+.22]],'net-window');
    for (const z of [.95,1.35,1.70]) for (const y of [-.50,-.05]) poly([[.91,y,z],[.91,y+.30,z],[.91,y+.30,z+.22],[.91,y,z+.22]],'net-window');
    poly([[.35,.71,.33],[.62,.71,.33],[.62,.71,.75],[.35,.71,.75]],'net-door');
    line([0,0,1.87],[0,0,2.75],'net-antenna');
    const [mx,my] = project([0,0,2.75]);
    for (const r of [9,16]) {
      shape('path',{d:`M${mx-r},${my-r*.35} A${r},${r} 0 0 1 ${mx-r*.35},${my-r}`,class:'net-signal'});
      shape('path',{d:`M${mx+r},${my-r*.35} A${r},${r} 0 0 0 ${mx+r*.35},${my-r}`,class:'net-signal'});
    }
    shape('circle',{cx:mx,cy:my,r:3.2,class:'net-led'});
  }
  if (kind === 'printer') {
    // Off-white body, dark paper slot and a printed page sliding out of the front.
    box(-1,-.65,.32,2,1.30,.62,'printer');
    box(-.62,-.45,.94,1.24,.70,.08,'steel');
    poly([[-.55,.66,.55],[.55,.66,.55],[.55,1.05,.40],[-.55,1.05,.40]],'net-sheet');
    for (const k of [.2,.45,.7]) line([-.42,.66+k*.39,.55-k*.15],[.42,.66+k*.39,.55-k*.15],'net-screen-line');
    line([-.72,.66,.62],[.72,.66,.62]);
    lamp([.78,.66,.80]);
  }
  if (kind === 'ca') {
    box(-.85,-.62,.32,1.7,1.24,.42,'amber');
    shape('circle',{cx:0,cy:-42,r:25,class:'net-globe'});
    shape('path',{d:'M-11,-42 l7,8 15,-18',class:'net-antenna'});
    text(0,-7,'CA');
  }
  if (kind === 'eve') {
    box(-.43,-.31,.32,.86,.62,.99,'rust');
    shape('circle',{cx:0,cy:-58,r:18,class:'net-face'});
    shape('path',{d:'M-19,-60 Q-18,-80 2,-79 Q18,-76 19,-60 Q6,-74 -19,-60Z',class:'net-hair'});
    shape('path',{d:'M17,-25 37,-48',class:'net-antenna'});
    shape('circle',{cx:45,cy:-57,r:14,class:'net-lens'});
  }
  const width = Math.max(100, label.length*(labelSize ? labelSize*.65 : 8)+42);
  const pill = shape('g',{class:'pill net-name',transform:'translate(0,71)'});
  create('rect',{x:-width/2,y:-14,width,height:28,rx:14,class:'pill__bg'},pill);
  create('path',{d:'M'+(-width/2+10)+',0 l6,-5 6,5 -6,5Z',class:'net-label-icon'},pill);
  create('text',{x:9,y:4,'text-anchor':'middle',class:'net-model-text',...(labelSize ? {style:'font-size:'+labelSize+'px',y:7} : {})},pill).textContent=label;
  return { root, width: Math.max(width, 174), top: -91, bottom: 86 };
}

export function drawNetworkPacket(parent, create, kind, label) {
  const g = create('g', {class:'net-packet'}, parent);
  const tone = kind === 'response' ? 'ok' : kind === 'fail' ? 'bad' : ['handshake','encrypted','certificate'].includes(kind) ? 'tcp' : 'out';
  create('polygon',{points:'-15,-3 0,-12 16,-4 16,2 0,12 -15,3',class:'net-envelope net-envelope-'+tone},g);
  create('path',{d:kind==='fail'?'M-4,-5 4,3 M4,-5 -4,3':kind==='encrypted'?'M-5,-3 v8 h10 v-8 z M-3,-3 v-3 a3,3 0 0 1 6,0 v3':kind==='certificate'?'M-8,-4 h16 v7 h-16 z M5,3 v5':kind==='handshake'?'M-5,0 5,0':'M-14,-3 0,2 15,-4 M0,2 0,10',class:'net-detail'},g);
  const w = Math.max(48, label.length*7+18);
  create('rect',{x:-w/2,y:-40,width:w,height:21,rx:10,class:'net-packet-pill'},g);
  create('text',{x:0,y:-25,'text-anchor':'middle',class:'net-model-text'},g).textContent=label;
}
