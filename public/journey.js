// Fictional character stages. Visual levels do not confer official ranks.
export const STAGES=[
 {at:1,name:'Aprendiz',uniform:'Candidato do zero',goal:'Aprenda a contar, ler e construir uma frase.'},
 {at:5,name:'Explorador',uniform:'Estudante disciplinado',goal:'Fortaleça suas operações e estabeleça rotina.'},
 {at:10,name:'Navegador',uniform:'Aluno em formação',goal:'Resolva questões de fundamentos com autonomia.'},
 {at:20,name:'Estrategista',uniform:'Cadete fictício',goal:'Aplique o conteúdo em questões intermediárias.'},
 {at:40,name:'Veterano',uniform:'Cadete avançado fictício',goal:'Faça simulados completos e refine os erros.'},
 {at:80,name:'Farol',uniform:'Oficial mercante fictício',goal:'Mantenha a constância e prepare-se para a seleção real.'}
];
export function stageFor(level){return STAGES.reduce((n,s,i)=>level>=s.at?i:n,0)}
const DAILY=[
 'O primeiro passo não precisa ser grande. Precisa ser dado.',
 'Conhecimento se constrói quando você volta àquilo que ainda não entende.',
 'Não se mede a força de um estudante pelo primeiro acerto, mas pela coragem de corrigir o erro.',
 'Disciplina não é ausência de cansaço; é a decisão de voltar ao caminho depois de descansar.',
 'A farda é um objetivo. A aprendizagem é o trabalho que existe entre você e esse objetivo.',
 'A constância transforma dificuldades de hoje em habilidades de amanhã.',
 'Um erro compreendido vale mais do que uma resposta decorada.',
 'O tempo que você dedica ao básico é um investimento no que parece impossível agora.',
 'Humildade para aprender e paciência para praticar: assim se desenvolve a competência.',
 'Você não precisa ser melhor que todos. Precisa avançar com consciência e corrigir o próprio caminho.',
 'A verdadeira confiança nasce da prática honesta, não da aparência de saber.',
 'O mar não exige que você saiba tudo no primeiro dia; exige preparação, respeito e persistência.'
];
export function dailyReflection(date){const d=Date.parse(date+'T12:00:00Z');return DAILY[Math.abs(Math.floor(d/86400000))%DAILY.length]||DAILY[0]}
export function examReflection(right,total){
 if(total<1)return 'Cada tentativa é uma chance de descobrir o próximo passo.';
 const p=right/total;
 return p>=.8?'A competência nasce do esforço repetido. Celebre o progresso e preserve a humildade para continuar aprendendo.':p>=.5?'A metade do caminho não é o fim. Cada erro revisado é uma oportunidade de transformar dúvida em conhecimento.':'O resultado de hoje não define seu futuro. Descubra uma lacuna de cada vez e faça o próximo passo com calma.';
}
