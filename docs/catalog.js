
'use strict';
const endpoint="https://script.google.com/macros/s/AKfycbwxw-dfeDlKUbQU3F8jPfceF3HnNLu23gdoMZpFyrICA9B4y8XKZft0_SYzIKyl6Jei/exec";
const root=document.getElementById('front11').attachShadow({mode:'open'});root.innerHTML="<style>\n:host{color-scheme:dark;--bg:#141210;--paper:#f8efdc;--muted:#c2b5a2;--line:#463c31;--amber:#f6cb8d;--ease:cubic-bezier(.22,.75,.22,1)}*{box-sizing:border-box}.edition{margin:0;background:radial-gradient(ellipse at 68% 0,#41281e,transparent 38rem),var(--bg);color:var(--paper);font:15px/1.5 system-ui,sans-serif}button,input,select{font:inherit;color:inherit}button,select{cursor:pointer}button,input,select{border:1px solid var(--line);border-radius:8px;background:#1a1613;min-height:44px;padding:8px 13px}button:hover,button[aria-pressed=true]{border-color:#b28d60;background:#392a20}button:focus-visible,input:focus-visible,select:focus-visible{outline:2px solid var(--amber);outline-offset:3px}button:disabled{opacity:.5;cursor:default}button.primary{background:var(--amber);color:#281b10;font-weight:650;border:0}button.primary:hover{background:#ffdfaf}header,main,footer{max-width:1280px;margin:auto;padding-inline:clamp(14px,4vw,48px)}header{display:flex;justify-content:space-between;align-items:end;gap:12px;padding-top:30px;padding-bottom:22px;border-bottom:1px solid var(--line)}.eyebrow{font:600 11px/1.4 ui-monospace,monospace;letter-spacing:.18em;color:var(--amber);text-transform:uppercase;margin:0 0 7px}h1{font:normal clamp(38px,6vw,64px)/.95 Georgia,serif;letter-spacing:-.055em;margin:0}h1 span{color:var(--amber)}header .aside{display:flex;align-items:center;gap:7px;flex-wrap:wrap;justify-content:end}.sub{color:var(--muted);font-size:13px;margin:9px 0 0}main{padding-top:27px;padding-bottom:36px}.section-title{font:normal clamp(26px,4vw,38px)/1.1 Georgia,serif;margin:0}.toolbar{display:flex;justify-content:space-between;align-items:end;gap:16px;flex-wrap:wrap;margin-bottom:20px}.search-wrap{display:flex;gap:6px;max-width:100%;flex:1;min-width:min(100%,290px)}input[type=search]{width:100%;min-width:0}input::placeholder{color:#aa9a89}.switch{display:flex;gap:3px;border:1px solid var(--line);border-radius:10px;padding:3px;background:#17130f}.switch button{min-height:37px;border:0;background:transparent;font-size:13px;padding:6px 12px}.switch button[aria-pressed=true]{background:#473323;color:var(--amber)}.count{font-size:12px;color:var(--muted);margin:0 0 12px}.shelf{display:grid;grid-template-columns:repeat(var(--cols,6),minmax(0,1fr));column-gap:clamp(12px,2.4vw,30px);row-gap:0;position:relative;padding:16px 18px 8px;background:linear-gradient(180deg,#1d1814,#2c2017 81%,#231a14);border:1px solid #49372a;border-bottom:none;box-shadow:inset 0 8px 20px #0005}.shelf:first-child{border-radius:10px 10px 0 0}.shelf:after{content:\"\";position:absolute;bottom:55px;left:-5px;right:-5px;height:13px;border-radius:2px;background:linear-gradient(180deg,#78563a 0%,#4c3424 22%,#332216 74%,#1a120c 100%);box-shadow:0 8px 14px #0008,inset 0 1px #a5794d65;pointer-events:none;z-index:2}.shelf+.shelf{margin-top:9px}.cover-button{display:block;position:relative;min-width:0;width:100%;padding:0;border:0;background:none!important;border-radius:4px;text-align:left;perspective:700px;z-index:3;align-self:end}.cover-face{display:block;width:100%;aspect-ratio:2/3;position:relative;border-radius:3px 6px 6px 3px;box-shadow:4px 8px 12px #000a,0 1px 2px #000c;transition:transform .23s var(--ease),filter .23s,box-shadow .23s;transform-origin:50% 100%;background:#30251d;overflow:hidden}.cover-face:after{content:\"\";position:absolute;inset:0;border:1px solid #ffffff27;border-left:4px solid #0006;box-shadow:inset -3px 0 #0005;pointer-events:none}.cover-face img{display:block;width:100%;height:100%;object-fit:contain}.cover-button:hover .cover-face,.cover-button:focus-visible .cover-face{transform:translateY(-13px) rotateX(-4deg) scale(1.055);filter:brightness(1.14);box-shadow:7px 20px 20px #000b}.caption{font-size:12px;line-height:1.28;text-align:center;color:#e8d7bf;height:58px;margin:0;padding:17px 2px 0;overflow:hidden;overflow-wrap:anywhere;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3}.more{display:block;margin:27px auto 0}.notice{border:1px solid var(--line);padding:11px 14px;color:var(--muted);border-radius:9px;background:#201812;font-size:13px;margin-bottom:22px}.stage{height:clamp(260px,48vw,420px);position:relative;overflow:hidden;perspective:1000px;touch-action:pan-y pinch-zoom;user-select:none;cursor:grab;outline-offset:4px}.stage:active{cursor:grabbing}.slide{position:absolute;left:50%;top:50%;width:clamp(108px,38vw,230px);padding:0;border:0;background:none!important;transform-origin:center;will-change:transform;transition:none}.slide .cover-face{box-shadow:0 15px 26px #000b}.slide:not(.selected){filter:brightness(.72)}.slide.selected{filter:brightness(1)}.carousel-caption{font:normal clamp(22px,4vw,34px)/1.14 Georgia,serif;text-align:center;height:3.42em;margin:10px auto 0;max-width:560px;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow-wrap:anywhere}.controls{display:flex;justify-content:center;align-items:center;gap:14px}.controls output{min-width:90px;text-align:center;color:var(--muted);font-variant-numeric:tabular-nums}.controls button{border-radius:50%;width:46px;height:46px;padding:0;font-size:23px}.studio-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:15px 0}.studio-tabs button{border-radius:50px}.studio-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,360px),1fr));gap:10px}.studio-card{display:grid;grid-template-columns:84px minmax(0,1fr);gap:13px;padding:12px;background:#221b16;border:1px solid var(--line);border-radius:10px;align-items:start}.studio-card h3{margin:0;font:normal 19px/1.2 Georgia;min-height:3.6em;overflow-wrap:anywhere}.studio-card p{color:var(--muted);font-size:12px;margin:3px 0 9px}.studio-card button{min-height:40px}dialog{border:1px solid #70553b;border-radius:16px;background:#221b16;color:var(--paper);width:min(650px,calc(100% - 24px));max-height:calc(100dvh - 24px);overflow:auto;padding:20px}dialog::backdrop{background:#110d0bdb;backdrop-filter:blur(5px)}.dialog-head{display:flex;justify-content:space-between;align-items:start;gap:12px}.dialog-head h2{font:normal 28px/1.1 Georgia;margin:5px 0 12px;overflow-wrap:anywhere}.dialog-head button{min-width:44px;padding:0;font-size:24px}.gallery{display:grid;place-items:center;min-height:180px;background:#16120f;border-radius:8px;padding:12px}.gallery img{height:min(50dvh,410px);max-width:100%;object-fit:contain}.gallery-nav{display:flex;justify-content:space-between;align-items:center;margin-top:12px}.editor label{display:block;margin:12px 0}.editor input{display:block;width:100%;margin-top:4px}.editor p{color:var(--muted)}footer{border-top:1px solid var(--line);padding-top:18px;padding-bottom:30px;color:var(--muted);font-size:12px}[hidden]{display:none!important}.empty{padding:30px 12px;text-align:center;color:var(--muted)}@media(max-width:700px){header{align-items:start;flex-wrap:wrap;padding-top:22px}header .aside{justify-content:start}main{padding-top:20px}.toolbar{gap:10px}.switch{width:100%}.switch button{flex:1}.shelf{padding:10px 9px 8px;column-gap:9px}.caption{font-size:11px}.cover-button:hover .cover-face{transform:none;filter:none}dialog{padding:15px}.stage{height:290px}}@media(prefers-reduced-motion:reduce){*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}.cover-button:hover .cover-face,.cover-button:focus-visible .cover-face{transform:none;filter:brightness(1.15)}}\n\n.shelf-help{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 0 12px;min-height:52px;padding:7px 0;border-top:1px solid var(--line);border-bottom:1px solid var(--line)}.shelf-help strong{font:normal 19px/1.15 Georgia,serif;display:block;overflow-wrap:anywhere}.shelf-help small{font-size:11px;color:var(--muted);display:block}.shelf-help button{flex:none;font-size:12px;min-height:37px}.shelf-help button[hidden]{display:none}.shelf-help-text{min-width:0}.shelf-help .hint{color:var(--muted);font:13px/1.3 system-ui}.shelf-help[hidden]{display:none}\n.fm{--fm-u:1.34px;--fm-wood:#4a2a16;--fm-wood-hi:#8a5630;--fm-back:#160d08;--fm-amber:#e3a550;--fm-cream:#f0e2c6;--fm-persp:1500px;--fm-time:1050ms;--fm-side:30px;\n --fm-grain:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='300'%3E%3Cfilter id='f'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.006 .11' numOctaves='4' seed='8' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2.6 0 0 0 -1.05'/%3E%3C/filter%3E%3Crect width='600' height='300' filter='url(%23f)'/%3E%3C/svg%3E\");\n position:relative;padding:0 var(--fm-side);color:var(--fm-cream);font-family:\"Iowan Old Style\",\"Palatino Linotype\",Palatino,Georgia,serif;background:var(--fm-back)}\n.fm *{box-sizing:border-box}\n.fm::before,.fm::after{content:\"\";position:absolute;top:0;bottom:0;width:var(--fm-side);z-index:5;background:var(--fm-grain),linear-gradient(90deg,#1d0f07,var(--fm-wood) 35%,var(--fm-wood-hi) 82%,#c98d55 86%,#24130a);box-shadow:8px 0 22px #000c}\n.fm::before{left:0}.fm::after{right:0;transform:scaleX(-1)}\n.fm-shelf{content-visibility:auto;contain-intrinsic-size:auto 440px;position:relative;padding-top:34px;background:radial-gradient(60% 75% at 50% 0,#e3a5502e,transparent 75%),linear-gradient(#000d,transparent 24%,transparent 70%,#000a),repeating-linear-gradient(90deg,transparent 0 159px,#0009 160px,#e3a55012 162px,transparent 163px),var(--fm-back)}\n.fm-row{display:flex;justify-content:center;align-items:flex-end;height:calc(208mm*0 + 208*var(--fm-u));perspective:var(--fm-persp);perspective-origin:50% -25%;position:relative;z-index:2}\n.fm-board{height:42px;margin-top:-9px;position:relative;z-index:1;background:var(--fm-grain),linear-gradient(#1b0e07,#6b3f22 17px,#e0a86a 18px,#96603a 20px,var(--fm-wood) 25px,#28150b);box-shadow:0 14px 22px #000d}\n.fm-slot{position:relative;flex:none;width:calc(var(--w)*var(--fm-u));height:calc(var(--h)*var(--fm-u));margin-left:var(--gap);transform-style:preserve-3d;cursor:pointer;outline:0}\n.fm-slot::after{content:\"\";position:absolute;left:-5px;right:-5px;bottom:-4px;height:9px;background:radial-gradient(closest-side,#000 40%,transparent);transition:.45s;transform:translateZ(-1px)}\n.fm-box{position:absolute;inset:0;transform-style:preserve-3d;transform-origin:50% 100% calc(var(--d)*var(--fm-u)/-2);transform:translateZ(var(--z,0px)) rotateZ(var(--lean,0deg));transition:transform .45s cubic-bezier(.2,.8,.2,1)}\n.fm-slot:hover .fm-box,.fm-slot:focus-visible .fm-box{transform:translate3d(0,-13px,48px) rotateX(-3deg);}\n.fm-slot:hover::after,.fm-slot:focus-visible::after{opacity:.45;transform:translateZ(-1px) scale(1.35,1.6)}\n.fm-slot:focus-visible .fm-spine{outline:2px solid var(--fm-amber);outline-offset:1px}\n.fm-face{position:absolute;overflow:hidden;background:var(--c);backface-visibility:hidden}\n.fm-spine{inset:0;border-radius:2px;color:var(--ink)}\n.fm-cover,.fm-left{top:0;height:100%;width:calc(var(--d)*var(--fm-u))}\n.fm-cover{left:100%;transform-origin:0 50%;transform:rotateY(90deg);color:var(--ink)}\n.fm-left{right:100%;transform-origin:100% 50%;transform:rotateY(-90deg);filter:brightness(.55)}\n.fm-top{left:0;top:0;width:100%;height:calc(var(--d)*var(--fm-u));transform-origin:50% 0;transform:rotateX(-90deg);background:linear-gradient(#fff3,#0006),var(--c)}\n.fm-face img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:2}\n.fm-spine::after,.fm-cover::after{content:\"\";position:absolute;inset:0;z-index:3;pointer-events:none}\n.fm-vhs .fm-spine::after{background:var(--fm-grain),linear-gradient(90deg,#000b,#0000 14%,#fff2 30%,#0000 55%,#000a),linear-gradient(#fff3 1px,#0000 3px 96%,#0008);opacity:.8}\n.fm-dvd .fm-spine{border:solid var(--case,#0b0b0c);border-width:5px 1.5px}\n.fm-dvd .fm-spine::after{background:linear-gradient(90deg,#0009,#fff5 17%,#fff0 28% 75%,#fff2 88%,#000b)}\n.fm-cover::after{background:linear-gradient(105deg,#fff0 28%,#fff1 40%,#fff0 52%),linear-gradient(90deg,#000a,#fff3 4%,#0000 8%);box-shadow:inset 0 0 0 2px #0007,inset 0 0 0 3px #fff2}\n.fm-title{position:absolute;inset:36px 0 40px;writing-mode:vertical-rl;text-align:center;line-height:calc(var(--w)*var(--fm-u) - 4px);font-size:calc(9px + var(--w)*.12px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.fm-dvd .fm-title{inset:30px -2px 34px;line-height:calc(var(--w)*var(--fm-u) - 3px)}\n.fm-mark{position:absolute;left:2px;right:2px;bottom:10px;aspect-ratio:1;background:var(--a)}\n.fm-m0 .fm-mark{border-radius:50%}.fm-m1 .fm-mark{clip-path:polygon(50% 0,100% 100%,0 100%)}\n.fm-m2 .fm-mark{background:repeating-linear-gradient(var(--a) 0 3px,#0000 3px 6px)}.fm-m3 .fm-mark{border-radius:50%;background:none;border:3px solid var(--a)}\n.fm-fmt{position:absolute;top:8px;width:100%;text-align:center;font:700 7px/1 Arial,sans-serif;border-bottom:3px double var(--a);padding-bottom:4px}\n.fm-art{position:absolute;inset:0;background:radial-gradient(circle at 50% 42%,var(--a) 0 24%,#0000 24.5%),linear-gradient(#0000 58%,#0008 58%)}\n.fm-m1 .fm-art{background:linear-gradient(150deg,#0000 55%,var(--a) 55% 68%,#0006 68%)}\n.fm-m2 .fm-art{background:repeating-linear-gradient(#0000 0 14px,var(--a) 14px 19px) 0 100%/100% 45% no-repeat}\n.fm-m3 .fm-art{background:repeating-radial-gradient(circle at 70% 35%,#0000 0 18px,var(--a) 18px 21px)}\n.fm-name{position:absolute;left:9%;right:9%;bottom:8%;font-size:21px;line-height:1.1;text-wrap:balance;text-shadow:0 1px 6px #000a}\n.fm-overlay{position:fixed;inset:0;z-index:1000;perspective:1800px;background:#0000;transition:background .7s}\n.fm-overlay.fm-on{background:#080402e0}\n.fm-overlay .fm-slot{position:absolute;margin:0;cursor:default}\n.fm-overlay .fm-slot::after{display:none}\n.fm-overlay .fm-box{transition:none;transform-origin:50% 50% calc(var(--d)*var(--fm-u)/-2)}\n.fm-hit,.fm-x{position:absolute;border:0;cursor:pointer;opacity:0;transition:opacity .3s}\n.fm-hit{background:none}.fm-x{width:34px;height:34px;border-radius:50%;background:#1b100a;color:var(--fm-cream);border:1px solid var(--fm-amber);font:22px/1 Georgia,serif;box-shadow:0 4px 12px #000a}\n.fm-ready .fm-hit,.fm-ready .fm-x{opacity:1}\n.fm-hit:focus-visible,.fm-x:focus-visible{outline:2px solid var(--fm-amber);outline-offset:4px}\n@media(max-width:600px){.fm{--fm-u:1.1px;--fm-side:12px}}\n@media(prefers-reduced-motion:reduce){.fm *,.fm *::after{transition:none!important}}\n\n/* Materials fotogràfics */\n.fm{--fm-side:42px;background:#0c0704}\n.fm::before,.fm::after{background:linear-gradient(90deg,#000b,#0002 45%,#0000 80%,#ffd9a055 86%,#000a 90%),var(--fm-woodv) 0 0/240px 960px}\n.fm-shelf{padding-top:46px;background:linear-gradient(#000 0,#000b 16px,#0000 90px),radial-gradient(70% 60% at 50% 12%,#ffbe6a40,#0000 70%),linear-gradient(#0006,#000a),var(--fm-woodimg) 0 0/1100px 300px}\n.fm-board{height:54px;margin:-12px calc(var(--fm-side)*-1) 0;background:linear-gradient(#000d,#0006 11px,#ffd49a26 21px,#ffe2b4aa 22px,#0000 24px,#0002 44px,#000b),var(--fm-woodimg) 0 0/900px 250px;box-shadow:0 18px 26px #000e}\n.fm-spine{box-shadow:inset 1px 0 #fff3,inset -1px 0 #000a}\n.fm-vhs .fm-spine::after,.fm-dvd .fm-spine::after{opacity:1;background:linear-gradient(#000a,#0000 22%,#0000 93%,#0007),linear-gradient(90deg,#000c,#0002 12%,#fff2 30%,#0000 48%,#0003 80%,#000d),var(--fm-paper);box-shadow:inset 0 1px #fff6}\n.fm-dvd .fm-spine::after{background:linear-gradient(#0008,#0000 22%),linear-gradient(90deg,#000b,#fff6 14%,#fff1 24%,#0000 72%,#fff3 87%,#000c),var(--fm-paper)}\n.fm-left,.fm-top{box-shadow:inset 0 0 8px #0009}\n.fm-title{text-orientation:sideways;letter-spacing:.02em;font-size:calc(10px + var(--w)*.14px)}\n.fm-s1 .fm-title,.fm-s4 .fm-title{font-family:\"Oswald\",\"Roboto Condensed\",\"Arial Narrow\",sans-serif;font-weight:700;text-transform:uppercase}\n.fm-s2 .fm-title{font-family:Futura,\"Century Gothic\",sans-serif}\n.fm-s5 .fm-title{font-family:Rockwell,\"Courier Prime\",serif;font-weight:700}\n.fm-pic{position:absolute;left:0;right:0;bottom:0;height:27%;background:radial-gradient(circle at 60% 35%,var(--a) 0 12%,#0000 40%),linear-gradient(165deg,#0000 45%,#000b 46% 62%,var(--a) 63%,#000c)}\n.fm-s1 .fm-pic{top:0;bottom:auto;height:34%}\n.fm-s2 .fm-pic{height:9px;bottom:44px;background:var(--a);box-shadow:0 6px var(--ink)}\n.fm-s3 .fm-pic{top:26px;bottom:auto;height:4px;background:var(--a);box-shadow:0 204px var(--a)}\n.fm-s4 .fm-pic{height:22%;background:var(--a)}\n.fm-s1 .fm-title{top:36%;bottom:26px}\n.fm-s1 .fm-mark,.fm-s3 .fm-mark,.fm-s5 .fm-mark{display:none}\n.fm-sticker{position:absolute;left:12%;right:12%;bottom:15%;height:30px;background:#e8e0c8;color:#221a12;font:700 8px/30px \"Courier New\",monospace;text-align:center;rotate:-2deg;box-shadow:0 1px 2px #0008}\n.fm-slot.fm-lean{margin-left:30px;--lean:-6deg!important}\n.fm-row .fm-cover{filter:brightness(.4)}\n.fm-slot .fm-title{font-size:min(10px + var(--w)*.13px, var(--h)*var(--fm-u)*.55/var(--len)*1.6)}\n.fm-slot.fm-s1 .fm-title{top:35%;bottom:8px;font-size:min(9px + var(--w)*.1px, var(--h)*var(--fm-u)*.6/var(--len)*1.45)}\n.fm-slot.fm-s4 .fm-title{top:28px;bottom:23%;font-size:min(9px + var(--w)*.1px, var(--h)*var(--fm-u)*.68/var(--len)*1.45)}\n.fm-s4 .fm-mark,.fm-s4 .fm-sticker{display:none}\n.fm-row .fm-slot:hover .fm-spine,.fm-row .fm-slot:focus-visible .fm-spine{filter:brightness(1.3)}\n.fm-cover::after{background:linear-gradient(105deg,#0000 25%,#fff2 40%,#0000 55%),linear-gradient(#0000 60%,#0005),linear-gradient(90deg,#000b,#fff4 4%,#0000 9%,#0000 80%,#0005),var(--fm-paper)}.fm-art{filter:contrast(1.1) sepia(.15)}\n/* Moble negre */\n.fm{--fm-back:#050505;background:#050505}\n.fm-shelf{background:linear-gradient(#000 0,#000b 16px,#0000 90px),radial-gradient(70% 60% at 50% 12%,#fff1dc24,#0000 70%),linear-gradient(#0003,#0008),var(--fm-woodimg) 0 0/1100px 300px}\n.fm-board{background:linear-gradient(#000c,#0006 11px,#ffffff1c 21px,#ffffff80 22px,#ffffff12 24px,#0000 44px,#000b),var(--fm-woodimg) 0 0/900px 250px}\n.fm::before,.fm::after{background:linear-gradient(90deg,#000b,#0002 45%,#0000 80%,#fff5 86%,#000a 90%),var(--fm-woodv) 0 0/240px 960px}\n\n/* Filmoteca v4: integration overrides, no global styles. */\n#shelves {padding:0;border:0;border-radius:4px;background:none;box-shadow:none;overflow:visible;min-width:0}\n#shelves::before,#shelves::after{display:none!important}\n#shelves .fm{--fm-u:1.26px;--fm-side:28px;--fm-time:720ms;box-shadow:0 12px 28px #0008;border:1px solid #3b342b;border-radius:4px}\n#shelves .fm-shelf{content-visibility:auto;contain-intrinsic-size:auto 354px;padding-top:34px}\n#shelves .fm-overlay .fm-x{min-height:0;padding:0;display:grid;place-items:center;z-index:3;opacity:0}\n#shelves .fm-overlay.fm-ready .fm-x{opacity:1}\n#shelves .fm-overlay .fm-hit{min-height:0;padding:0;border:0;border-radius:0;background:transparent!important;z-index:2;pointer-events:none}\n#shelves .fm-overlay.fm-ready .fm-hit{pointer-events:auto}\n#shelves .fm-overlay .fm-hit:focus:not(:focus-visible){outline:none}\n#shelves .fm-overlay .fm-x:hover{background:#473323}\n#shelves .fm-cover img{object-fit:contain;background:var(--c)}\n#shelves .fm-spine img{object-fit:contain;background:var(--c)}\n#shelves .fm-slot:focus-visible{outline:none}\n#shelves .fm-empty{padding:24px;text-align:center;color:var(--muted)}\n@media(max-width:700px){#shelves .fm{--fm-u:.92px;--fm-side:10px}#shelves .fm-shelf{padding-top:22px;contain-intrinsic-size:auto 255px}#shelves .fm-board{height:36px}#shelves .fm-slot.fm-lean{margin-left:1px;--lean:0deg!important}}\n@media(prefers-reduced-motion:reduce){#shelves .fm-slot:hover .fm-box,#shelves .fm-slot:focus-visible .fm-box{transform:translateZ(var(--z,0px)) rotateZ(var(--lean,0deg))}}\n\n\n/* v6: cases rest against one cabinet wall; reserve space for the leaning end. */\n#shelves .fm-row{justify-content:flex-start;perspective-origin:50% -25%;gap:0}\n#shelves .fm-row.fm-from-right{flex-direction:row-reverse}\n#shelves .fm-row .fm-slot{margin:0;flex-shrink:0}\n#shelves .fm-row:not(.fm-from-right) .fm-slot{margin-left:var(--space-before,0px)!important;margin-right:0!important}\n#shelves .fm-row.fm-from-right .fm-slot{margin-right:var(--space-before,0px)!important;margin-left:0!important}\n#shelves .fm-row .fm-slot.fm-lean{--lean:var(--end-angle,0deg)!important}\n#shelves .fm-row .fm-slot.fm-wall{--z:0px!important;--lean:0deg!important}\n#shelves .fm-row .fm-slot.fm-lean::after{left:-3px;right:-3px}\n\n/* Keep shelf block size stable while off-screen rows skip rendering. */\n#shelves .fm-shelf{height:calc(208*var(--fm-u) + 76px);contain-intrinsic-size:auto calc(208*var(--fm-u) + 42px)}\n@media(max-width:700px){#shelves .fm-shelf{height:calc(208*var(--fm-u) + 46px);contain-intrinsic-size:auto calc(208*var(--fm-u) + 24px)}}\nhtml{scrollbar-gutter:stable}\n.filter-jump{color:var(--muted);font-size:12px;text-decoration:none;padding:8px 0;white-space:nowrap}.filter-jump:hover{color:var(--amber)}.filter-jump:focus-visible{outline:2px solid var(--amber);outline-offset:3px}.shelf-actions{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin:0 0 10px}.shelf-actions .count{margin:0}.shelf-actions>div{display:flex;gap:6px;flex-wrap:wrap}.shelf-actions button,.shared-filters button,.shared-filters select,.shared-filters input{min-height:36px;font-size:12px;padding:6px 10px}.shared-filters{margin:24px 0 28px;padding:12px 0 9px;border-block:1px solid var(--line);scroll-margin-top:12px}.filter-line{display:flex;align-items:center;gap:8px}.filter-line .search-wrap{min-width:0}.filter-line #filterToggle{flex:none}.filter-options{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:7px;margin-top:8px}.filter-options select{min-width:0;width:100%;text-overflow:ellipsis}.shared-filters .count{margin:7px 0 0;min-height:18px}.filter-foot{display:flex;align-items:baseline;justify-content:space-between;gap:8px;flex-wrap:wrap}.filter-foot .filter-jump{padding:0}.catalog-heading{display:flex;align-items:baseline;justify-content:space-between;flex-wrap:wrap;gap:8px;margin:0 0 16px}.catalog-heading .count{margin:0}.public-grid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:18px 16px}.public-grid .cover-button{align-self:start}.public-grid .caption{padding:9px 2px 0;height:4.7em;font-size:13px}.public-grid .cover-button:hover .cover-face{transform:translateY(-4px) scale(1.025);filter:brightness(1.1)}.public-grid .empty{grid-column:1/-1}.detail-facet{background:none;border:0;border-bottom:1px dotted var(--line);border-radius:0;color:var(--amber);padding:3px 4px;min-height:32px;font-size:12px;text-align:left}.detail-facet:hover{background:#392a20}.detail-meta-row{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px;margin:5px 0}.detail-meta-row>span{font-size:12px;color:var(--muted)}\n@media(max-width:900px){.public-grid{grid-template-columns:repeat(5,minmax(0,1fr))}.filter-options{grid-template-columns:repeat(3,minmax(0,1fr))}}@media(max-width:700px){.public-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:12px 9px}.public-grid .caption{font-size:12px}.shared-filters button,.shared-filters select,.shared-filters input,.shelf-actions button{min-height:44px;font-size:13px}.filter-options{grid-template-columns:repeat(2,minmax(0,1fr))}.filter-line .search-wrap input{font-size:16px}.filter-jump{padding:10px 0}.public-grid .cover-button:hover .cover-face{transform:none}}@media(max-width:350px){.public-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.filter-line #filterToggle{padding-inline:7px}}\n\n:host{display:block;color-scheme:dark}:host([hidden]){display:none!important}.edition{min-height:100vh}.edition header .aside button{white-space:nowrap}.edition #shelfOpen[hidden]{display:none!important}.edition .fm-slot{touch-action:manipulation}.edition .shelf-help{height:92px;min-height:92px}.edition .shelf-help strong{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden}.edition .shelf-help small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.edition #catalogClear{min-width:40px}@media(max-width:700px){.edition .shelf-help strong{font-size:16px}.edition #catalogClear{min-width:44px}}.edition .caption{padding-top:7px;line-height:1.25;height:4.15em}.edition .slide .cover-face img,.edition .cover-face img{object-fit:contain}.edition #catalogFeedback{margin:8px 0}.edition #catalogActions{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}.edition #catalogActions button{font-size:13px}.edition .catalog-hint{font:12px/1.5 system-ui;color:var(--muted)}.edition #filterOptions select[hidden]{display:none!important}.edition .fm-face img{object-fit:contain}.edition .fm-face img[src=\"\"]{visibility:hidden}.edition .fm-overlay .fm-hit{outline-offset:3px}.edition .fm-row .fm-slot.fm-wall{--space-before:0px!important}\n\n.edition footer{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}.admin-link{color:var(--amber);text-decoration:none}.admin-link:hover{text-decoration:underline}\n\n.edition header .aside{display:grid;justify-items:end;gap:4px;max-width:320px}\n.edition #again{display:inline-flex;align-items:center;gap:7px;min-height:38px;padding:7px 14px;border:1px solid #6d5943;border-radius:22px;background:#241d17;color:var(--amber);font-size:13px;font-weight:500}\n.edition #again:hover{background:#3d2c20;border-color:var(--amber)}\n#again svg{width:16px;height:16px}\n@keyframes spin14{to{transform:rotate(360deg)}}\n@media(prefers-reduced-motion:no-preference){#again:disabled svg{animation:spin14 1.2s linear infinite}}\n.edition #catalogFeedback{margin:0;text-align:right;max-width:32ch}\n.edition #catalogFeedback:empty{display:none}\n@media(max-width:620px){.edition header{flex-wrap:wrap;align-items:start;padding-block:18px 14px}.edition header .aside{justify-items:start}.edition #catalogFeedback{text-align:left}}\n\n/* 0.9.15: stable image loading states and isolated perspective per case. */\n#shelves .fm-row{perspective:none}\n#shelves .fm-row .fm-slot{perspective:1500px;perspective-origin:50% -25%}\n#shelves .fm-row .fm-slot:hover .fm-box,#shelves .fm-row .fm-slot:focus-visible .fm-box{transform:translate3d(0,-10px,20px) rotateX(-2deg)}\n[data-image-state]:not([data-image-state=ready]) img{visibility:hidden!important}\n[data-image-state=loading]::before,[data-image-state=error]::before{content:\"\";position:absolute;z-index:4;top:50%;left:50%;width:min(22px,54%);aspect-ratio:1;border:2px solid #f6cb8d50;border-top-color:#f6cb8d;border-radius:50%;transform:translate(-50%,-50%);pointer-events:none;animation:film-loading15 .9s linear infinite}\n[data-image-state=error]::before{content:\"!\";display:grid;place-items:center;animation:none;border-color:#96795b;color:#f6cb8d;background:#201812;font:600 12px/1 system-ui}\n@keyframes film-loading15{to{transform:translate(-50%,-50%) rotate(360deg)}}\n@media(prefers-reduced-motion:reduce){[data-image-state=loading]::before{animation:none}}\n</style><div class=\"edition\"><header><div><p class=\"eyebrow\">COL·LECCIÓ PARTICULAR · 0.9.15</p><h1>Filmoteca<span>.</span></h1><p class=\"sub\">Cinema en suport físic · VHS &amp; DVD</p></div><div class=\"aside\"><button id=\"again\" type=\"button\" aria-describedby=\"catalogFeedback\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M20 11a8 8 0 1 0-2 6M20 5v6h-6\"/></svg>Carrega novetats</button><p id=\"catalogFeedback\" role=\"status\" class=\"catalog-hint\"></p></div></header><main><section id=\"catalog\"><div class=\"toolbar\"><div><p class=\"eyebrow\">La col·lecció</p><h2 class=\"section-title\" id=\"viewTitle\">El videoclub</h2></div><div class=\"switch\" aria-label=\"Vista del catàleg\"><button id=\"shelfTab\" aria-pressed=\"true\">▥ Prestatgeria</button><button id=\"carouselTab\" aria-pressed=\"false\">◫ Carrusel</button></div><a class=\"filter-jump\" href=\"#sharedFilters\" id=\"filterJump\">⌕ Cerca i filtres ↓</a></div><p id=\"catalogCount\" class=\"count\" role=\"status\"></p><div id=\"shelfHelp\" class=\"shelf-help\"><div class=\"shelf-help-text\"><strong id=\"shelfName\" class=\"hint\">Passa el ratolí pels lloms · Clica per girar una pel·lícula</strong><small id=\"shelfMeta\">VHS i DVD · Ordenació alfabètica</small></div><button id=\"shelfOpen\" hidden>Obre la fitxa →</button></div><div id=\"shelfActions\" class=\"shelf-actions\"><span id=\"shelfCount\" class=\"count\"></span><div><button id=\"shuffle\" type=\"button\">⤨ Sorprèn-me</button><button id=\"allShelves\" type=\"button\" aria-pressed=\"false\">Tota la col·lecció</button></div></div><div id=\"shelves\"></div><div id=\"carousel\" hidden><div id=\"stage\" class=\"stage\" tabindex=\"0\" aria-label=\"Carrusel de pel·lícules. Fletxes esquerra i dreta per navegar.\"></div><h3 id=\"carouselTitle\" class=\"carousel-caption\"></h3><div class=\"controls\"><button id=\"prev\" aria-label=\"Pel·lícula anterior\">‹</button><output id=\"position\"></output><button id=\"next\" aria-label=\"Pel·lícula següent\">›</button></div></div><section id=\"sharedFilters\" class=\"shared-filters\" aria-label=\"Cerca i filtres compartits\"><div class=\"filter-line\"><div class=\"search-wrap\"><input type=\"search\" id=\"catalogSearch\" placeholder=\"Cerca títol, actor o col·lecció…\" aria-label=\"Cerca a les tres vistes\"><button id=\"catalogClear\" aria-label=\"Neteja tots els filtres\">×</button></div><button id=\"filterToggle\" aria-expanded=\"false\" aria-controls=\"filterOptions\">Filtres <span id=\"filterBadge\"></span> ▾</button></div><div id=\"filterOptions\" hidden class=\"filter-options\"><select id=\"fFormat\" aria-label=\"Format\"></select><select id=\"fGenre\" aria-label=\"Categoria\"></select><select id=\"fActor\" aria-label=\"Actor\"></select><select id=\"fDirector\" aria-label=\"Director\"></select><select id=\"fCollection\" aria-label=\"Col·lecció\"></select><select id=\"fDecade\" aria-label=\"Dècada\"></select></div><div class=\"filter-foot\"><p id=\"filterSummary\" class=\"count\" role=\"status\"></p><a class=\"filter-jump\" href=\"#catalog\">↑ Vista principal</a></div></section><section id=\"fullCatalog\" class=\"full-catalog\" aria-labelledby=\"fullCatalogTitle\"><div class=\"catalog-heading\"><h2 id=\"fullCatalogTitle\" class=\"section-title\">Catàleg complet</h2><span id=\"gridCount\" class=\"count\"></span></div><div id=\"publicGrid\" class=\"public-grid\"></div><button id=\"more\" class=\"more\">Mostra'n més</button></section></section>\n</main><footer>FILMOTECA / VHS + DVD · Col·lecció de cinema <a class=\"admin-link\" href=\"https://script.google.com/macros/s/AKfycbzT_lLzN98Vwb-iJJF81WKYQ0qidZMlY-c7lsweohSKFFmznf91D0glCqCxu1Gvvm_qSw/exec\" target=\"_blank\" rel=\"noopener noreferrer\" aria-label=\"Administració · Entra amb Google (pestanya nova)\">Entra amb Google ↗</a></footer></div>";
const $=id=>document.getElementById(id),byId=id=>root.getElementById(id);
async function request(args){const res=await fetch(endpoint+'?'+new URLSearchParams(args),{credentials:'omit',signal:AbortSignal.timeout(45000)});const body=await res.json();if(!res.ok||body.error)throw Error('No disponible');return body}
const cache=new Map(),queue=[];
let busy=0;
function pump(){
  while(busy<3&&queue.length){
    const job=queue.shift();
    if(!job.wanted()){job.reject(new DOMException('Fora de la vista','AbortError'));continue}
    busy++;
    Promise.resolve().then(job.work).then(job.resolve,job.reject).finally(()=>{busy--;pump()});
  }
}
function queued(work,priority,wanted){
  return new Promise((resolve,reject)=>{
    queue.push({work,priority,wanted,resolve,reject});
    queue.sort((a,b)=>b.priority-a.priority);
    pump();
  });
}
async function photo(row,n,small){
  const args={view:'photo',id:row.id,n};
  if(small)args.size=480;
  const {jpeg}=await request(args);
  if(typeof jpeg!=='string'||!jpeg.length||!/^[a-zA-Z0-9+/]+={0,2}$/.test(jpeg))throw Error('Foto no vàlida');
  return 'data:image/jpeg;base64,'+jpeg;
}
// Els originals només es demanen des de la galeria.
function jpegFor(row,n){
  return queued(()=>photo(row,n,false),3,()=>selected===row);
}
const disk=Promise.resolve().then(()=>caches.open('filmoteca-thumbs-12')).catch(()=>null);
function keyFor(row,n){
  const path='./thumb?'+new URLSearchParams({id:row.id,n,v:row.updated,total:row.total,spine:spineIndex(row)});
  return location.protocol.startsWith('http')?new URL(path,location.href).href:path;
}
async function readThumb(key){
  try{
    const hit=await (await disk)?.match(key);
    if(hit){
      const value=await hit.json();
      if(Date.now()-value.time<7*86400000&&value.src?.startsWith('data:image/jpeg;base64,'))return value;
    }
  }catch{}
}
async function prune(rows){
  try{
    const store=await disk;
    if(!store)return;
    const valid=new Set(rows.flatMap(r=>hasSpine(r)?[keyFor(r,0),keyFor(r,spineIndex(r))]:[keyFor(r,0)]));
    for(const entry of await store.keys())if(!valid.has(entry.url))await store.delete(entry);
  }catch{}
}
function navPalette11(image){try{const c=document.createElement('canvas');c.width=32;c.height=40;const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0,32,40);const d=ctx.getImageData(0,0,32,40).data,bins=new Map();for(let i=0;i<d.length;i+=4){const r=d[i],g=d[i+1],b=d[i+2],key=[r>>5,g>>5,b>>5].join(',');const bin=bins.get(key)||[0,0,0,0];bin[0]++;bin[1]+=r;bin[2]+=g;bin[3]+=b;bins.set(key,bin)}const ranked=[...bins.values()].sort((a,b)=>b[0]-a[0]).map(b=>b.slice(1).map(v=>Math.round(v/b[0]))),base=ranked[0]||[70,57,45],alt=ranked.find(v=>Math.hypot(...v.map((n,i)=>n-base[i]))>75)||base.map(v=>Math.max(0,Math.min(255,v+(v<128?70:-70)))),lum=(base[0]*299+base[1]*587+base[2]*114)/1000;return [`rgb(${base.join(',')})`,`rgb(${alt.join(',')})`,lum>145?'#1a1510':'#f8efdc']}catch{return null}}

