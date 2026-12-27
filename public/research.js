import {OFFICIAL} from './curriculum.js';
export const NEXT_EXAM={checked:'27/12/2026',last:'25 e 26 de julho de 2026',lastEdition:'PS EFOMM/2027',nextEdition:'Próximo ciclo (ingresso esperado em 2028)',date:null,url:OFFICIAL.edital};
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
export const SOURCES=[
 {name:'Marinha do Brasil · CIAGA',kind:'Oficial',url:OFFICIAL.edital,years:[2027],note:'Edital e comunicados do PS EFOMM/2027. Provas aplicadas em julho de 2026; preserve a distinção entre ano da prova e ciclo de ingresso.'},
 {name:'Marinha do Brasil · editais anteriores',kind:'Oficial',url:OFFICIAL.pastEditais,years:range(2015,2026),note:'Histórico de editais; consulte o programa, calendário e regras de cada edição.'},
 {name:'Cosseno · provas e gabaritos',kind:'Acervo externo',url:'https://cosseno.com/provas-anteriores/EFOMM',years:range(1997,2023),note:'Índice de provas anteriores; abra a edição disponível na página. Cobertura de cada disciplina pode variar.'},
 {name:'Ricardo Bastos · Física',kind:'Resoluções externas',url:'https://ricardobastos.com.br/acervo/militares/efomm/',years:[1994,...range(1998,2027)],subject:'fis',note:'Acervo de Física com 31 edições listadas. Consulte o enunciado e a resolução na fonte.'},
 {name:'Treinamento 101 · EFOMM',kind:'Conta / acesso parcial',url:'https://treinamento101.com.br/efomm/questoes',years:[2010,2011,2013,2014,2015,2016,2017,2018,2019,2020,2022,2023,2024,2025,2026,2027],note:'1.208 questões reais anunciadas no catálogo pesquisado. Cadastro e limites de acesso podem se aplicar; não integra o total do app.'},
 {name:'Curso Maciel · provas anteriores',kind:'Acervo externo',url:'https://cursomaciel.com.br/2026/12/09/provas-anteriores-efomm-com-gabarito/',years:[2015,2016,2017,2018,2019,2020,2023,2024,2025,2026,2027],note:'11 edições listadas; confira se o gabarito é oficial, preliminar ou definitivo.'},
 {name:'Estratégia Militares · PS 2025',kind:'Correções externas',url:'https://militares.estrategia.com/portal/eventos/gabaritos/gabarito-efomm-2024-2025/',years:[2025],note:'Publicação de correções, gabarito e informação sobre a proposta de redação da prova aplicada em 2024.'},
 {name:'Estratégia Militares · PS 2026',kind:'Correções externas',url:'https://militares.estrategia.com/portal/eventos/gabaritos/gabarito-efomm-2025-confira-o-gabarito-ao-vivo/',years:[2026],note:'Correção da seleção aplicada em agosto de 2025.'},
 {name:'Professor Dos Anjos · matemática PS 2027',kind:'Vídeo de resolução',url:'https://www.youtube.com/watch?v=jph884NzYTA',years:[2027],subject:'mat',note:'Resolução em vídeo, na página do professor.'},
 {name:'JapaMath · playlist PS 2027',kind:'Vídeo / playlist',url:'https://www.youtube.com/watch?v=odrvs-y9c40',years:[2027],subject:'mat',note:'Apresentação de playlist de matemática.'},
 {name:'Teorema Militar · Português PS 2026',kind:'Vídeo de resolução',url:'https://www.youtube.com/watch?v=oqiWeLV5Og4',years:[2026],subject:'por',note:'Correção com Prof. Siqueira; acesse o vídeo na fonte.'}
];
export const HISTORICAL_THEMES=[
 {year:2020,text:'A importância das memórias afetivas na tomada de decisões',url:'https://www.jornalpelicano.com.br/2019/08/psefomm-2020-primeira-etapa/',source:'Jornal Pelicano · notícia da aplicação em 2019'},
 {year:2021,text:'A capacidade de resiliência do ser humano em imposições sociais',url:'https://www.jornalpelicano.com.br/2020/09/psefomm-2021-primeira-etapa/',source:'Jornal Pelicano · notícia da aplicação em 2020'},
 {year:2025,text:'Ser um bom exemplo pode influenciar as pessoas ao nosso redor.',url:'https://militares.estrategia.com/portal/eventos/gabaritos/gabarito-efomm-2024-2025/',source:'Estratégia Militares · notícia da aplicação em 2024'}
];
export function questionSources(q,subjectName,color){
 const query=encodeURIComponent('EFOMM PS '+q.year+' '+subjectName+' questão '+q.number+' caderno '+color+' resolução');
 return [...SOURCES.filter(s=>s.years.includes(q.year)&&(!s.subject||s.subject===q.subject)&&s.kind!=='Oficial').map(s=>({name:s.name,url:s.url})),{name:'Buscar resolução no YouTube',url:'https://www.youtube.com/results?search_query='+query},{name:'Buscar correção desta questão',url:'https://www.google.com/search?q='+query}];
}
