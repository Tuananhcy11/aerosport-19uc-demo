export function art(kind='racket',color='#df493b',view=0){
 const object=kind==='shoe'?`<path d="M74 144 Q97 163 131 120 L154 133 171 179 239 199 Q266 205 267 226 L73 226 Q55 211 62 180Z" fill="${color}" stroke="#253b32" stroke-width="4"/><path d="M64 218H267V236H66Z" fill="#fff" stroke="#253b32" stroke-width="3"/><path d="M129 151L169 162M137 164L177 175M145 178L184 188" stroke="#fff" stroke-width="8"/><path d="M84 179L106 185 111 213" fill="none" stroke="#fff" stroke-width="10"/>`:kind==='shirt'?`<path d="M115 68L77 82 37 132 81 162 103 138 103 249 218 249 218 138 240 162 284 132 244 82 205 68Q160 98 115 68Z" fill="${color}" stroke="#263e34" stroke-width="4"/><path d="M133 75Q160 117 188 75" fill="none" stroke="#f8f7ee" stroke-width="9"/><text x="124" y="156" fill="#fff" font-size="16" font-weight="800">AERO</text>`:kind==='bag'?`<rect x="91" y="71" width="144" height="199" rx="38" fill="${color}" stroke="#263e34" stroke-width="4"/><path d="M137 72V53Q160 31 187 53V72" fill="none" stroke="#263e34" stroke-width="10"/><rect x="108" y="161" width="110" height="79" rx="15" fill="#e3e6ce"/><path d="M116 177H211M105 119H220" stroke="#263e34" stroke-width="3"/><text x="124" y="144" fill="#fff" font-size="16" font-weight="800">AERO</text>`:kind==='grip'?`<g transform="rotate(-18 160 160)"><rect x="107" y="80" width="110" height="168" rx="35" fill="${color}" stroke="#263e34" stroke-width="4"/><path d="M109 110L215 142M108 146L214 178M108 184L212 214" stroke="#fff" stroke-width="9"/><ellipse cx="162" cy="84" rx="54" ry="19" fill="#efe7cf" stroke="#263e34" stroke-width="4"/></g>`:`<g transform="rotate(26 160 160)"><ellipse cx="160" cy="104" rx="55" ry="76" fill="#fff9" stroke="${color}" stroke-width="10"/><path d="M160 180V262" stroke="#263e34" stroke-width="8"/><rect x="152" y="235" width="16" height="58" rx="5" fill="#263e34"/><path d="M130 46V162M145 34V176M160 29V179M175 34V176M190 46V162M108 70H211M105 90H215M105 110H215M108 130H211M117 150H203" stroke="#263e34" stroke-width="1" opacity=".6"/></g>`;
 return `<svg viewBox="0 0 320 320" role="img" aria-label="Minh họa sản phẩm ${kind}" xmlns="http://www.w3.org/2000/svg"><ellipse cx="165" cy="283" rx="109" ry="17" fill="#203d2914"/><g transform="${view===1?'translate(-45 -60) scale(1.4)':view===2?'translate(10 0) rotate(-12 160 160)':''}">${object}</g></svg>`;
}
const patterns={0:'nnnwwnwnn',1:'wnnwnnnnw',2:'nnwwnnnnw',3:'wnwwnnnnn',4:'nnnwwnnnw',5:'wnnwwnnnn',6:'nnwwwnnnn',7:'nnnwnnwnw',8:'wnnwnnwnn',9:'nnwwnnwnn',A:'wnnnnwnnw',B:'nnwnnwnnw',C:'wnwnnwnnn',D:'nnnnwwnnw',E:'wnnnwwnnn',F:'nnwnwwnnn',G:'nnnnnwwnw',H:'wnnnnwwnn',I:'nnwnnwwnn',J:'nnnnwwwnn',K:'wnnnnnnww',L:'nnwnnnnww',M:'wnwnnnnwn',N:'nnnnwnnww',O:'wnnnwnnwn',P:'nnwnwnnwn',Q:'nnnnnnwww',R:'wnnnnnwwn',S:'nnwnnnwwn',T:'nnnnwnwwn',U:'wwnnnnnnw',V:'nwwnnnnnw',W:'wwwnnnnnn',X:'nwnnwnnnw',Y:'wwnnwnnnn',Z:'nwwnwnnnn','-':'nwnnnnwnw','*':'nwnnwnwnn'};
export function barcode(s){let x=12,rects='';for(let c of '*'+s+'*'){let p=patterns[c]||patterns['-'];[...p].forEach((b,i)=>{let w=b==='w'?3:1;if(i%2===0)rects+=`<rect x="${x}" y="0" width="${w}" height="46"/>`;x+=w});x+=1}return `<svg class="barcode" viewBox="0 0 ${x+12} 48" role="img" aria-label="Mã vạch Code 39 ${s}">${rects}</svg>`}

