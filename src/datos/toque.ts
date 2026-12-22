/* Cómo tocan los músicos de BRID: viradas con la fuerza de cada golpe, y cuánto varían el tiempo y el volumen.
   Medido en los solos de samba y partido alto. Método y límites en TOQUES.md, «Toque medido». */

/** Viradas por instrumento: [golpes, fuerza]. Fuerza: un dígito por golpe, de 1 a 9; 5 es la fuerza normal de ese golpe. */
export const VIRADAS_BRID: Record<string, [string, string][]> = {
  repique: [
    /* S1-RP3-04-VSA */
    ['tdO.O.dtsdOOOOdt', '819.9.9151151975'],
    ['sdOOtdd.sdOOOOdt', '5791817.53173998'],
    ['tsdttdOOOOO.OOdt', '15328391599.1998'],
    ['tdOOsdd.sdOOOOdt', '8791919.51391998'],
    ['sdO.O.dtsdOOOOdO', '919.9.9193171973'],
    ['tOtOtOtOtOtOtOd.', '815121515181897.'],
    /* S3-RP1-04-VPA */
    ['.sOOOOO.O.dOOO.d', '.187559.5.8578.5'],
    ['.sO.dOO.O.sO.d.O', '.65.538.3.97.8.5'],
    ['Od.dO.OO.OO.OO.d', '55.58.83.59.18.5'],
    ['.sOOOOO.sOOOO.sO', '.457327.43327.65'],
    ['OOO.d.dOOO.d.OOO', '538.5.1323.8.117'],
    ['d.O..sOOOOOd.sdO', '5.3..4552215.612'],
  ],
  tamborim: [
    /* S3-TB2-04-VPA */
    ['XxxX.x.X.xX..X.x', '8558.5.8.97..3.5'],
    ['XxxX...XxxX..xxx', '5557...3997..995'],
    ['X..X..X.X.X.X..X', '5..3..5.5.3.7..7'],
    ['xXX..X..xXX.X.xX', '527..5..525.7.58'],
    ['X.X.xxXXX.X.xxxX', '8.9.55277.8.5595'],
    ['X.X..XxxXX.XXX.X', '5.9..25532.375.5'],
  ],
  agogo: [
    /* S1-AG1-04-VPA */
    ['.AAA.B.B.A.ABBB.', '.755.9.9.9.3339.'],
    ['BBBABBBABBBABBB.', '375113511531117.'],
    ['BBBA...AAAAB....', '7331...11339....'],
    ['AB.AB.AB.AB.AB..', '59.59.79.39.39..'],
    ['BBBAABBABBBABBB.', '335931393337355.'],
    ['A.A.BB.A.A.ABBB.', '7.9.79.9.9.9159.'],
    ['AABB...AABBBBBB.', '7359...95359359.'],
  ],
};

/* La fuerza se busca por mitades, porque el motor a veces une la mitad de una virada con la de otra */
const FUERZA: Record<string, Record<string, string>> = {};
for (const [id, l] of Object.entries(VIRADAS_BRID)) for (const [p, f] of l) for (const a of [0, 8]) (FUERZA[id] ??= {})[p.slice(a, a + 8)] ??= f.slice(a, a + 8);

/** Volumen del golpe x de una virada: 0,6 a 1,4. 1 si esa virada no tiene fuerza medida. */
export const fuerza = (id: string, p: string, x: number): number => {
  const f = FUERZA[id]?.[p.slice(x & 8, (x & 8) + 8).replace(/M/g, 'O')]?.[x & 7];
  return f && f !== '.' ? .5 + +f / 10 : 1;
};

/** Acento de cada semicorchea del tiempo, en dB, para golpes de la misma letra. Solo donde la medida es confiable. */
export const ACENTO: Record<string, number[]> = {
  pandeiro: [.6, -.9, -.4, .4],
  pandeiro2: [.6, -.9, -.4, .4],
  tamborim: [.2, -1, -.1, .4],
  reco: [.5, -1.7, 0, 1.9],
  caixa: [-.6, 0, .1, 1.2],
};

/** Llamada que crece: de casi igual que una virada al partir, a unos 4 dB más en el último paso */
export const crece = (x: number): number => 1.02 + .55 * x / 15;

/** Variación de un golpe a otro. Los músicos medidos varían unos 12 ms: solos con metrónomo.
    Aquí va mucho menos: con 6 ms la banda sonaba suelta y el usuario eligió de oído el tiempo firme. */
export const VARIA = {
  ms: 1.4,
  /** Cuánto se parece la desviación de un golpe a la del anterior (medido: 0,33 a 0,80) */
  sigue: .65,
  db: 1.1,
};
