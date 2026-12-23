
/* ---------- Dibujos ---------- */
export const barrel = (x: number, y: number, w: number, h: number, c: string, rod = '') => `<path d="M${x} ${y}v${h}a${w / 2} ${w / 7} 0 0 0 ${w} 0v-${h}z" fill="${c}"/><path d="M${x + w * .72} ${y}v${h + w * .12}a${w / 2} ${w / 7} 0 0 0 ${w * .28} -${w * .12}v-${h}z" fill="#0003"/>${[.12, .38, .64, .88].map(k => `<path d="M${x + w * k} ${y + 6}v${h}" stroke="#eee" stroke-width="2"/>`).join('')}<ellipse cx="${x + w / 2}" cy="${y}" rx="${w / 2}" ry="${w / 7}" fill="#fff6e0" stroke="#24110c" stroke-width="3"/>${rod}`;

export const pand = (c: string) => `<circle cx="60" cy="50" r="44" fill="${c}"/><circle cx="60" cy="50" r="35" fill="#fff6e0"/><path d="M85 26A35 35 0 0 1 36 75A44 44 0 0 0 85 26" fill="#0001"/>${[0, 72, 144, 216, 288].map(a => `<g transform="rotate(${a} 60 50)"><rect x="50" y="4" width="20" height="9" rx="2" fill="#24110c"/><path d="M52 7h16M52 10h16" stroke="#e8e8e8" stroke-width="2"/></g>`).join('')}`;

/** Tambor de lado, como se toca con la mano: el parche mira a la izquierda. */
export const lateral = (x: number, y: number, w: number, h: number, c: string) => `<g transform="rotate(-14 60 50)"><path d="M${x} ${y}h${w}a${h / 7} ${h / 2} 0 0 1 0 ${h}h-${w}z" fill="${c}"/><path d="M${x} ${y + h * .72}h${w + h / 9}a${h / 7} ${h / 2} 0 0 1 -${h / 9} ${h * .28}h-${w}z" fill="#0003"/>${[.12, .38, .64, .88].map(k => `<path d="M${x + 6} ${y + h * k}h${w}" stroke="#eee" stroke-width="2"/>`).join('')}<ellipse cx="${x}" cy="${y + h / 2}" rx="${h / 7}" ry="${h / 2}" fill="#fff6e0" stroke="#24110c" stroke-width="3"/></g>`;

