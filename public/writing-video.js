import {WRITING_LESSONS} from './writing-course.js';

const VIDEO={
 start:['KrngKBV5a9w','Gramatizei · Profª Mari','Como começar redação do zero para concursos militares'],
 efo:['UFa-QtdpUes','Gramatizei · Profª Mari','Exemplo de redação para EFOMM'],
 write:['JhJkazC3nzk','Profª Teresa Cristina','Como escrever bem'],
 plan:['CaPZANuPetE','Profª Teresa Cristina','Redação do zero: da folha em branco ao texto'],
 point:['ODkVN0kRciE','Prof. Noslen','Ponto final, exclamação e interrogação'],
 comma:['9tdpcfdr244','Prof. Noslen','Vírgula, ponto e vírgula e dois-pontos'],
 spelling:['VNieX2QuWlY','Prof. Noslen','Noções básicas de ortografia'],
 accent:['AZQ7w--hR00','Prof. Noslen','Ortografia: uso de S e Z'],
 agreement:['4ZJnTqTk4_Y','Prof. Noslen','Concordância verbal'],
 regency:['B0EgJVneeGE','Prof. Noslen','Regência verbal'],
 cohesion:['jgygZnLgFes','Prof. Noslen · Mais Militar','Coesão e coerência'],
 repertoire:['oD7xPV5yci0','Gramatizei · Profª Mari Safra','Redação EFOMM: estrutura e repertório cultural'],
 celina:['G13W6wn1_Sw','Profª Celina Gil · Estratégia Militares','Redação para AFA e Escola Naval — Coesão'],
 william:['6JWHxiyjeh4','Prof. William da Cruz · Redação do Zero','Redação para concursos: passo a passo'],
 parts:['MeKHJVPNV30','Prof. Noslen','Organização das partes de uma redação (ENEM)']
};
const base=(i,video,focus)=>({id:'base-'+i,lesson:WRITING_LESSONS[i],video,focus});
const extra=(id,h,r,e,p,video,focus)=>({id,lesson:[h,r,e,p],video,focus});
export const WRITING_MODULES=[
 {title:'Primeiras frases',level:'Zero absoluto',steps:[
 extra('start','O que é uma redação?','Uma dissertação argumentativa apresenta uma ideia e explica por que ela faz sentido. Leia o tema, descubra o que ele pede e comece com frases curtas.','Tema: estudo. Ideia: estudar com regularidade ajuda a aprender. Razão: a prática reforça os conteúdos.','Escreva apenas uma opinião sobre estudar e um motivo para defendê-la.','start','Entenda o que se espera de uma redação militar. Não tente escrever uma redação inteira ainda.'),
 base(0,'point','Aprenda quando terminar uma frase com ponto final. Depois escreva as três frases do exercício.'),
 extra('comma','Pontuação e frases curtas','Use o ponto para encerrar uma ideia. Use vírgulas em enumerações e nas situações previstas pela regra. Nunca separe sujeito e verbo somente por uma vírgula.','Antes: Os jovens, estudam muito fazem exercícios. Depois: Os jovens estudam muito. Eles também fazem exercícios.','Reescreva três frases longas em frases curtas, pontuando-as corretamente.','comma','Preste atenção às regras de vírgula e aos exemplos.'),
 extra('spelling','Ortografia básica','Antes de usar palavras difíceis, domine a escrita das palavras comuns. Se tiver dúvida, consulte um dicionário e registre a grafia correta.','Profissional, exceção, necessário, importância, disciplina.','Escreva cinco frases usando essas palavras. Revise-as sem olhar a lista.','spelling','Estude os fundamentos da ortografia.'),
 extra('spelling-practice','Grafia de S e Z','O som pode ser igual em palavras com grafias diferentes. Aprenda as famílias de palavras e confirme as grafias que você ainda não domina.','Analisar → análise. Organizar → organização.','Crie uma lista com dez palavras em que costuma confundir S e Z. Reescreva duas frases.','accent','Observe exemplos de emprego de S e Z.'),
 extra('agreement','Concordância','O verbo geralmente concorda em número e pessoa com o sujeito. Identifique primeiro quem pratica a ação.','O candidato estuda. Os candidatos estudam.','Corrija: Os estudantes precisa revisar e a disciplina ajudam a aprender. Depois crie dois exemplos seus.','agreement','Treine sujeito simples e composto.'),
 extra('regency','Regência e escolha das palavras','Alguns verbos pedem uma preposição. Escolha palavras cujo sentido você domina. Evite gírias e expressões excessivamente vagas.','O aluno necessita de prática. O estudante obedece às regras.','Reescreva duas frases informais com vocabulário formal e revise as preposições.','regency','Aprenda a relação entre verbo e complemento.')
 ]},
 {title:'Construção de ideias',level:'Fundamentos',steps:[
 base(1,'write','Observe como transformar uma ideia em um pequeno texto. Pratique um único parágrafo.'),
 extra('topic-sentence','Tópico frasal','A primeira frase de um parágrafo pode anunciar a ideia principal. As frases seguintes explicam essa ideia e mostram como ela sustenta a opinião.','A leitura estimula a autonomia. Ao compreender textos de diferentes áreas, o estudante amplia sua capacidade de buscar informações.','Crie um tópico frasal sobre leitura e escreva duas frases que o expliquem.','william','Observe a organização dos parágrafos. A aula usa outro concurso como exemplo; aproveite a técnica, não as regras específicas da prova.'),
 base(2,'plan','Identifique o recorte da proposta e a posição que você pretende defender.'),
 extra('reading-theme','Interpretar o tema sem fugir dele','Sublinhe as palavras essenciais do comando. Verifique se sua posição aborda o assunto completo.','Tema: uso responsável de tecnologia na educação. Falar apenas de celulares ignora a educação e a responsabilidade.','Liste as três ideias indispensáveis do tema e formule uma tese que responda ao recorte completo.','start','Relacionar o tipo de prova militar à leitura da proposta.'),
 base(3,'plan','Acompanhe a organização das ideias e faça seu próprio esquema antes de escrever.'),
 extra('evidence','Argumentos e evidências','Um argumento explica a razão da tese. Um exemplo mostra essa razão em ação. Use dados apenas quando souber a fonte e o contexto; uma explicação lógica é melhor que uma estatística inventada.','A organização favorece o estudo porque ajuda a distribuir tarefas. Um estudante que agenda revisões evita acumular conteúdo antes da prova.','Em vez de afirmar um percentual sem fonte, elabore uma justificativa lógica e um exemplo concreto sobre organização.','repertoire','Observe os exemplos de repertório e argumentos para a EFOMM. Treine a ligação das referências à sua tese.'),
 extra('connectors','Conectivos e coerência','Escolha o conector pelo sentido: além disso acrescenta; porém contrasta; por isso indica consequência; portanto conclui. Evite colocar um conector só para enfeitar.','O aluno revisa as dúvidas. Por isso, percebe quais temas precisa retomar.','Una três pares de frases com conectivos diferentes e explique a relação entre elas.','celina','Diferencie ligação entre frases e consistência lógica do texto. A aula militar de coesão serve como fundamento comum.')
 ]},
 {title:'Da introdução ao texto completo',level:'Intermediário',steps:[
 base(4,'efo','Observe a apresentação do tema e da tese em um exemplo específico da EFOMM.'),
 base(5,'efo','Estude como o primeiro argumento é apresentado e explicado. Pause para tentar escrever o seu.'),
 base(6,'parts','Aproveite a organização dos parágrafos e a ligação das ideias. O vídeo trata do ENEM; as exigências de título e conclusão da EFOMM são próprias.'),
 base(7,'plan','Observe a conclusão do texto e faça uma síntese que responda à tese. A EFOMM não exige automaticamente proposta de intervenção do ENEM.'),
 base(8,'cohesion','Leia e revise a relação entre os parágrafos. Releia as aulas de pontuação e concordância quando necessário.'),
 extra('revision','Revisão em três leituras','Leia primeiro para verificar se respondeu ao tema, depois para conferir a lógica e por último para corrigir a língua. Evite tentar corrigir tudo ao mesmo tempo.','Se a tese promete dois argumentos, encontre os dois no desenvolvimento. Em seguida, confira o emprego de vírgulas e a grafia.','Revise um texto antigo com as três leituras. Registre cada alteração e o motivo.','write','Retome as orientações sobre melhoria da escrita.')
 ]},
 {title:'Preparação específica EFOMM',level:'Avançado',steps:[
 extra('criteria','Como a banca corrige','A EFOMM usa escala de 0 a 100. Estude a referência de estrutura e expressão e confira o edital atualizado do seu ciclo. A meta é 100/100.','A nota de treino deve justificar cada critério e indicar o que melhorar. A nota oficial é da banca.','Leia o exemplo da professora Mari e avalie um parágrafo pelos critérios de clareza e coerência.','efo','Compare a análise de uma redação para EFOMM com os critérios abaixo.'),
 base(9,'efo','Estude a estrutura da EFOMM, depois produza uma redação manuscrita cronometrada.'),
 extra('rewrite','Correção e reescrita','Depois de uma correção, priorize um problema estrutural e dois problemas de língua. Reescreva e compare os textos. O objetivo é eliminar erros recorrentes.','Se o argumento tem apenas uma afirmação, acrescente a explicação de por que ela é verdadeira e um exemplo que a sustenta.','Salve dois textos sobre o mesmo tema: primeira versão e versão reescrita. Peça correção estimada e anote as três melhorias.','efo','Retome a análise estratégica antes de corrigir e reescrever.'),
 extra('mock','Simulado completo de redação','Escolha uma proposta histórica, escreva sem ajuda durante o treino, confira as regras da edição e reserve tempo para revisão. Só depois consulte a aula e peça feedback.','Prepare um plano breve, escreva o texto no papel e compare o resultado com a rubrica do edital.','Faça uma redação completa. Registre a contagem de linhas manuscritas e uma nota estimada. Repita semanalmente.','efo','Use o exemplo como comparação após o simulado, sem copiar frases.')
 ]}
];
export const VIDEO_STEPS=WRITING_MODULES.flatMap(m=>m.steps);
const STORAGE='efomm-writing-video-progress-v1';
function getDone(){try{const a=JSON.parse(localStorage.getItem(STORAGE)||'[]');return new Set(Array.isArray(a)?a.filter(id=>VIDEO_STEPS.some(s=>s.id===id)):[])}catch{return new Set()}}
export function markVideoStep(id,done){
 if(!VIDEO_STEPS.some(s=>s.id===id))return false;
 const set=getDone();done?set.add(id):set.delete(id);
 try{localStorage.setItem(STORAGE,JSON.stringify([...set]));return true}catch{return false}
}
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function writingVideoSummary(){const n=getDone().size;return n+' de '+VIDEO_STEPS.length+' etapas praticadas'}
export function renderWritingVideoCourse(){
 const completed=getDone(),next=VIDEO_STEPS.find(x=>!completed.has(x.id)),count=VIDEO_STEPS.length;
 return `<section class="card writing-video-course"><style>
 .writing-video-course{overflow:hidden}.writing-video-course .course-intro{padding:18px;border-radius:14px;background:linear-gradient(120deg,#113245,#174c42);color:#f1fffa;margin-bottom:18px}
 .writing-video-course .course-intro h2{color:inherit;margin:0 0 8px}.writing-video-course .course-intro p{margin:8px 0}
 .writing-video-course .course-meter{height:8px;width:100%;accent-color:#8df5bd}.writing-video-course .course-module{border:1px solid var(--line);border-radius:14px;padding:14px;margin:12px 0}
 .writing-video-course .course-module>summary{cursor:pointer;font-weight:750}.writing-video-course .writing-step{margin:8px 0;background:var(--panel2);color:var(--text)}
 .writing-video-course .course-video{border:1px solid var(--line);border-radius:12px;padding:12px;display:grid;gap:8px;margin:10px 0}
 .writing-video-course .course-video .btn{width:fit-content;max-width:100%;white-space:normal}.writing-video-course .course-mark{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:12px}
 .writing-video-course .course-mark input{width:20px;height:20px;accent-color:#39bd86}.writing-video-course .course-mark label{cursor:pointer}.writing-video-course .course-module small{display:block}
 </style><div class="course-intro"><h2>Curso do zero à redação completa</h2><p>Comece com a professora Mari (Gramatizei), especialista em redação militar. Mari Safra é a referência principal para a EFOMM. Teresa Cristina e William da Cruz ensinam a estruturar o texto; Celina Gil reforça a coesão em concursos militares; Noslen trabalha os fundamentos de gramática. <a href="https://www.youtube.com/@gramatizei" target="_blank" rel="noopener noreferrer" style="color:inherit;text-decoration:underline">Canal da professora Mari</a>.</p><strong id="writing-video-progress">${writingVideoSummary()}</strong><progress class="course-meter" id="writing-video-meter" value="${completed.size}" max="${count}"></progress><p id="writing-video-next">${next?'Próxima etapa: '+esc(next.lesson[0]):'Todas as etapas marcadas. Continue com simulados e reescrita.'}</p></div>
 <p>Assista ao vídeo gratuito, faça a tarefa e peça ajuda ao tutor se precisar. Algumas aulas são usadas novamente para treinar habilidades diferentes. O progresso das aulas fica neste navegador.</p>
 ${WRITING_MODULES.map(m=>`<details class="course-module" ${m.steps.some(s=>s.id===next?.id)?'open':''}><summary>${esc(m.title)} <small class="muted">${esc(m.level)} · ${m.steps.length} etapas</small></summary>${m.steps.map(s=>{const [h,r,e,p]=s.lesson, [video,teacher,videoTitle]=VIDEO[s.video],i=VIDEO_STEPS.indexOf(s);
 return `<details class="writing-step" ${next?.id===s.id?'open':''}><summary><strong>${completed.has(s.id)?'✓ ':''}${i+1}. ${esc(h)}</strong></summary><div class="space"><div class="course-video"><small>${esc(teacher)}</small><strong>${esc(videoTitle)}</strong><p>${esc(s.focus)}</p><a class="btn primary" href="https://www.youtube.com/watch?v=${video}" target="_blank" rel="noopener noreferrer">▶ Assistir videoaula grátis</a></div><p>${esc(r)}</p><div class="example"><strong>Exemplo</strong><p>${esc(e)}</p></div><p><strong>Sua tarefa:</strong> ${esc(p)}</p><button class="btn small ghost" data-action="writing-guide" data-id="${i}">Treinar este passo com o ChatGPT</button><div class="course-mark"><input type="checkbox" id="writing-step-${s.id}" data-writing-video="${s.id}" ${completed.has(s.id)?'checked':''}><label for="writing-step-${s.id}">Assisti e fiz a tarefa</label></div></div></details>`
 }).join('')}</details>`).join('')}
 <p class="tiny muted">A EFOMM tem nota máxima de 100 pontos. As aulas de ENEM e outros concursos, quando usadas, servem somente para fundamentos comuns. Consulte o <a href="https://www.marinha.mil.br/ciaga/node/2516" target="_blank" rel="noopener noreferrer">edital de referência do CIAGA</a> e o edital do seu ciclo.</p></section>`
}
export function refreshVideoProgress(root=document){
 const set=getDone(),bar=root.getElementById('writing-video-meter'),text=root.getElementById('writing-video-progress'),next=root.getElementById('writing-video-next'),s=VIDEO_STEPS.find(x=>!set.has(x.id));
 if(bar)bar.value=set.size;if(text)text.textContent=writingVideoSummary();if(next)next.textContent=s?'Próxima etapa: '+s.lesson[0]:'Todas as etapas marcadas. Continue com simulados e reescrita.'
}
