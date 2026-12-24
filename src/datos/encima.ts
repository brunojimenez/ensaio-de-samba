/* «Para cantar encima»: canciones conocidas que calzan con cada ritmo. Solo título y crédito: nada de melodía, letra, acordes ni grabaciones,
   porque casi todas están protegidas. Qué ritmo le toca a cada una es criterio propio. Autores confirmados en diciembre de 2026: docs/MUSICA.md */
import { llano } from './canciones';

export interface ParaCantar { t: string; de: string; /** aclaración, se traduce */ nota?: string }

export const ENCIMA: Record<string, ParaCantar[]> = {
  Pagode: [
    { t: 'Coração em desalinho', de: 'Monarco, Ratinho' },
    { t: 'Deixa a vida me levar', de: 'Serginho Meriti, Eri do Cais' },
    { t: 'O show tem que continuar', de: 'Arlindo Cruz, Sombrinha, Luiz Carlos da Vila' },
    { t: 'Verdade', de: 'Nelson Rufino, Carlinhos Santana' },
    { t: 'Lucidez', de: 'Jorge Aragão, Cleber Augusto' },
    { t: 'Conselho', de: 'Adilson Bispo, Zé Roberto' },
    { t: 'Insensato destino', de: 'Acyr Marques, Chiquinho, Maurício Lins' },
    { t: 'A amizade', de: 'Djalma Falcão, Bicudo, Cleber Augusto' },
    { t: 'Cheia de manias', de: 'Luiz Carlos' },
    { t: 'Mulheres', de: 'Toninho Geraes' },
  ],
  'Partido alto': [
    { t: 'Madalena do Jucu', de: 'Congo do Espírito Santo', nota: 'Conocida por Martinho da Vila' },
    { t: 'Canta, canta, minha gente', de: 'Martinho da Vila' },
    { t: 'Batuque na cozinha', de: 'João da Baiana' },
    { t: 'Casa de bamba', de: 'Martinho da Vila' },
    { t: 'Caviar', de: 'Luiz Grande, Barbeirinho do Jacarezinho, Marcos Diniz' },
    { t: 'Bagaço da laranja', de: 'Arlindo Cruz, Zeca Pagodinho' },
    { t: 'Camarão que dorme a onda leva', de: 'Zeca Pagodinho, Arlindo Cruz, Beto Sem Braço' },
    { t: 'S.P.C.', de: 'Arlindo Cruz, Zeca Pagodinho' },
    { t: 'Maneiras', de: 'Sylvio da Silva' },
    { t: 'Malandragem dá um tempo', de: 'Adelzonilton, Popular P, Moacyr Bombeiro' },
  ],
  'Roda de samba': [
    { t: 'Trem das onze', de: 'Adoniran Barbosa' },
    { t: 'Foi um rio que passou em minha vida', de: 'Paulinho da Viola' },
    { t: 'Vou festejar', de: 'Jorge Aragão, Dida, Neoci' },
    { t: 'Coisinha do pai', de: 'Jorge Aragão, Almir Guineto, Luiz Carlos' },
    { t: 'A voz do morro', de: 'Zé Keti' },
    { t: 'Canto das três raças', de: 'Mauro Duarte, Paulo César Pinheiro' },
    { t: 'O sol nascerá', de: 'Cartola, Elton Medeiros' },
    { t: 'Timoneiro', de: 'Paulinho da Viola, Hermínio Bello de Carvalho' },
    { t: 'Volta por cima', de: 'Paulo Vanzolini' },
    { t: 'Tiro ao Álvaro', de: 'Adoniran Barbosa, Osvaldo Moles' },
  ],
  Baiano: [
    { t: 'Magalenha', de: 'Carlinhos Brown' },
    { t: 'Reconvexo', de: 'Caetano Veloso' },
    { t: 'Alguém me avisou', de: 'Dona Ivone Lara' },
    { t: 'O que é que a baiana tem?', de: 'Dorival Caymmi' },
    { t: 'Samba da minha terra', de: 'Dorival Caymmi' },
    { t: 'Yayá Massemba', de: 'Roberto Mendes, Capinam' },
    { t: 'Maracangalha', de: 'Dorival Caymmi' },
    { t: 'Você já foi à Bahia?', de: 'Dorival Caymmi' },
    { t: 'Saudade da Bahia', de: 'Dorival Caymmi' },
    { t: 'Ilha de Maré', de: 'Walmir Lima, Lupa' },
  ],
  'Samba-enredo': [
    { t: 'Aquarela Brasileira', de: 'Silas de Oliveira' },
    { t: 'É hoje', de: 'Didi, Mestrinho' },
    { t: 'Vai passar', de: 'Chico Buarque, Francis Hime' },
    { t: 'Peguei um Ita no Norte', de: 'Demá Chagas, Arizão, Bala, Guaracy, Celso Trindade' },
    { t: 'Os sertões', de: 'Edeor de Paula' },
    { t: 'Kizomba, festa da raça', de: 'Rodolpho, Jonas, Luiz Carlos da Vila' },
    { t: 'Contos de areia', de: 'Dedé da Portela, Norival Reis' },
    { t: 'Heróis da liberdade', de: 'Silas de Oliveira, Mano Décio da Viola, Manoel Ferreira' },
    { t: 'Lendas e mistérios da Amazônia', de: 'Catoni, Jabolô, Waltenir' },
    { t: 'O amanhã', de: 'João Sérgio' },
  ],
  Batucada: [
    { t: 'Bum bum paticumbum prugurundum', de: 'Beto Sem Braço, Aluísio Machado' },
    { t: 'País tropical', de: 'Jorge Ben Jor' },
    { t: 'Liberdade, liberdade! Abre as asas sobre nós', de: 'Niltinho Tristeza, Preto Jóia, Vicentinho, Jurandir' },
    { t: 'Tristeza', de: 'Haroldo Lobo, Niltinho' },
    { t: 'Taj Mahal', de: 'Jorge Ben Jor' },
    { t: 'Fio Maravilha', de: 'Jorge Ben Jor' },
    { t: 'Mas que nada', de: 'Jorge Ben Jor' },
    { t: 'Aquarela do Brasil', de: 'Ary Barroso' },
    { t: 'Brasil pandeiro', de: 'Assis Valente' },
    { t: 'Festa para um rei negro (Pega no ganzê)', de: 'Zuzuca' },
  ],
  'Samba lento': [
    { t: 'As rosas não falam', de: 'Cartola' },
    { t: 'Preciso me encontrar', de: 'Candeia' },
    { t: 'Não deixe o samba morrer', de: 'Edson Conceição, Aloísio Silva' },
    { t: 'O mundo é um moinho', de: 'Cartola' },
    { t: 'Sonho meu', de: 'Dona Ivone Lara, Délcio Carvalho' },
    { t: 'A flor e o espinho', de: 'Nelson Cavaquinho, Guilherme de Brito, Alcides Caminha' },
    { t: 'Folhas secas', de: 'Nelson Cavaquinho, Guilherme de Brito' },
    { t: 'Juízo final', de: 'Nelson Cavaquinho, Élcio Soares' },
    { t: 'Acreditar', de: 'Dona Ivone Lara, Délcio Carvalho' },
    { t: 'Disritmia', de: 'Martinho da Vila' },
  ],
  'Bossa nova': [
    { t: 'Garota de Ipanema', de: 'Tom Jobim, Vinicius de Moraes' },
    { t: 'Chega de saudade', de: 'Tom Jobim, Vinicius de Moraes' },
    { t: 'O barquinho', de: 'Roberto Menescal, Ronaldo Bôscoli' },
    { t: 'Samba de uma nota só', de: 'Tom Jobim, Newton Mendonça' },
    { t: 'Desafinado', de: 'Tom Jobim, Newton Mendonça' },
    { t: 'Meditação', de: 'Tom Jobim, Newton Mendonça' },
    { t: 'Corcovado', de: 'Tom Jobim' },
    { t: 'Wave', de: 'Tom Jobim' },
    { t: 'Água de beber', de: 'Tom Jobim, Vinicius de Moraes' },
    { t: 'Samba de verão', de: 'Marcos Valle, Paulo Sérgio Valle' },
  ],
};

/** Búsquedas fuera de la app: ahí están la melodía y la letra, que aquí no se copian */
export function enlacesDe({ t, de }: ParaCantar): { oir: string; letra: string } {
  const q = (s: string) => encodeURIComponent(s), autor = de.split(', ')[0];
  return { oir: 'https://www.youtube.com/results?search_query=' + q(`${t} ${autor} samba`), letra: `https://www.letras.mus.br/?q=${q(`${t} ${autor}`)}&type=songs` };
}

/** Todos los títulos por nombre, con su ritmo. Busca sin tildes en el título, el autor, la aclaración y el ritmo */
export function buscaEncima(texto: string, soloRitmo = ''): (ParaCantar & { ritmo: string })[] {
  const palabras = llano(texto).split(/\s+/).filter(Boolean);
  return Object.entries(ENCIMA)
    .flatMap(([ritmo, l]) => l.map(c => ({ ...c, ritmo })))
    .filter(c => !soloRitmo || c.ritmo === soloRitmo)
    .filter(c => { const t = llano(`${c.t} ${c.de} ${c.nota ?? ''} ${c.ritmo}`); return palabras.every(p => t.includes(p)); })
    .sort((a, b) => a.t.localeCompare(b.t, 'pt'));
}
