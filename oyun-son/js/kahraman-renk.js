// 512 × 768 sınıf çizimleri. Gözler ve renk bölgeleri başın çevresindeki
// yerel koordinatlarda. Saydamlığı ve boyalı ışık-gölge ayrımını koru.
import { r4Url } from './rev04.js';
import { lookDefault } from '../shared/gorunus.js';
import { sprKey, sprUrl, sprYeni, tamBoyFigur } from './karakter-png.js';

const ox = 180, oy = 32;
const areas = {
  'sancak.warrior.m': [[64,60,87,60],
    'M43 53Q37 5 74 6Q119 7 107 52L101 52L95 31Q76 39 56 31L50 53Z',
    'M47 42Q77 28 105 40L108 64L99 91Q76 115 54 92L39 57Z'],
  'sancak.warrior.f': [[93,150,116,148],
    'M84 144Q73 104 113 99Q117 83 139 94Q162 103 144 134L154 178L129 190L124 145L111 127L92 129Z',
    'M84 135Q111 116 135 139L147 147L134 170L111 193L97 183Z'],
  'sancak.rogue.m': [[73,131,94,131],
    'M60 127L67 123L81 127L80 131L61 129ZM86 127L102 122L106 128L89 131Z',
    'M58 130Q83 95 108 128L105 157L87 177L68 169Z'],
  'sancak.rogue.f': [[76,90,99,93],
    'M111 112L100 76L87 65L60 95L42 116L21 126L-36 161L-64 198L-92 224L-54 167L14 95L23 43Q41 15 64 29L95 38Q125 49 111 112Z',
    'M38 78L90 54L114 73L103 117L86 140L57 135Z'],
  'sancak.mage.m': [[96,114,119,114],
    'M78 115L70 90Q96 45 132 80L137 110L127 108L120 89Q105 98 92 90L85 109L92 143L104 134L118 141L128 117L131 149L108 169L81 148Z',
    'M74 99L103 84L136 98L129 139L107 161L80 140ZM-73 335L-26 335L-25 389L-79 388ZM188 306L227 286L234 353L202 365Z'],
  'sancak.mage.f': [[91,105,117,105],
    'M57 132Q67 46 106 55Q142 50 153 130L128 170L123 146L134 116L122 89Q103 63 84 93L74 115L88 163L55 148Z',
    'M74 95L110 66L136 101L126 134L106 158L84 140ZM-80 266H-27V315H-80ZM209 359H253V441H209Z'],
  'sancak.priest.m': [[103,72,129,72],
    'M84 79Q70 26 105 24Q148 10 154 68L143 82L132 49L97 48L91 73L98 106L115 96L133 106L144 84L139 115L115 131L90 112Z',
    'M80 69L99 42L146 48L154 80L132 127L94 122Z'],
  'sancak.priest.f': [[101,73,129,73],
    'M33 111L70 70Q78 8 121 20Q162 14 164 68L182 117L153 132L125 129L146 82L137 46L98 46L85 84L104 130L72 118L9 180L-38 193L-34 153Z',
    'M84 64L109 59L115 66L141 59L147 90L123 144L101 133L88 98Z'],
  'ocak.warrior.m': [[106,116,134,116],
    'M91 110L103 104L118 111L117 116L98 112ZM122 111L141 105L148 112L125 116Z'],
  'ocak.warrior.f': [[123,74,148,74],
    'M102 63Q100 12 135 16Q171 16 171 58L161 66L154 41Q130 50 114 40L109 58L108 114L82 173L96 100Z'],
  'ocak.rogue.m': [[75,132,92,132],
    'M64 127L69 123L81 127L81 131L66 130ZM85 127L101 122L101 130L87 131Z'],
  'ocak.rogue.f': [[54,87,82,85],
    'M39 79Q28 41 71 22Q95 -9 118 40Q149 84 195 103L215 142L166 113L121 82L99 64L92 81L81 57L48 61L44 86Z'],
  'ocak.mage.m': [[85,102,108,102],
    'M68 94Q65 51 101 57Q130 55 126 92L116 81L113 73L95 81L79 73ZM64 110L84 137L98 133L115 139L129 114L142 178L127 168L105 220L93 180L81 191L63 143Z'],
  'ocak.mage.f': [[82,111,106,112],
    'M46 92Q53 53 88 59Q124 58 120 104L111 86L88 84L65 106L72 165L53 137Z'],
  'ocak.priest.m': [[98,116,121,116],
    'M77 107Q77 66 104 67Q134 64 140 107L125 90L110 96L91 88ZM76 126L95 149L119 146L136 134L126 178L100 178Z'],
  'ocak.priest.f': [[105,67,134,67],
    'M85 55Q85 -8 136 13L159 42L145 61L135 34L101 40L91 70L93 103L80 126Z']
};

