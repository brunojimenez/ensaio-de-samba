/* «Para cantar encima»: canciones conocidas que calzan con cada ritmo. Solo título y crédito: nada de melodía, letra, acordes ni grabaciones,
   porque casi todas están protegidas. Qué ritmo le toca a cada una es criterio propio. Autores confirmados en diciembre de 2026: docs/MUSICA.md */
export interface ParaCantar { t: string; de: string; /** aclaración, se traduce */ nota?: string }

export const ENCIMA: Record<string, ParaCantar[]> = {
  Pagode: [
    { t: 'Coração em desalinho', de: 'Monarco, Ratinho' },
    { t: 'Deixa a vida me levar', de: 'Serginho Meriti, Eri do Cais' },
    { t: 'O show tem que continuar', de: 'Arlindo Cruz, Sombrinha, Luiz Carlos da Vila' },
    { t: 'Verdade', de: 'Nelson Rufino, Carlinhos Santana' },
    { t: 'Lucidez', de: 'Jorge Aragão, Cleber Augusto' },
    { t: 'Conselho', de: 'Adilson Bispo, Zé Roberto' },
  ],
  'Partido alto': [
    { t: 'Madalena do Jucu', de: 'Congo do Espírito Santo', nota: 'Conocida por Martinho da Vila' },
    { t: 'Canta, canta, minha gente', de: 'Martinho da Vila' },
    { t: 'Batuque na cozinha', de: 'João da Baiana' },
    { t: 'Casa de bamba', de: 'Martinho da Vila' },
    { t: 'Caviar', de: 'Luiz Grande, Barbeirinho do Jacarezinho, Marcos Diniz' },
    { t: 'Bagaço da laranja', de: 'Arlindo Cruz, Zeca Pagodinho' },
  ],
  'Roda de samba': [
    { t: 'Trem das onze', de: 'Adoniran Barbosa' },
    { t: 'Foi um rio que passou em minha vida', de: 'Paulinho da Viola' },
    { t: 'Vou festejar', de: 'Jorge Aragão, Dida, Neoci' },
  ],
  Baiano: [
    { t: 'Magalenha', de: 'Carlinhos Brown' },
    { t: 'Reconvexo', de: 'Caetano Veloso' },
    { t: 'Alguém me avisou', de: 'Dona Ivone Lara' },
    { t: 'O que é que a baiana tem?', de: 'Dorival Caymmi' },
    { t: 'Samba da minha terra', de: 'Dorival Caymmi' },
  ],
  'Samba-enredo': [
    { t: 'Aquarela Brasileira', de: 'Silas de Oliveira' },
    { t: 'É hoje', de: 'Didi, Mestrinho' },
    { t: 'Vai passar', de: 'Chico Buarque, Francis Hime' },
  ],
  Batucada: [
    { t: 'Bum bum paticumbum prugurundum', de: 'Beto Sem Braço, Aluísio Machado' },
    { t: 'País tropical', de: 'Jorge Ben Jor' },
    { t: 'Liberdade, liberdade! Abre as asas sobre nós', de: 'Niltinho Tristeza, Preto Jóia, Vicentinho, Jurandir' },
    { t: 'Tristeza', de: 'Haroldo Lobo, Niltinho' },
    { t: 'Taj Mahal', de: 'Jorge Ben Jor' },
    { t: 'Fio Maravilha', de: 'Jorge Ben Jor' },
  ],
  'Samba lento': [
    { t: 'As rosas não falam', de: 'Cartola' },
    { t: 'Preciso me encontrar', de: 'Candeia' },
    { t: 'Não deixe o samba morrer', de: 'Edson Conceição, Aloísio Silva' },
  ],
  'Bossa nova': [
    { t: 'Garota de Ipanema', de: 'Tom Jobim, Vinicius de Moraes' },
    { t: 'Chega de saudade', de: 'Tom Jobim, Vinicius de Moraes' },
    { t: 'O barquinho', de: 'Roberto Menescal, Ronaldo Bôscoli' },
  ],
};
