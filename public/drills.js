// Original parametric exercises. Each family has a finite, deterministic domain;
// generated variants are NOT historical exam questions. Stable IDs allow saving progress.
import {TOPICS} from './curriculum.js';
const topics=new Map(TOPICS.map(t=>[t.id,t]));
const families=[];
const nfmt=x=>Number.isInteger(x)?String(x):String(Number(x.toPrecision(12))).replace('.',',');
const fraction=(n,d)=>{if(d<0){n=-n;d=-d}const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);const g=gcd(n,d);return d/g===1?String(n/g):n/g+'/'+d/g};
const f=(id,topic,na,nb,build)=>families.push({id,topic,na,nb,count:na*nb,build});
// build returns the prompt, correct value, plausible distractors and worked reasoning.
// Integer inputs are 1-based. Distinct parameter pairs produce distinct stems.
const num=(stem,value,wrong,explanation)=>({stem,correct:nfmt(value),wrong:wrong.map(nfmt),explanation,fallback:value});
const txt=(stem,correct,wrong,explanation)=>({stem,correct,wrong,explanation});
f('sum','mat-z02',100,100,(a,b)=>num('Calcule '+a+' + '+b+'.',a+b,[a-b,a*b,a+b+1,a+b-1],'Somar é juntar quantidades. Comece em '+a+' e acrescente '+b+'. Você chega a '+(a+b)+'.'));
f('sub','mat-z03',100,100,(a,b)=>num('Calcule '+(a+b)+' − '+b+'.',a,[a+b,b-a,a+b+b,a-1],'Subtrair é retirar. De '+(a+b)+', retire '+b+'. Restam '+a+'. Confira: '+a+' + '+b+' = '+(a+b)+'.'));
f('mult','mat-z04',25,25,(a,b)=>num('Há '+a+' caixas com '+b+' peças em cada uma. Quantas peças ao todo?',a*b,[a+b,a*b+a,a*b-b,a-b],'São '+a+' grupos de '+b+'. Multiplique '+a+' × '+b+' = '+a*b+'. Isso representa a soma repetida de '+b+' por '+a+' vezes.'));
f('div','mat-z05',100,50,(a,i)=>{let b=i+1;return num('Divida '+a*b+' objetos igualmente em '+b+' grupos. Quantos ficam em cada grupo?',a,[a*b,b,a+1,a-1],'Dividir é repartir em partes iguais. '+a*b+' ÷ '+b+' = '+a+'. Confira multiplicando: '+a+' × '+b+' = '+a*b+'.')});
f('remainder','mat-z05',80,70,(a,i)=>{let b=i+2;return num('Ao dividir '+(a*b+1)+' por '+b+', qual é o quociente inteiro?',a,[a+1,b,a-1,a*b],'O múltiplo de '+b+' imediatamente abaixo de '+(a*b+1)+' é '+a*b+'. O quociente é '+a+' e sobra 1. '+b+' × '+a+' + 1 = '+(a*b+1)+'.')});
f('signed','mat-z07',90,90,(a,b)=>num('Na reta numérica, parta de −'+a+' e avance '+b+' unidades para a direita. Onde termina?',b-a,[a+b,a-b,-a-b,b-a+1],'Comece em '+(-a)+'. Avançar para a direita significa somar: '+(-a)+' + '+b+' = '+(b-a)+'.'));
f('fraction','mat-02',75,75,(a,i)=>{let d=i+2;return txt('Some '+a+'/'+d+' + 1/'+d+'.',fraction(a+1,d),[fraction(a+1,2*d),fraction(a,d+1),fraction(a,d),fraction(a+2,d),fraction(a+3,d),fraction(a+4,d)],'Os denominadores são iguais; mantenha '+d+' e some os numeradores: ('+a+' + 1)/'+d+' = '+(a+1)+'/'+d+', que simplifica para '+fraction(a+1,d)+'.')});
f('order','mat-01',90,90,(a,b)=>num('Resolva '+a+' + 3 × '+b+' respeitando a ordem das operações.',a+3*b,[(a+3)*b,a+b+3,a+2*b,a+3*b+1],'Multiplicação vem antes da adição: 3 × '+b+' = '+3*b+'. Depois '+a+' + '+3*b+' = '+(a+3*b)+'.'));
f('fractionof','mat-02',100,50,(a,i)=>{let d=i+2;return num('Quanto é 1/'+d+' de '+a*d+'?',a,[a*d,d,a+1,a-1],'A fração 1/'+d+' indica uma das '+d+' partes iguais. '+a*d+' ÷ '+d+' = '+a+'.')});
f('percent','mat-02',98,100,(a,b)=>num('Calcule '+a+'% de '+100*b+'.',a*b,[a+b,100*a*b,100*b-a,a*b+b],'Porcentagem quer dizer por 100. '+100*b+' ÷ 100 = '+b+'. Multiplique '+b+' por '+a+' para obter '+a*b+'.'));
f('discount','mat-18',70,85,(a,b)=>num('Um item de R$ '+100*b+' recebe desconto de '+a+'%. Qual o preço final em reais?',(100-a)*b,[a*b,100*b+a,(100+a)*b,100*b-a],'Desconto = '+a+'/100 × '+100*b+' = '+a*b+' reais. Preço final = '+100*b+' − '+a*b+' = '+(100-a)*b+' reais.'));
f('ratio','mat-04',80,80,(a,b)=>num('Três cadernos custam R$ '+3*a+'. Mantido o preço unitário, quanto custam '+b+' cadernos?',a*b,[3*a*b,a+b,3*b,a*b+3],'Primeiro descubra o preço de um: '+3*a+' ÷ 3 = '+a+' reais. Depois '+a+' × '+b+' = '+a*b+' reais.'));
f('power','mat-03',80,80,(a,b)=>num('Calcule '+a+'² + '+b+'².',a*a+b*b,[(a+b)**2,2*(a+b),a*a-b*b,a*b],'Eleve cada número ao quadrado: '+a+' × '+a+' = '+a*a+'; '+b+' × '+b+' = '+b*b+'. Some os resultados: '+(a*a+b*b)+'.'));
f('linear','mat-05',100,90,(a,b)=>num('Encontre x em '+a+'x + 3 = '+(a*b+3)+'.',b,[a,a*b,b+3,b-3],'Subtraia 3 de ambos os lados: '+a+'x = '+a*b+'. Divida ambos por '+a+': x = '+b+'. Confira substituindo na equação.'));
f('quadratic','mat-07',70,70,(a,b)=>{let c=a-b;return num('Qual é a raiz positiva de x² '+(c<0?'− ':'+ ')+Math.abs(c)+'x − '+a*b+' = 0?',b,[-a,a+b,b-a,-b],'Fatore: (x + '+a+')(x − '+b+') = 0. As raízes são −'+a+' e '+b+'. A raiz positiva é '+b+'.')});
f('function','mat-08',90,90,(a,b)=>num('Se f(x) = '+a+'x + 4, qual é f('+b+')?',a*b+4,[a+b+4,a*b,a*(b+4),a*b-4],'Substitua x por '+b+': f('+b+') = '+a+' × '+b+' + 4 = '+a*b+' + 4 = '+(a*b+4)+'.'));
f('log','mat-09',50,45,(i,b)=>{let a=i+1;return num('Determine log na base '+a+' de '+a+' elevado a '+b+'.',b,[a,a+b,b*2,b-1],'O logaritmo pergunta: a qual expoente devemos elevar '+a+' para obter '+a+'^'+b+'? Pela definição, o expoente é '+b+'.')});
f('pa','mat-10',100,90,(a,b)=>num('Uma PA começa em '+a+' com razão 3. Qual o termo de posição '+b+'?',a+(b-1)*3,[a+b*3,a+b,a+(b-1)*2,3*(b-1)],'O termo geral é aₙ = a₁ + (n − 1)r. Substituindo: '+a+' + ('+b+' − 1) × 3 = '+(a+(b-1)*3)+'.'));
f('pg','mat-10',90,16,(a,i)=>{let b=i+1;return num('Uma PG tem primeiro termo '+a+' e razão 2. Calcule aₙ para n = '+b+'.',a*2**(b-1),[a*2**b,a+2*(b-1),a*b*2,a*2],'Use aₙ = a₁ × q^(n−1). '+a+' × 2^('+b+'−1) = '+a+' × '+2**(b-1)+' = '+a*2**(b-1)+'.')});
f('det','mat-11',80,80,(a,b)=>num('Calcule o determinante da matriz 2×2 com linhas ('+a+', 2) e (3, '+b+').',a*b-6,[a*b+6,a+b-6,a*b,6-a*b],'Em uma matriz 2×2, det = ad − bc. Multiplique a diagonal principal: '+a+' × '+b+' = '+a*b+'. A outra: 2 × 3 = 6. Subtraia: '+(a*b-6)+'.'));
f('rect','mat-12',100,100,(a,b)=>num('Um retângulo tem '+a+' cm de base e '+b+' cm de altura. Qual é sua área em cm²?',a*b,[2*(a+b),a+b,2*a*b,a*b+b],'Área é base × altura. '+a+' × '+b+' = '+a*b+' cm². O perímetro (soma dos lados) é outra grandeza.'));
f('prism','mat-13',90,90,(a,b)=>num('Um paralelepípedo mede '+a+' cm × '+b+' cm × 5 cm. Qual seu volume em cm³?',5*a*b,[a*b,5*(a+b),2*(a*b+5*a+5*b),a*b+5],'Volume = área da base × altura. Base = '+a+' × '+b+' = '+a*b+' cm². Volume = '+a*b+' × 5 = '+5*a*b+' cm³.'));
f('prob','mat-17',90,90,(a,b)=>{let c=fraction(a,a+b);return txt('Uma urna tem '+a+' bolas vermelhas e '+b+' azuis, todas equiprováveis. Qual a probabilidade de retirar uma vermelha?',c,[fraction(b,a+b),fraction(a,a+b+1),fraction(a,a+b+2),fraction(a,a+b+3),fraction(a,a+b+4)],'Casos favoráveis: '+a+'. Total de bolas: '+(a+b)+'. Probabilidade = favoráveis/total = '+a+'/'+(a+b)+' = '+c+'.')});
f('mean','mat-18',90,90,(a,b)=>{let c=fraction(a+a+3+b,3);return txt('Qual é a média aritmética dos números '+a+', '+(a+3)+' e '+b+'?',c,[fraction(2*a+3+b,2),fraction(2*a+3+b,4),String(a+3),fraction(2*a+4+b,3),fraction(2*a+5+b,3)],'Some os três valores: '+(2*a+3+b)+'. Divida pela quantidade, 3. A média exata é '+c+'.')});
f('midpoint','mat-19',90,90,(a,b)=>{let x=a+2,y=b-1;return txt('Determine o ponto médio entre ('+a+', '+b+') e ('+(a+4)+', '+(b-2)+').','('+x+', '+y+')',['('+a+', '+b+')','('+(a+4)+', '+(b-2)+')','('+(a+4)+', '+y+')','('+x+', '+(b+1)+')'],'Calcule a média de cada coordenada: x = ('+a+' + '+(a+4)+')/2 = '+x+'; y = ('+b+' + '+(b-2)+')/2 = '+y+'.')});
f('limit','mat-20',80,80,(a,b)=>num('Calcule o limite quando x tende a '+a+': '+b+'(x² − '+a*a+')/(x − '+a+').',2*a*b,[a*b,a+b,2*a,b*a*a],'Fatore x² − '+a*a+' = (x−'+a+')(x+'+a+'). Para x diferente de '+a+', cancele o fator comum. Resta '+b+'(x+'+a+'). Tome o limite: '+b+' × '+2*a+' = '+2*a*b+'.'));
f('derivative','mat-21',90,90,(a,b)=>num('Para f(x) = '+a+'x² + '+b+'x, determine f′(3).',6*a+b,[3*a+b,9*a+3*b,2*a+b,6*a],'Pela regra da potência, f′(x) = '+2*a+'x + '+b+'. Então f′(3) = '+2*a+' × 3 + '+b+' = '+(6*a+b)+'.'));
f('integral','mat-22',80,80,(a,b)=>num('Calcule a integral definida de '+a+' dx entre x = 0 e x = '+b+'.',a*b,[a+b,2*a*b,a*b*b,a],'A antiderivada de uma constante '+a+' é '+a+'x. Avalie no limite superior e subtraia o inferior: '+a+' × '+b+' − 0 = '+a*b+'.'));
f('count','mat-17',90,90,(a,b)=>num('Uma pessoa pode escolher entre '+a+' camisas e '+b+' calças. Quantos pares camisa-calça diferentes há?',a*b,[a+b,2*(a+b),a*b-1,a*b+b],'Para cada camisa existem '+b+' escolhas de calça. Pelo princípio multiplicativo: '+a+' × '+b+' = '+a*b+' pares.'));
f('units','fis-01',40,59,(a,b)=>num('Converta '+a+' horas e '+b+' minutos para minutos.',60*a+b,[a+b,60*(a+b),60*a-b,60*b+a],'Uma hora tem 60 minutos. '+a+' × 60 = '+60*a+' minutos. Some '+b+': '+(60*a+b)+' min.'));
f('mru','fis-03',90,90,(a,b)=>num('Um veículo mantém velocidade de '+a+' m/s por '+b+' s. Qual distância percorre em metros?',a*b,[a+b,a*a*b,a*b/2,a*b+a],'Movimento uniforme: distância = velocidade × tempo. '+a+' m/s × '+b+' s = '+a*b+' m. A unidade s cancela.'));
f('muv','fis-04',90,60,(a,b)=>num('Um móvel inicia com '+a+' m/s e aceleração constante de '+b+' m/s². Qual a velocidade após 4 s, em m/s?',a+4*b,[a+b,a*4+b,4*a*b,a-4*b],'Use v = v₀ + at. A variação é '+b+' × 4 = '+4*b+' m/s. Assim v = '+a+' + '+4*b+' = '+(a+4*b)+' m/s.'));
f('newton','fis-06',90,90,(a,b)=>num('Qual é o módulo da força resultante, em N, sobre um corpo de massa '+a+' kg com aceleração de '+b+' m/s²?',a*b,[a+b,a*b/2,10*a,a*b+b],'Pela segunda lei de Newton, Fᵣ = m·a. Substitua: '+a+' × '+b+' = '+a*b+' N. É a força resultante, não necessariamente uma única força.'));
f('work','fis-07',90,90,(a,b)=>num('Uma força constante de '+a+' N atua no mesmo sentido de um deslocamento de '+b+' m. Calcule seu trabalho em J.',a*b,[a+b,a*b/2,-a*b,a*b+a],'W = F·d·cos θ. Como força e deslocamento têm o mesmo sentido, cos 0° = 1. W = '+a+' × '+b+' = '+a*b+' J.'));
f('kinetic','fis-07',90,80,(a,b)=>num('Qual a energia cinética, em J, de um objeto de massa '+2*a+' kg à velocidade de '+b+' m/s?',a*b*b,[2*a*b*b,2*a*b,a*b,2*a+b],'E꜀ = mv²/2. Primeiro v² = '+b*b+'. Substitua: '+2*a+' × '+b*b+' ÷ 2 = '+a*b*b+' J.'));
f('momentum','fis-08',90,90,(a,b)=>num('Um objeto de massa '+a+' kg se move a '+b+' m/s. Calcule o módulo da quantidade de movimento em kg·m/s.',a*b,[a+b,a*b*b,a*b/2,2*a*b],'Quantidade de movimento: p = m·v. Multiplique '+a+' kg por '+b+' m/s = '+a*b+' kg·m/s.'));
f('pressure','fis-10',80,80,(a,b)=>num('Um líquido de densidade 1000 kg/m³ está sob pressão externa de '+1000*a+' Pa. Qual a pressão total a '+b+' m de profundidade? Use g = 10 m/s².',1000*a+10000*b,[10000*b,1000*a-10000*b,1000*a+1000*b,1000*a*b],'P = P₀ + ρgh. Parcela hidrostática: 1000 × 10 × '+b+' = '+10000*b+' Pa. Some a pressão externa: '+(1000*a+10000*b)+' Pa.'));
f('wave','fis-11',90,90,(a,b)=>num('Uma onda tem frequência '+a+' Hz e comprimento de onda '+b+' m. Qual sua velocidade em m/s?',a*b,[a+b,a/b,b/a,a*b/2],'v = λf. Multiplique '+b+' m por '+a+' s⁻¹ = '+a*b+' m/s.'));
f('heat','fis-14',90,90,(a,b)=>num('Uma amostra de '+a+' kg tem calor específico 2 J/(kg·°C) e sofre aumento de temperatura de '+b+' °C. Qual o calor recebido em J?',2*a*b,[a*b,2*(a+b),a+b,2*a*b*b],'Sem mudança de fase: Q = mcΔT. '+a+' × 2 × '+b+' = '+2*a*b+' J.'));
f('gas','fis-15',80,80,(a,b)=>num('Um gás ideal, inicialmente a '+4*a+' kPa e '+b+' L, sofre transformação isotérmica até 4 L. Qual a pressão final em kPa?',a*b,[4*a*b,a*b/4,4*a+b,a*b+4],'Para quantidade fixa e temperatura constante, P₁V₁=P₂V₂. P₂ = '+4*a+' × '+b+' ÷ 4 = '+a*b+' kPa.'));
f('charge','fis-16',80,80,(a,b)=>num('Qual a energia potencial elétrica, em microjoules, de uma carga de '+a+' μC em um ponto de potencial '+b+' V?',a*b,[a+b,a*b/2,a*b*10,a*b+a],'U = qV. Como μC × V = μJ, '+a+' × '+b+' = '+a*b+' μJ. O potencial é referenciado ao ponto escolhido.'));
f('ohm','fis-17',90,90,(a,b)=>num('Um resistor ôhmico de '+a+' Ω é percorrido por corrente de '+b+' A. Qual a tensão em V?',a*b,[a+b,a/b,b/a,a*b/2],'Lei de Ohm: U = R·I. '+a+' Ω × '+b+' A = '+a*b+' V.'));
f('powerc','fis-17',90,90,(a,b)=>num('Um aparelho recebe tensão '+a+' V e corrente '+b+' A. Qual a potência elétrica em W?',a*b,[a+b,a*a*b,a*b/2,a*b+b],'Potência elétrica P = U·I. '+a+' × '+b+' = '+a*b+' W.'));
f('impulse','fis-08',90,90,(a,b)=>num('Uma força resultante constante de '+a+' N atua durante '+b+' s. Qual o módulo do impulso em N·s?',a*b,[a+b,a/b,a*b/2,a*b+b],'Impulso I = F·Δt. '+a+' × '+b+' = '+a*b+' N·s. Ele equivale à variação da quantidade de movimento.'));
f('torque','fis-09',90,90,(a,b)=>num('Uma força de '+a+' N é aplicada perpendicularmente a uma alavanca, a '+b+' m do eixo. Qual o módulo do torque em N·m?',a*b,[a+b,a/b,a*b/2,a*b+a],'Torque τ = rF sen θ. Como a força é perpendicular, sen 90° = 1. τ = '+b+' × '+a+' = '+a*b+' N·m.'));
f('optic','fis-12',80,80,(a,b)=>num('Um raio de luz percorre '+a+' m em um meio a '+b+' × 10⁶ m/s. Determine aproximadamente o tempo em microssegundos.',a/b,[a*b,b/a,a+b,a/b+1],'t=d/v. Dividindo '+a+' por '+b+' × 10⁶, obtemos '+nfmt(a/b)+' × 10⁻⁶ s, isto é, '+nfmt(a/b)+' μs. Alternativas arredondadas quando necessário.'));
// Language drills: actual grammatical contrasts, finite sets (not fabricated external questions).
const words=[
 ['o aluno','os alunos','estudou','estudaram'],['a professora','as professoras','explicou','explicaram'],['o marinheiro','os marinheiros','chegou','chegaram'],['a equipe','as equipes','trabalhou','trabalharam'],['o barco','os barcos','partiu','partiram'],['a criança','as crianças','aprendeu','aprenderam'],['o candidato','os candidatos','respondeu','responderam'],['a médica','as médicas','atendeu','atenderam'],['o técnico','os técnicos','consertou','consertaram'],['a aluna','as alunas','revisou','revisaram'],['o atleta','os atletas','treinou','treinaram'],['a engenheira','as engenheiras','projetou','projetaram']
];
const advs=['ontem','na semana passada','na terça-feira','hoje de manhã','no último sábado','durante o curso','antes do almoço','no fim da tarde'];
f('poragreement','por-08',words.length,advs.length,(i,j)=>{const [sing,pl,vs,vp]=words[i-1],ad=advs[j-1];return txt('Complete com a forma que concorda com o sujeito: “‘'+pl+'’ ___ '+ad+'.”',vp,[vs,'terá','foi','será'],'O núcleo do sujeito (“'+pl+'”) está no plural. O verbo no passado deve concordar no plural: '+vp+'.')});
const english=[['She','studies','study','studying','studied'],['He','works','work','working','worked'],['The captain','checks','check','checking','checked'],['My sister','reads','read','reading','is read'],['The ship','sails','sail','sailing','sailed'],['The teacher','explains','explain','explaining','explained'],['My friend','likes','like','liking','liked'],['The engineer','fixes','fix','fixing','fixed']];
const time=['every day','every Monday','each morning','on Fridays','every week','in the morning','at noon','after lunch'];
f('engpresent','eng-03',english.length,time.length,(i,j)=>{const [sub,correct,base,ing,past]=english[i-1];return txt('Complete no simple present: “‘'+sub+'’ ___ '+time[j-1]+'.”',correct,[base,ing,past,'will '+base],'No presente simples, a terceira pessoa do singular exige a forma com -s/-es, ou -ies: '+correct+'. Os marcadores expressam hábito.')});
const byId=new Map(families.map(x=>[x.id,x]));
export const DRILL_FAMILIES=Object.freeze(families.map(({id,topic,count})=>Object.freeze({id,topic,count,subject:topics.get(topic)?.subject,level:topics.get(topic)?.level})));
export const DRILL_COUNT=families.reduce((a,f)=>a+f.count,0);
export function getDrillQuestion(id){
 if(typeof id!=='string')return undefined;const match=/^drill-([a-z]+)-(\d+)$/.exec(id);if(!match)return undefined;
 const spec=byId.get(match[1]),idx=Number(match[2]);if(!spec||!Number.isSafeInteger(idx)||idx<0||idx>=spec.count||String(idx)!==match[2])return undefined;
 const row=spec.build(idx%spec.na+1,Math.floor(idx/spec.na)+1),correct=row.correct;
 const options=[correct,...new Set(row.wrong.filter(x=>x!==correct))].slice(0,5);
 if(row.fallback!==undefined){for(let step=1;options.length<5;step++){for(const candidate of [nfmt(row.fallback+step),nfmt(row.fallback-step)]){if(!options.includes(candidate))options.push(candidate);if(options.length===5)break}}}
 if(options.length!==5)throw Error('Questão gerada sem cinco alternativas distintas: '+id);
 const seed=(idx+(spec.id.length*13))%5;
 const ordered=[...options.slice(1)];ordered.splice(seed,0,correct);
 const t=topics.get(spec.topic);
 return {id,topic:t.id,subject:t.subject,level:t.level,stem:row.stem,options:ordered,answer:seed,explanation:row.explanation,origin:'Treino autoral · variação gerada (não é prova oficial)'};
}
export function drillPool({subject='all',topic='all',level='all'}={}){
 return DRILL_FAMILIES.filter(x=>(subject==='all'||x.subject===subject)&&(topic==='all'||x.topic===topic)&&(level==='all'||x.level===level));
}
export function pickDrills({subject='all',topic='all',level='all',count=10,exclude=[],random=Math.random}={}){
 const pool=drillPool({subject,topic,level}),total=pool.reduce((n,x)=>n+x.count,0);
 const seen=new Set(exclude),out=[];const requested=Math.min(200,Math.max(1,Number(count)||10),total);if(!total)return out;
 const starts=[];let pos=0;for(const x of pool){starts.push(pos);pos+=x.count}
 // Iterate a cyclic permutation using a step coprime with the pool size.
 const gcd=(a,b)=>b?gcd(b,a%b):a;
 let step=Math.max(1,Math.floor(random()*total));while(gcd(step,total)!==1)step=step%total+1;
 let cursor=Math.floor(random()*total);
 for(let i=0;i<total&&out.length<requested;i++,cursor=(cursor+step)%total){
  let j=pool.length-1;while(j>0&&starts[j]>cursor)j--;
  const id='drill-'+pool[j].id+'-'+(cursor-starts[j]);if(seen.has(id))continue;
  seen.add(id);out.push(getDrillQuestion(id));
 }return out;
}