export function eyePoint(race, cls, gender) {
  const [x,y,u,v] = areas[sprKey(race,cls,gender)][0];
  return [ox+(x+u)/2,oy+(y+v)/2];
}

const rgb = s => /^#[a-f0-9]{6}$/i.test(s || '') && [1,3,5].map(i=>parseInt(s.slice(i,i+2),16));
const clamp = t => Math.max(0,Math.min(1,t));
function shade(tone, light, mid) {
  return light<mid ? tone*light/mid : tone+(255-tone)*(light-mid)/(255-mid);
}
// 128 birimlik saç ekleri göz çizgisinden, sakallar ağız merkezinden hizalanır.
// Her satırda merkez, yükseklik, genişlik ve düşey ölçek var.
const strands = [
  null, [65,90,103,.99], [64,89,106,1.04], [58,66,150,1.03],
  [50,66,160,1.06], [60,67,175,1.02], [62,72,164,1.04],
  [64,74,164,1.04], [57,66,173,1.04], [62,76,131,1.07]
];
const facial = [
  null, [64,65,95,1], [64,65,95,1], [64,62,94,1],
  [64,49,69,1], [64,61,95,1], [64,24,82,1]
];
const layers = new Map();
const repairs = {
  'ocak.mage.f': [217,158],
  'ocak.mage.m': [249,155],
  'ocak.warrior.f': [263,94],
  'sancak.mage.f': [287,162]
};
function layer(type, id) {
  return id ? kitLayer('nb3_' + type + '_' + id) : null;
}
function kitLayer(key) {
  const source = r4Url('kit:' + key);
  if (!source) return null;
  if (!layers.has(source)) {
    const pic = new Image();
    pic.src = source;
    layers.set(source, pic.decode().then(() => pic).catch(() => null));
  }
  return layers.get(source);
}
if (typeof window !== 'undefined') window.addEventListener('dd-r4-geri', () => layers.clear());

function addLayer(ctx, image, anchor, x, y, scale, color) {
  if (!image || !anchor) return;
  const [cx,cy,size,stretch] = anchor;
  const w = scale * size, h = w * stretch;
  const tmp = document.createElement('canvas');
  tmp.width = Math.round(w * 1.5);
  tmp.height = Math.round(h * 1.5);
  const c = tmp.getContext('2d');
  if (!c) return;
  c.imageSmoothingQuality = 'high';
  c.drawImage(image,0,0,tmp.width,tmp.height);
  const pixels = c.getImageData(0,0,tmp.width,tmp.height), p = pixels.data;
  for (let i=0; i<p.length; i+=4) {
    if (!p[i+3]) continue;
    const light = .27*p[i]+.62*p[i+1]+.11*p[i+2];
    for (let channel=0;channel<3;channel++) p[i+channel] = shade(color[channel],light,85);
  }
  c.putImageData(pixels,0,0);
  ctx.drawImage(tmp,x-w*cx/128,y-h*cy/128,w,h);
}

// Keşif ve ayarlar küçük önizlemelerde de kayıttaki renk ve ekleri izler.
export function playerPreview(player, place) {
  const char = player?.char;
  if (!char) return '';
  const race = char.race || player.faction, gender = char.look?.gender ?? char.gender;
  const src = sprUrl(race, char.cls, gender);
  if (!src) return '';
  queueMicrotask(() => {
    const im = document.querySelector('#page [data-preview="' + place + '"]');
    if (im?.getAttribute('src') === src) paintLook(im,race,char.cls,gender,char.look || char);
  });
  return `<img data-preview="${place}" src="${src}" alt="" draggable="false">`;
}