// El carrusel i la graella comparteixen la mateixa consulta per lot.
const packById=new Map(),packReads=new Map();
async function coverSource(row){
  const pack=packById.get(row.id);
  if(pack){
    let read=packReads.get(pack.version);
    if(!read){
      read=request({view:'covers',part:pack.part,version:pack.version})
        .then(body=>body.images).catch(()=>null);
      packReads.set(pack.version,read);
      if(packReads.size>20)packReads.delete(packReads.keys().next().value);
    }
    const jpeg=(await read)?.[row.id];
    if(typeof jpeg==='string'&&jpeg.length&&/^[a-zA-Z0-9+/]+={0,2}$/.test(jpeg))return 'data:image/jpeg;base64,'+jpeg;
  }
  return photo(row,0,true);
}
async function makeThumb(row,n,key){
  const im=new Image();
  im.src=n===0?await coverSource(row):await photo(row,n,true);
  await im.decode();
  const w=im.naturalWidth,h=im.naturalHeight,ratio=Math.min(1,480/Math.max(w,h));
  const c=document.createElement('canvas');
  c.width=Math.max(1,Math.round(w*ratio));
  c.height=Math.max(1,Math.round(h*ratio));
  c.getContext('2d').drawImage(im,0,0,c.width,c.height);
  const value={time:Date.now(),src:ratio===1?im.src:c.toDataURL('image/jpeg',.84),colors:navPalette11(im)};
  try{const store=await disk;if(store)await store.put(key,new Response(JSON.stringify(value)))}catch{}
  return value;
}
// Only remove paired, near-uniform exterior white bands on narrow, real spines.
// Preserve original photos, genuine printed white areas and ambiguous edges.
const spinePresentation=new Map();
async function trimSpine(src){
  const im=new Image();im.src=src;await im.decode();
  const w=im.naturalWidth,h=im.naturalHeight;
  if(w<20||h<80||w/h>.65)return src;
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,0,0);
  const a=ctx.getImageData(0,0,w,h).data;
  function whiteColumn(x){let white=0,n=0;for(let y=Math.floor(h*.025);y<h*.975;y+=Math.max(1,Math.floor(h/160))){const i=(y*w+x)*4,r=a[i],g=a[i+1],b=a[i+2];n++;if(Math.min(r,g,b)>=230&&Math.max(r,g,b)-Math.min(r,g,b)<=15)white++}return white/n>=.98}
  let l=0,r=0,limit=Math.floor(w*.4);
  while(l<limit&&whiteColumn(l))l++;
  while(r<limit&&whiteColumn(w-1-r))r++;
  // Paired borders and a visible interior transition are required.
  if(l<3||r<3||Math.min(l,r)/Math.max(l,r)<.3||l===limit||r===limit||
     (w-l-r)/h<.065||(w-l-r)/h>.29||(l+r)<w*.1)return src;
  const out=document.createElement('canvas');out.width=w-l-r;out.height=h;
  out.getContext('2d').drawImage(c,l,0,w-l-r,h,0,0,w-l-r,h);
  return out.toDataURL('image/jpeg',.91);
}
function displaySpine(key,promise){
  if(!spinePresentation.has(key)){
    const p=Promise.resolve(promise).then(async v=>({...v,src:await trimSpine(v.src).catch(()=>v.src)}));
    p.catch(()=>spinePresentation.delete(key));spinePresentation.set(key,p);
    if(spinePresentation.size>240)spinePresentation.delete(spinePresentation.keys().next().value);
  }
  return spinePresentation.get(key);
}
function thumb(row,role,urgent,target){
  const n=role==='spine'?spineIndex(row):0,key=keyFor(row,n);
  // Els lloms preparats arriben amb el catàleg, sense una petició per caixa.
  if(role==='spine'&&prepared.has(key))return displaySpine(key,prepared.get(key));
  let entry=cache.get(key);
  if(!entry){
    const targets=new Set();
    entry={targets};
    const wanted=()=>Array.from(targets).some(t=>{
      if(!t.isConnected)return false;
      const rect=t.getBoundingClientRect();
      return urgent||(rect.bottom>=-100&&rect.top<=innerHeight+100);
    });
    entry.promise=readThumb(key).then(hit=>hit||queued(()=>makeThumb(row,n,key),urgent?2:role==='spine'?1:0,wanted))
      .finally(()=>{entry.targets=null;targets.clear()});
    entry.promise.catch(()=>{if(cache.get(key)===entry)cache.delete(key)});
    cache.set(key,entry);
    if(cache.size>240)cache.delete(cache.keys().next().value);
  }
  entry.targets?.add(target);
  return role==='spine'?displaySpine(key,entry.promise):entry.promise;
}
// Per acolorir els lloms sense fotografia, aprofita només portades ja disponibles.
function palette(row){
  const key=keyFor(row,0);
  return cache.get(key)?.promise||readThumb(key);
}
const viewer=$('viewer'),views=$('views');let selected=null,controller=null,state={},msg='Carregant el catàleg…';
function loadGalleryPhoto(slide,r,pos){
 const im=slide.querySelector('img');if(!im||im.dataset.busy)return;
 const retry=slide.querySelector('.gallery-retry');
 im.dataset.busy='1';slide.dataset.imageState='loading';retry.hidden=true;
 const failed=()=>{if(!im.isConnected||selected!==r)return;slide.dataset.imageState='error';delete im.dataset.busy;retry.hidden=false};
 im.onload=()=>{if(im.isConnected&&selected===r&&im.naturalWidth){slide.dataset.imageState='ready';retry.hidden=true}};
 im.onerror=failed;
 jpegFor(r,pos).then(src=>{if(im.isConnected&&selected===r){im.src=src;if(im.complete&&im.naturalWidth)im.onload()}}).catch(failed);
}
function page(){
 if(!selected)return;
 const pos=Math.max(0,Math.min(views.children.length-1,Math.round(views.scrollLeft/Math.max(1,views.clientWidth))));
 $('number').textContent=(pos+1)+' / '+views.children.length;$('left').disabled=pos===0;$('right').disabled=pos===views.children.length-1;
 const slide=views.children[pos];if(slide&&slide.dataset.imageState!=='error')loadGalleryPhoto(slide,selected,pos);
}
function move(d){views.scrollBy({left:d*views.clientWidth,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}
$('left').onclick=()=>move(-1);$('right').onclick=()=>move(1);$('close').onclick=()=>viewer.close();viewer.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}};views.onscroll=page;viewer.addEventListener('close',()=>{selected=null;views.replaceChildren()});
// Existing IMDb mapping, including ambiguous titles and explicit IMDb IDs, retained.
const imdbTitles=new Map([['HOMBRES DE HONOR','tt0203019'],['EL PADRINO','tt0068646'],['EL GUERRERO N 13','tt0120657'],['PLATOON','tt0091763'],['PRUEBA DE VIDA','tt0228750'],['SEIS DIAS SIETE NOCHES','tt0120828'],['THE POINT MEN','tt0254703']]);
function imdbLink(r){const key=r.title.toUpperCase().normalize('NFD').replace(/\p{Diacritic}/gu,'').replace(/[^A-Z0-9]+/g,' ').trim(),cast=r.actors||'',vhs=/^VHS$/i.test(r.format);let id=imdbTitles.get(key);if(key==='INSTINTO'&&(vhs||/hopkins|gooding/i.test(cast)))id='tt0128278';if(key==='SNAKE EYES'&&(vhs||/nicolas cage|gary sinise/i.test(cast)))id='tt0120832';if(key==='TITANES'&&(vhs||/denzel washington/i.test(cast)))id='tt0210945';if(key==='STALINGRADO'&&(vhs||/kretschmann|dana vávrová/i.test(cast)))id='tt0108211';if(key==='TAXI'&&/naceri|diefenthal/i.test(cast))id='tt0152930';if(/^tt\d{7,10}$/.test(r.imdbId||''))id=r.imdbId;const a=$('imdb'),q=key==='CLASICOS ANIMADOS POPEYE'?'Popeye':r.title.trim();a.href=id?'https://www.imdb.com/title/'+id+'/':'https://www.imdb.com/find/?'+new URLSearchParams({q,s:'tt'});$('imdbAction').textContent=id?'Més informació':'Cerca el títol';a.setAttribute('aria-label',(id?'Veure a IMDb':'Cercar a IMDb')+' · '+r.title+' (pestanya nova)')}
function openCard(r){selected=r;imdbLink(r);$('name').textContent=r.title;$('info').textContent=[r.format,r.actors,r.collection].filter(Boolean).join(' · ');const box=$('facets11');box.replaceChildren();for(const [id,values] of [['fActor',r.actors],['fDirector',r.director],['fGenre',r.genre],['fCollection',r.collection]])for(const value of window.FilmotecaView11.tokens(values)){const b=document.createElement('button');b.type='button';b.textContent=value;b.onclick=()=>{viewer.close();controller?.facet(id,value)};box.append(b)}box.hidden=!box.children.length;views.replaceChildren();for(let n=0;n<r.total;n++){const slide=document.createElement('div'),im=new Image(),retry=document.createElement('button');im.alt='Foto '+(n+1);slide.dataset.imageState='loading';retry.type='button';retry.className='gallery-retry';retry.textContent='Torna a provar';retry.hidden=true;retry.onclick=()=>loadGalleryPhoto(slide,r,n);slide.append(im,retry);views.append(slide)}$('controls').hidden=r.total<2;viewer.showModal();views.scrollLeft=0;page()}
// El servei antic retorna els VHS de tres fotos en ordre portada, llom, contraportada.
function spineIndex(r){
  if(r.spineIndex===undefined && r.total===3 && /^vhs$/i.test(r.format?.trim()))return 1;
  return Number.isSafeInteger(r.spineIndex)&&r.spineIndex>0&&r.spineIndex<r.total?r.spineIndex:-1;
}
function hasSpine(r){return spineIndex(r)>0}
const catalogKey='filmoteca-public-13';
const prepared=new Map();
let revision='',savedBook=null;
function installBook({rows,spines,rev,packs}){
  packById.clear();
  if(Array.isArray(packs))packs.forEach((pack,part)=>{
    if(pack?.version&&Array.isArray(pack.ids))for(const id of pack.ids)packById.set(id,{part,version:pack.version});
  });
  prepared.clear();
  revision=typeof rev==='string'?rev:'';
  for(const row of rows){
    const jpeg=spines?.[row.id];
    if(hasSpine(row)&&typeof jpeg==='string'&&jpeg.length<64000&&/^[a-zA-Z0-9+/]+={0,2}$/.test(jpeg)){
      prepared.set(keyFor(row,spineIndex(row)),{src:'data:image/jpeg;base64,'+jpeg});
    }
  }
  display(rows);
}
function saveBook(book){
  try{localStorage.setItem(catalogKey,JSON.stringify({...book,time:Date.now()}))}
  catch{
    try{localStorage.setItem(catalogKey,JSON.stringify({rows:book.rows,time:Date.now()}))}catch{}
  }
}
let current=null;
function validRows(rows){
  return Array.isArray(rows)&&rows.every(r=>r&&typeof r.id==='string'&&typeof r.title==='string'&&r.title.trim()&&Number.isSafeInteger(r.total)&&r.total>0);
}
function display(rows){
  if(current&&JSON.stringify(current)===JSON.stringify(rows))return;
  controller?.destroy();
  if(selected)viewer.close();
  current=rows;
  controller=window.FilmotecaView11.init(root,rows,{hasSpine,thumb,palette,open:openCard,message:()=>msg},state);
}
async function load(force=false){
  byId('again').disabled=true;
  const oldRows=current;
  byId('catalogFeedback').textContent=msg=current?'Actualitzant el catàleg…':'Carregant el catàleg…';
  try{
    const args={view:'catalog',spines:'1'};
    if(force)args.refresh='1';
    else if(revision)args.rev=revision;
    const book=await request(args);
    msg='';
    if(book.same&&savedBook&&revision){
      if(!current)installBook(savedBook);
      saveBook(savedBook);
      return;
    }
    if(!validRows(book.rows))throw Error('Catàleg no vàlid');
    // La consulta directa no inclou lloms. Conserva els que encara corresponen a la fitxa.
    if(!book.spines&&prepared.size){
      book.spines={};
      for(const row of book.rows){
        const hit=prepared.get(keyFor(row,spineIndex(row)));
        if(hit)book.spines[row.id]=hit.src.split(',')[1];
      }
    }
    savedBook=book;
    installBook(book);
    saveBook(book);
    prune(book.rows);
    if(force){
      const ids=new Set((oldRows||[]).map(r=>r.id));
      const count=book.rows.filter(r=>!ids.has(r.id)).length;
      msg=count===1?'1 pel·lícula nova':count?count+' pel·lícules noves':JSON.stringify(oldRows)===JSON.stringify(book.rows)?'El catàleg està al dia.':'Catàleg actualitzat.';
    }
  }catch{
    msg=current?'No s’ha pogut actualitzar. Es mostra la còpia local.':'No s’ha pogut llegir el catàleg. Prem «Carrega novetats».';
    if(!current)display([]);
  }finally{
    byId('catalogFeedback').textContent=msg;
    byId('again').disabled=false;
  }
}
try{
  localStorage.removeItem('filmoteca-public-12');
  const saved=JSON.parse(localStorage.getItem(catalogKey));
  if(saved&&validRows(saved.rows)&&Date.now()-saved.time<7*86400000){
    savedBook=saved;
    if(Date.now()-saved.time<300000)installBook(saved);
    else if(typeof saved.rev==='string')revision=saved.rev;
  }else localStorage.removeItem(catalogKey);
}catch{}
byId('again').onclick=()=>load(true);
load();