export const ART: Record<string, string> = {
  surdo: barrel(18, 22, 84, 56, '#0a56c2'),
  surdo2: barrel(24, 24, 72, 54, '#118a7e'),
  surdo3: barrel(30, 26, 60, 50, '#d98a2b'),
  apito: '<path d="M10 34H66A28 28 0 1 1 38 62V52H10Z" fill="#b9bec4" stroke="#24110c" stroke-width="4" stroke-linejoin="round"/><circle cx="66" cy="62" r="11" fill="#24110c"/><path d="M40 34V20H58V34" fill="#8fa3b0" stroke="#24110c" stroke-width="4"/>',
  tantan: lateral(22, 24, 80, 52, '#8a4a1e'),
  repique: lateral(42, 28, 34, 46, '#c91f16'),
  repinique: barrel(30, 22, 60, 52, '#8fa3b0'),
  caixa: barrel(22, 36, 76, 26, '#b9bec4', '<path d="M50 32L98 4M66 34L112 12" stroke="#8a4a1e" stroke-width="5" stroke-linecap="round"/>'),
  cuica: barrel(30, 24, 60, 52, '#118a7e', '<path d="M60 24V2" stroke="#8a4a1e" stroke-width="5" stroke-linecap="round"/>'),
  pandeiro: pand('#c91f16'),
  pandeiro2: pand('#0a56c2'),
  tamborim: '<ellipse cx="52" cy="60" rx="38" ry="30" fill="#24110c"/><ellipse cx="52" cy="54" rx="38" ry="30" fill="#c91f16"/><ellipse cx="52" cy="52" rx="32" ry="25" fill="#fff6e0"/><path d="M58 50L112 10" stroke="#8a4a1e" stroke-width="6" stroke-linecap="round"/>',
  ganza: '<g transform="rotate(-18 60 50)"><rect x="8" y="32" width="104" height="38" rx="8" fill="#b9bec4"/><rect x="8" y="56" width="104" height="14" rx="6" fill="#0003"/><rect x="8" y="32" width="14" height="38" rx="5" fill="#c91f16"/><rect x="98" y="32" width="14" height="38" rx="5" fill="#c91f16"/></g>',
  reco: `<rect x="10" y="30" width="100" height="46" rx="6" fill="#8a4a1e"/>${[40, 53, 66].map(y => `<path d="M16 ${y}h88" stroke="#e8e8e8" stroke-width="7" stroke-dasharray="3 2"/>`).join('')}<path d="M70 62L104 6" stroke="#24110c" stroke-width="5" stroke-linecap="round"/>`,
  cavaquinho: '<g transform="rotate(-28 60 50)"><rect x="62" y="44" width="52" height="9" fill="#24110c"/><rect x="108" y="40" width="14" height="17" rx="3" fill="#8a4a1e"/><path d="M4 48C2 22 28 20 38 30C46 24 68 24 68 48S46 72 38 67C28 77 2 74 4 48Z" fill="#d98a2b" stroke="#24110c" stroke-width="3"/><circle cx="46" cy="48" r="9" fill="#24110c"/><path d="M18 46H114M18 50H114" stroke="#fff6e0" stroke-width="1.5"/><path d="M18 38V58" stroke="#24110c" stroke-width="5"/></g>',
  baixo: '<g transform="rotate(12 60 50)"><rect x="56" y="-14" width="8" height="52" fill="#24110c"/><circle cx="60" cy="-16" r="6" fill="#24110c"/><path d="M60 26C74 26 80 34 77 44C74 52 80 56 85 64C92 80 80 98 60 98C40 98 28 80 35 64C40 56 46 52 43 44C40 34 46 26 60 26Z" fill="#a85420" stroke="#24110c" stroke-width="3"/><path d="M57 -8V84M63 -8V84" stroke="#fff6e0" stroke-width="1.6"/><path d="M48 60q-5 8 0 16M72 60q5 8 0 16" fill="none" stroke="#24110c" stroke-width="3"/><path d="M50 80H70" stroke="#24110c" stroke-width="4"/></g>',
  pratos: '<path d="M60 40V98M42 98H78" stroke="#8fa3b0" stroke-width="5" stroke-linecap="round"/><ellipse cx="60" cy="38" rx="52" ry="13" fill="#ffcf4a" stroke="#24110c" stroke-width="3" transform="rotate(-10 60 38)"/><ellipse cx="60" cy="33" rx="13" ry="7" fill="#ffe7a0" stroke="#24110c" stroke-width="2.5" transform="rotate(-10 60 33)"/>',
  carrilhao: '<rect x="6" y="14" width="108" height="11" rx="4" fill="#8a4a1e" stroke="#24110c" stroke-width="3"/><path d="M15 27V94M26 27V88M37 27V81M48 27V74M59 27V67M70 27V61M81 27V55M92 27V49M103 27V44" stroke="#dfe9ef" stroke-width="6" stroke-linecap="round"/>',
  violao: '<g transform="rotate(-28 60 50)"><rect x="66" y="44" width="54" height="10" fill="#24110c"/><rect x="114" y="39" width="15" height="20" rx="3" fill="#5d2c12"/><path d="M-6 49C-8 12 30 12 40 26C50 16 74 20 74 49S50 82 40 72C30 86 -8 86 -6 49Z" fill="#a8541f" stroke="#24110c" stroke-width="3"/><circle cx="50" cy="49" r="11" fill="#24110c"/><path d="M12 46H122M12 52H122" stroke="#fff6e0" stroke-width="1.5"/><path d="M12 36V62" stroke="#24110c" stroke-width="6"/></g>',
  banjo: '<g transform="rotate(-28 60 50)"><rect x="58" y="44" width="56" height="9" fill="#24110c"/><rect x="108" y="40" width="14" height="17" rx="3" fill="#8a4a1e"/><circle cx="34" cy="48" r="31" fill="#b9bec4" stroke="#24110c" stroke-width="3"/><circle cx="34" cy="48" r="24" fill="#fff6e0"/><path d="M20 46H114M20 50H114" stroke="#24110c" stroke-width="1.5"/><path d="M22 38V58" stroke="#8a4a1e" stroke-width="5"/></g>',
  palmas: '<g stroke="#24110c" stroke-width="3" stroke-linejoin="round"><path d="M22 88L18 52Q16 40 25 38L44 14Q50 8 54 15L70 52L58 90Z" fill="#c9772b"/><path d="M98 90L102 54Q104 42 95 40L76 16Q70 10 66 17L50 54L62 92Z" fill="#f0b27a"/></g><path d="M60 2V-6M42 4L37 -3M78 4L83 -3" stroke="#fff6e0" stroke-width="4" stroke-linecap="round"/>',
  asalato: '<path d="M34 58C40 4 82 4 86 50" fill="none" stroke="#fff6e0" stroke-width="5"/><circle cx="34" cy="66" r="25" fill="#c9772b" stroke="#24110c" stroke-width="4"/><circle cx="86" cy="62" r="25" fill="#d98a2b" stroke="#24110c" stroke-width="4"/><path d="M12 60Q34 76 56 60M64 56Q86 72 108 56" fill="none" stroke="#24110c" stroke-width="4"/>',
  agogo: '<path d="M34 34C34 4 88 4 86 30" fill="none" stroke="#24110c" stroke-width="6"/><path d="M34 30L10 88H58Z" fill="#b9bec4"/><path d="M34 30L42 88H58Z" fill="#0003"/><path d="M86 28L70 70H102Z" fill="#d9dde0"/><path d="M86 28L92 70H102Z" fill="#0003"/>',
  aro: barrel(22, 40, 76, 30, '#b9bec4', '<path d="M34 46L116 24" stroke="#8a4a1e" stroke-width="8" stroke-linecap="round"/>'),
  triangulo: '<path d="M60 2V16" stroke="#fff6e0" stroke-width="3"/><path d="M78 86H22L60 18L95 80" fill="none" stroke="#dfe9ef" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M66 60L112 44" stroke="#8fa3b0" stroke-width="6" stroke-linecap="round"/>'
};