export function dressedFigure(race, cls, gender, label, look) {
  return tamBoyFigur(race, cls, gender, label, look && (im => paintLook(im,race,cls,gender,look)));
}

const pending = new WeakMap();
export function paintLook(im, race, cls, gender, look) {
  const token = {};
  pending.set(im,token);
  const host = im.parentElement;
  host.querySelector('.hero-tone')?.remove();
  const base = lookDefault(race,cls,gender);
  const dye = k => look?.[k] !== base[k] && rgb(look?.[k]);
  const hair = dye('hairColor'), skin = dye('skin'), eyes = dye('eyeColor');
  if (!sprYeni(race,cls,gender)) return;
  // İki suikastçının kapüşonu saçın üstünde kalır.
  const cut = cls === 'rogue' && gender === 'm' ? 0 : look?.hair || 0;
  const chin = gender === 'm' ? look?.beard || 0 : 0;
  const top = layer('hair',cut), bottom = layer('beard',chin);
  const id = sprKey(race,cls,gender), patch = repairs[id];
  const repair = patch && kitLayer('nb4_' + id.replaceAll('.', '_'));
  if (!(hair || skin || eyes || top || bottom || repair)) return;
  const tone = rgb(look?.hairColor) || rgb(base.hairColor);
  const [points,locks,face] = areas[id];
  const paint = async () => {
    const [locksImage,beardImage,retouch] = await Promise.all([top,bottom,repair]);
    if (pending.get(im) !== token || !sprYeni(race,cls,gender) || !host.isConnected || im.naturalWidth !== 512 || im.naturalHeight !== 768) return;
    const out = document.createElement('canvas');
    out.className = 'hero-tone';
    out.width = 512; out.height = 768;
    const ctx = out.getContext('2d',{willReadFrequently:true});
    if (!ctx) return;
    const orc = race === 'ocak';
    // Yeni çene ve örgüler de oyuncunun renk seçimlerini izler.
    const drawBase = () => {
      ctx.drawImage(im,0,0);
      if (retouch) {
        ctx.clearRect(...patch,retouch.width,retouch.height);
        ctx.drawImage(retouch,...patch);
        out.dataset.retouch = id;
      }
    };
    if (!skin && !eyes && !hair) {
      drawBase();
    } else {
      ctx.save(); ctx.translate(ox,oy);
      // Yumuşak geçiş yalnızca boya sınırına uygulanır. Kaynak resim filtrelenmez.
      ctx.filter = 'blur(2.2px)';
      if (skin && face) { ctx.fillStyle = '#0f0'; ctx.fill(new Path2D(face)); }
      if (hair || skin) { ctx.fillStyle = '#f00'; ctx.fill(new Path2D(locks)); }
      ctx.filter = 'blur(.6px)';
      if (eyes || skin) for (let i=0;i<4;i+=2) {
        ctx.fillStyle='#00f'; ctx.beginPath();
        ctx.ellipse(points[i],points[i+1],3.3,1.95,0,0,Math.PI*2); ctx.fill();
      }
      ctx.restore();
      const st = ctx.getImageData(0,0,512,768).data;
      ctx.clearRect(0,0,512,768); drawBase();
      const pixels = ctx.getImageData(0,0,512,768), p = pixels.data;
      const brow = cls==='rogue' && gender==='m' || orc && cls==='warrior' && gender==='m';
      const hairMid = cls==='mage' && gender==='f' && !orc ? 168 : 132;
      const shaved = retouch && id === 'ocak.mage.m';
      for (let i=0;i<p.length;i+=4) {
        if (!p[i+3]) continue;
        const r=p[i], g=p[i+1], b=p[i+2], light = .27*r+.62*g+.11*b;
        const alpha = st[i+3]/255;
        // Eski örgü maskesi yeni çıplak çeneyi saç rengine boyamamalı.
        const chinArea = shaved && i >= 162*512*4 && i < 251*512*4
          && (i/4)%512 >= 258 && (i/4)%512 < 301;
        const hairZone = chinArea ? 0 : st[i]*alpha/255, eyeZone = st[i+2]*alpha/255;
        let skinZone = st[i+1]*alpha/255;
        if (orc) {
          // Zeytin tonlarını sarı metalden ayır.
          skinZone = clamp((g-.84*r)/18)*clamp((r-b-4)/20)*clamp((g-b-6)/26)*(1-hairZone-eyeZone);
        } else {
          skinZone *= clamp((r-b-4)/27)*clamp((light-17)/36);
        }
        // Kapüşon altında ve kazınmış saçta görünen kaşlara hafif renk ver.
        const h = hair ? hairZone*(brow ? .32 : .72)*clamp((light-7)/37) : 0;
        const e = eyes ? eyeZone*.65 : 0;
        const s = skin ? skinZone*.93 : 0;
        if (!(s+h+e)) continue;
        const weight = clamp((254-light)/45);
        for(let c=0;c<3;c++) {
          const source = p[i+c];
          p[i+c]+=weight*((h ? h*(shade(hair[c],light,hairMid)-source) : 0)
            +(s ? s*(shade(skin[c],light,orc ? 134 : 177)-source) : 0)
            +(e ? e*(shade(eyes[c],light,121)-source) : 0));
        }
      }
      ctx.putImageData(pixels,0,0);
    }
    const [x,y,u,v] = points, mx = ox+(x+u)/2, my = oy+(y+v)/2;
    const scale = Math.min(1.1,Math.max(.89,(u-x)/24));
    ctx.save();
    ctx.translate(mx,my);
    ctx.rotate(Math.atan2(v-y,u-x));
    if (locksImage) {
      // Göz çevresinden geçen uzun tutamları alın ve şakaklarla sınırla.
      ctx.save();
      const brow = 20*scale;
      ctx.beginPath();
      ctx.rect(-120,-115,240,230);
      ctx.roundRect(-brow,-6,brow*2,43,11);
      ctx.clip('evenodd');
      addLayer(ctx,locksImage,strands[cut],0,0,scale,tone);
      ctx.restore();
    }
    if (beardImage) {
      const mouth = orc ? (cls==='warrior' ? 30 : 24) : 25;
      ctx.save();
      if (orc) {
        ctx.beginPath();
        ctx.rect(-110,-50,220,185);
        ctx.ellipse(0,mouth,cls==='warrior'?17:13,cls==='warrior'?9:5,0,0,Math.PI*2);
        ctx.clip('evenodd');
      }
      addLayer(ctx,beardImage,facial[chin],0,mouth,scale,tone);
      ctx.restore();
    }
    ctx.restore();
    out.dataset.hair = String(locksImage ? cut : 0);
    out.dataset.beard = String(beardImage ? chin : 0);
    host.appendChild(out);
  };
  if (im.complete && im.naturalWidth) paint();
  else im.addEventListener('load',paint,{once:true});
}

// Oluşturma ve seçim, aynı çizimi ve aynı göz hizasını kullanır.
export function inspectButton(action) {
  return `<button class="look-zoom" ${action} aria-label="Yakından bak" aria-pressed="false">
      <svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
        <circle cx="13" cy="13" r="9"/><path d="M20 20L28 28M9 13H17"/><path d="M13 9V17"/>
      </svg>
    </button>`;
}
export function toggleInspect(button) {
  const active = button.getAttribute('aria-pressed') !== 'true';
  button.setAttribute('aria-pressed', String(active));
  button.setAttribute('aria-label', active ? 'Tam boy göster' : 'Yakından bak');
  return active;
}
export function inspectHero(h, race, cls, gender, left, top, width, height, minScale) {
  const [x,y] = eyePoint(race, cls, gender);
  const scale = Math.max(minScale, Math.min(width / 165, height / 191));
  h.parentElement.style.cssText = `left:${left}px;top:${top}px;width:${width}px;height:${height}px`;
  h.style.cssText = `--axis:50%;width:${512*scale}px;height:${768*scale}px;left:${width/2-x*scale}px;top:${height*.392-y*scale}px`;
}