// QR Model 2, version 3-L, byte mode and mask 0. The demo payload is at most 53 bytes.
const size = 29;
const dataWords = 55;
const eccWords = 15;

function multiply(a, b) {
  let result = 0;
  for (; b; b >>>= 1) {
    if (b & 1) result ^= a;
    a = (a << 1) ^ (a & 128 ? 0x11d : 0);
  }
  return result;
}

function codewords(value) {
  const bytes = new TextEncoder().encode(value);
  if (bytes.length > 53) throw new RangeError('Nội dung QR vượt giới hạn của bản demo.');
  const bits = [];
  const append = (value, length) => {
    for (let i = length - 1; i >= 0; i--) bits.push((value >>> i) & 1);
  };
  append(4, 4);
  append(bytes.length, 8);
  for (const byte of bytes) append(byte, 8);
  append(0, 4);
  for (let pad = 0xec; bits.length < dataWords * 8; pad ^= 0xfd) append(pad, 8);

  const words = [];
  for (let i = 0; i < bits.length; i += 8) {
    words.push(bits.slice(i, i + 8).reduce((byte, bit) => byte * 2 + bit, 0));
  }

  // Build the generator polynomial, then divide to obtain the QR error-correction words.
  let generator = [1];
  for (let i = 0, root = 1; i < eccWords; i++, root = multiply(root, 2)) {
    const next = Array(generator.length + 1).fill(0);
    generator.forEach((coefficient, j) => {
      next[j] ^= coefficient;
      next[j + 1] ^= multiply(coefficient, root);
    });
    generator = next;
  }
  const remainder = [...words, ...Array(eccWords).fill(0)];
  for (let i = 0; i < words.length; i++) {
    const factor = remainder[i];
    generator.forEach((coefficient, j) => { remainder[i + j] ^= multiply(coefficient, factor); });
  }
  return [...words, ...remainder.slice(words.length)];
}

function matrix(value) {
  const words = codewords(value);
  const grid = Array.from({length: size}, () => Array(size).fill(null));
  for (let i = 0; i < size; i++) grid[6][i] = grid[i][6] = i % 2 === 0;
  for (const [cx, cy] of [[3, 3], [size - 4, 3], [3, size - 4]]) {
    for (let y = Math.max(0, cy - 4); y <= Math.min(size - 1, cy + 4); y++) {
      for (let x = Math.max(0, cx - 4); x <= Math.min(size - 1, cx + 4); x++) {
        const distance = Math.max(Math.abs(x - cx), Math.abs(y - cy));
        grid[y][x] = distance !== 2 && distance !== 4;
      }
    }
  }
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) grid[22 + dy][22 + dx] = Math.max(Math.abs(dx), Math.abs(dy)) !== 1;
  }

  const format = i => Boolean((0x77c4 >>> i) & 1);
  for (let i = 0; i < 6; i++) grid[i][8] = format(i);
  grid[7][8] = format(6);
  grid[8][8] = format(7);
  grid[8][7] = format(8);
  for (let i = 9; i < 15; i++) grid[8][14 - i] = format(i);
  for (let i = 0; i < 8; i++) grid[8][size - 1 - i] = format(i);
  for (let i = 8; i < 15; i++) grid[size - 15 + i][8] = format(i);
  grid[size - 8][8] = true;

  let bit = 0;
  for (let right = size - 1; right > 0; right -= 2) {
    if (right === 6) right--;
    const upward = ((right + 1) & 2) === 0;
    for (let row = 0; row < size; row++) {
      const y = upward ? size - 1 - row : row;
      for (let x = right; x >= right - 1; x--) {
        if (grid[y][x] !== null) continue;
        const dark = ((words[bit >>> 3] ?? 0) >>> (7 - (bit % 8))) & 1;
        grid[y][x] = Boolean(dark ^ ((x + y) % 2 === 0));
        bit++;
      }
    }
  }
  return grid;
}

export function paymentQr(transaction) {
  const value = `AEROSPORT DEMO ${transaction.id} ${transaction.amount} VND`;
  const path = matrix(value).flatMap((row, y) => row.map((dark, x) => dark ? `M${x + 4},${y + 4}h1v1h-1z` : '')).join('');
  return `<svg class="payment-qr" viewBox="0 0 37 37" role="img" aria-label="Mã QR thanh toán mô phỏng" shape-rendering="crispEdges"><rect width="37" height="37" fill="white"/><path fill="black" d="${path}"/></svg>`;
}
