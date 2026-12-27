import {TOPICS} from './curriculum.js';
const bank=[];
function seed(s){let h=2166136261;for(const ch of s){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
function shuffle(a,id){let h=seed(id);const out=[...a];for(let i=out.length-1;i>0;i--){h=(Math.imul(h,1664525)+1013904223)>>>0;let j=h%(i+1);[out[i],out[j]]=[out[j],out[i]]}return out}
function add(topic,stem,answer,wrong,explanation){
 const t=TOPICS.find(x=>x.id===topic);if(!t)throw Error('Assunto inexistente: '+topic);
 const id=topic+'-q'+String(bank.filter(x=>x.topic===topic).length+1).padStart(2,'0');
 const correct=String(answer),values=[...new Set([correct,...wrong.map(String)])];
 if(values.length!==5)throw Error('Opções repetidas/incompletas: '+id+' '+values);
 const options=shuffle(values,id);
 bank.push({id,topic,subject:t.subject,level:t.level,stem,options,answer:options.indexOf(correct),explanation,origin:'Treino autoral — não é questão oficial'});
}
function num(topic,stem,correct,wrong,exp){add(topic,stem,correct,wrong,exp)}
const q=add;
// Mathematics: independent original exercises with reproducible arithmetic.
for(let k=1;k<=5;k++){
 const a=8+k,b=2+k,c=2;num('mat-01',`Calcule ${a} − ${b} × ${c}.`,a-b*c,[a-b,a+b*c,(a-b)*c,a+b+c],`Primeiro multiplique ${b}×${c}=${b*c}; depois subtraia: ${a}−${b*c}=${a-b*c}.`);
}
for(const [a,b,c,d] of [[1,2,1,4],[2,3,1,6],[1,3,1,9],[3,4,1,8],[1,5,3,10]]){
 const n=a*(d/b)+c; q('mat-02',`Qual é a soma de ${a}/${b} e ${c}/${d}? Indique o resultado com denominador ${d}.`,`${n}/${d}`,[`${a+c}/${d}`,`${n+1}/${d}`,`${n+2}/${d}`,`${n+3}/${d}`].map((x,i,arr)=>x===`${n}/${d}`?`${n+4}/${d}`:x),`Transforme ${a}/${b} em ${a*(d/b)}/${d}. Somando numeradores: ${n}/${d}.`);
}
for(let k=2;k<=5;k++)num('mat-03',`Qual é o resultado de 2^${k} × 2^3?`,2**(k+3),[2**k+8,2**(k+2),2**(k+4),2**(k+5)],`Mesma base: some os expoentes. 2^(${k}+3)=${2**(k+3)}.`);
for(let k=2;k<=6;k++){let r=k+3;num('mat-04',`Se ${k} peças custam R$ ${k*r}, quanto custam ${k+4} peças com preço unitário fixo?`,(k+4)*r,[(k+3)*r,(k+5)*r,(k+4)*r+1,(k+4)*r-2],`Uma peça custa R$ ${r}; ${k+4} peças custam R$ ${(k+4)*r}.`)}
for(let k=2;k<=6;k++){let a=k+1,b=k+4,x=k;num('mat-05',`Resolva ${a}x + ${b} = ${a*x+b}.`,x,[x+1,x-1,x+2,x+3],`Subtraia ${b} dos lados: ${a}x=${a*x}. Divida por ${a}: x=${x}.`)}
q('mat-06','A={1,2,4,5} e B={2,3,5}. Qual é A ∩ B?','{2,5}',['{1,2,3,4,5}','{1,4}','{3}','{1,5}'],'Interseção contém apenas elementos que pertencem aos dois conjuntos.');
q('mat-06','A proposição “p e q” é verdadeira quando:','p e q são verdadeiras',['p é falsa e q é verdadeira','q é falsa','p ou q é verdadeira, mas não ambas','p e q são falsas'],'Conjunção é verdadeira somente quando as duas partes são verdadeiras.');
q('mat-06','A negação de “todos os alunos fizeram o teste” é:','Pelo menos um aluno não fez o teste',['Nenhum aluno fez o teste','Todos os alunos não estudaram','Alguns alunos fizeram o teste','Todos os alunos fizeram o teste'],'A negação de quantificador universal é a existência de pelo menos um contraexemplo.');
for(let k=2;k<=5;k++){let r=k+3;q('mat-07',`Quais são as raízes de x² − ${k+r}x + ${k*r}=0?`,`${k} e ${r}`,[`${k+1} e ${r}`,`-${k} e -${r}`,`${k} e ${r+1}`,`${k+2} e ${r+2}`],`Fatore (x−${k})(x−${r}); ambas as raízes anulam o produto.`)}
for(let k=2;k<=5;k++){const a=k+1,b=k+2;num('mat-08',`Se f(x)=${a}x−${b}, quanto vale f(${k})?`,a*k-b,[a*k+b,a*k-b+1,a*k-b-1,a*k-b+5],`Substitua x por ${k}: ${a}×${k}−${b}=${a*k-b}.`)}
for(let k=2;k<=5;k++)num('mat-09',`Calcule log₂(${2**k}).`,k,[k-1,k+1,k+2,k+3],`2^${k}=${2**k}. O logaritmo retorna o expoente.`);
q('mat-09','Qual é o domínio real de f(x)=1/(x−4)?','Todos os reais, exceto 4',['Apenas x=4','x>4','x<4','Todos os reais'],'O denominador não pode ser zero; x−4≠0.');
for(let k=2;k<=5;k++){let a=3+k,r=k,n=7;num('mat-10',`PA com primeiro termo ${a} e razão ${r}. Qual é o 7º termo?`,a+6*r,[a+7*r,a+5*r,a+8*r,a+4*r],`a₇=a₁+6r=${a}+6×${r}=${a+6*r}.`)}
q('mat-10','A PG começa em 3 e tem razão 2. Qual a soma dos quatro primeiros termos?','45',['24','30','48','42'],'Os termos são 3, 6, 12 e 24. A soma é 45.');
for(let k=2;k<=5;k++)num('mat-11',`Qual é o determinante da matriz [[${k}, 2], [1, 5]]?`,5*k-2,[5*k+2,5*k,5*k-1,5*k+1],`det=ad−bc=5×${k}−2×1=${5*k-2}.`);
for(let k=2;k<=5;k++){let a=3*k,b=4*k;num('mat-12',`Triângulo retângulo de catetos ${a} e ${b}. Qual a hipotenusa?`,5*k,[a+b,6*k,2*k,8*k],`Pitágoras: √(${a}²+${b}²)=${5*k}.`)}
for(let k=2;k<=5;k++)q('mat-13',`O volume de um cilindro de raio ${k} cm e altura 3 cm é:`,`${3*k*k}π cm³`,[`${3*k*k-1}π cm³`,`${k*k}π cm³`,`${6*k*k}π cm³`,`${3*k*k+1}π cm³`],`V=πr²h=π×${k}²×3.`);
q('mat-14','Se θ está no primeiro quadrante e senθ=5/13, cosθ é:','12/13',['5/12','13/12','8/13','−12/13'],'sen²+cos²=1; cosθ=√(1−25/169)=12/13, positivo no primeiro quadrante.');
q('mat-14','Qual é sen(30°)?','1/2',['√3/2','√2/2','1','0'],'Em triângulo 30°–60°–90°, o cateto oposto a 30° mede metade da hipotenusa.');
q('mat-14','2cosθ=1 no intervalo de 0° até 360° (excluindo 360°). Quais ângulos?','60° e 300°',['30° e 330°','60° e 120°','120° e 240°','0° e 180°'],'cosθ=1/2 nos quadrantes I e IV, ângulos 60° e 300°.');
for(let k=2;k<=5;k++)num('mat-15',`Calcule (${k}+i)(${k}−i).`,k*k+1,[k*k-1,k*k,k*k+2,k*k+3],`Produto de conjugados: ${k}²−i²=${k*k}+1.`);
for(let k=2;k<=5;k++)num('mat-16',`Se P(x)=x²−${k}x+2, qual o resto da divisão por x−${k}?`,2,[0,1,k*k+2,k*k+1],`O resto é P(${k})=${k}²−${k}×${k}+2=2.`);
for(let k=5;k<=8;k++)num('mat-17',`Quantas duplas distintas podem ser formadas com ${k} pessoas, sem importar a ordem?`,k*(k-1)/2,[k*(k-1),k,k*(k-1)/2+1,k*(k-1)/2-1],`C(${k},2)=${k}×${k-1}/2=${k*(k-1)/2}.`);
q('mat-17','Um dado honesto de seis faces é lançado. Qual a chance de sair número maior que 4?','1/3',['1/6','1/2','2/3','5/6'],'Resultados favoráveis são 5 e 6, então 2/6=1/3.');
for(let k=2;k<=5;k++)num('mat-18',`A média aritmética de ${k}, ${k+3}, ${k+6} é:`,k+3,[k,k+2,k+4,k+6],`Some os três valores e divida por 3: ${k+3}.`);
q('mat-18','Capital de R$ 200 rende juros compostos de 10% por dois períodos. Montante?','R$ 242',['R$ 240','R$ 220','R$ 202','R$ 244'],'200×1,1²=200×1,21=242.');
for(let k=1;k<=4;k++)num('mat-19',`Distância entre A=(0,0) e B=(${3*k},${4*k})?`,5*k,[7*k,6*k,4*k,3*k],`√[(${3*k})²+(${4*k})²]=${5*k}.`);
for(let k=2;k<=5;k++)num('mat-20',`Calcule o limite quando x→${k} de (x²−${k*k})/(x−${k}).`,2*k,[k,0,2*k+1,k*k+3],`Fatore o numerador e cancele x−${k} no entorno do ponto. Resta x+${k}, cujo limite é ${2*k}.`);
for(let k=2;k<=5;k++)q('mat-21',`Qual é a derivada de f(x)=${k}x²+3x?`,`${2*k}x+3`,[`${k}x+3`,`${2*k}x+1`,`${k}x²+3`,`${2*k}x²+3x`],`Derive termo a termo: d(x²)/dx=2x, d(3x)/dx=3.`);
for(let k=2;k<=5;k++)num('mat-22',`Calcule a integral definida de ${k}x entre x=0 e x=2.`,2*k,[k,4*k,2*k+1,2*k-1],`Primitiva: (${k}/2)x². Em 2 menos em 0, vale ${2*k}.`);
// Physics, units are intentionally explicit.
for(let k=2;k<=6;k++)num('fis-01',`Um veículo viaja a ${36*k} km/h. Qual a velocidade em m/s?`,10*k,[36*k,10*k+1,10*k-1,5*k],`Divida por 3,6: ${36*k}/3,6=${10*k} m/s.`);
for(let k=1;k<=4;k++)num('fis-02',`Forças perpendiculares de ${3*k} N e ${4*k} N atuam no corpo. Módulo da resultante?`,5*k,[7*k,6*k,3*k,4*k],`Use Pitágoras: √(${3*k}²+${4*k}²)=${5*k} N.`);
for(let k=2;k<=6;k++)num('fis-03',`Um barco começa em x=5 m e mantém v=${k} m/s por 8 s. Posição final em m?`,5+8*k,[5+8*k-1,5+7*k,5+9*k,5+8*k+1],`x=x₀+vt=5+${k}×8=${5+8*k} m.`);
for(let k=2;k<=5;k++)num('fis-04',`Um móvel parte do repouso com aceleração constante de ${k} m/s² por 6 s. Velocidade final em m/s?`,k*6,[k*3,k*5,k*7,k*36],`v=v₀+at=0+${k}×6=${k*6} m/s.`);
for(let k=2;k<=5;k++)num('fis-05',`Um objeto gira com velocidade tangencial ${2*k} m/s em circunferência de raio ${k} m. Aceleração centrípeta (m/s²)?`,4*k,[2*k,k,4*k+1,4*k-1],`a=v²/r=(${2*k})²/${k}=${4*k} m/s².`);
for(let k=2;k<=5;k++)num('fis-06',`Corpo de massa ${k} kg recebe força resultante ${7*k} N. Aceleração em m/s²?`,7,[k,k+7,6,8],`F=ma ⇒ a=${7*k}/${k}=7 m/s².`);
for(let k=2;k<=5;k++)num('fis-07',`Energia cinética de uma massa de ${2*k} kg a 3 m/s, em joules?`,9*k,[3*k,18*k,6*k,9*k+1],`Ec=mv²/2=(${2*k}×9)/2=${9*k} J.`);
for(let k=2;k<=5;k++)num('fis-08',`Dois corpos de massa ${k} kg. O primeiro tem velocidade 8 m/s e o segundo está parado. Eles colam. Velocidade final em m/s?`,4,[8,2,0,6],`Conservação: ${k}×8=(${2*k})v ⇒ v=4 m/s.`);
for(let k=2;k<=5;k++)num('fis-09',`Força perpendicular de ${10*k} N aplicada a ${k} m do eixo. Torque em N·m?`,10*k*k,[10*k,10*k*k+1,10*k*k-1,20*k*k],`τ=Fd=${10*k}×${k}=${10*k*k} N·m.`);
for(let k=2;k<=5;k++)num('fis-10',`Pressão manométrica em água a ${k} m abaixo da superfície (ρ=1000 kg/m³, g=10 m/s²), em kPa?`,10*k,[k,100*k,10*k+1,10*k-1],`ρgh=1000×10×${k}=${10000*k} Pa = ${10*k} kPa.`);
for(let k=2;k<=5;k++)num('fis-11',`Uma onda de comprimento ${k} m tem frequência 6 Hz. Velocidade em m/s?`,6*k,[k,6*k+1,6*k-1,12*k],`v=λf=${k}×6=${6*k} m/s.`);
q('fis-11','Em um MHS ideal, no extremo da trajetória, a velocidade é:','zero',['máxima','sempre negativa','igual à aceleração','infinita'],'No extremo, a velocidade se anula momentaneamente e a aceleração tem módulo máximo.');
for(let k=2;k<=5;k++)num('fis-12',`Um sinal sonoro viaja em ar a 340 m/s por ${k} segundos. Distância em m?`,340*k,[170*k,340*k+1,340*k-1,680*k],`d=vt=340×${k}=${340*k} m.`);
q('fis-12','Lente convergente fina de f=10 cm com objeto real a 30 cm. Distância da imagem real?','15 cm',['10 cm','20 cm','30 cm','5 cm'],'1/p′=1/10−1/30=2/30; p′=15 cm.');
for(let k=2;k<=5;k++)q('fis-13',`Temperatura de ${10*k} °C em Kelvin, adotando 273 para conversão?`,`${273+10*k} K`,[`${273-10*k} K`,`${10*k} K`,`${274+10*k} K`,`${272+10*k} K`],`T(K)=T(°C)+273. Resultado aproximado: ${273+10*k} K.`);
for(let k=2;k<=5;k++)num('fis-14',`Calor sensível para aquecer ${100*k} g de água em 5 °C, c=1 cal/(g·°C). Resultado em cal?`,500*k,[100*k,500*k+1,500*k-1,1000*k],`Q=mcΔT=${100*k}×1×5=${500*k} cal.`);
for(let k=2;k<=5;k++)num('fis-15',`Gás recebe ${100*k} J de calor e realiza 50 J de trabalho. Variação de energia interna em J?`,100*k-50,[100*k+50,100*k,100*k-40,100*k-60],`Convenção ΔU=Q−W=${100*k}−50=${100*k-50} J.`);
q('fis-16','A distância entre duas cargas pontuais dobra, mantidas as cargas. A força elétrica fica:','um quarto da força inicial',['metade da inicial','duas vezes maior','quatro vezes maior','inalterada'],'A lei de Coulomb depende de 1/r²; dobrar r reduz F a 1/4.');
q('fis-16','Uma carga de 2 C está em campo uniforme de 8 N/C, na direção do campo. Intensidade da força?','16 N',['4 N','8 N','2 N','10 N'],'F=qE=2×8=16 N.');
q('fis-16','Um capacitor de 4 F sob 3 V armazena qual carga ideal?','12 C',['7 C','1 C','3 C','4 C'],'Q=CU=4×3=12 C.');
for(let k=2;k<=5;k++)num('fis-17',`Resistor ôhmico de ${k} Ω é submetido a ${6*k} V. Corrente em A?`,6,[3,5,7,6*k],`Pela lei de Ohm, I=U/R=${6*k}/${k}=6 A.`);
q('fis-17','Dois resistores de 6 Ω e 3 Ω em paralelo têm resistência equivalente:', '2 Ω',['9 Ω','3 Ω','6 Ω','18 Ω'],'1/Req=1/6+1/3=1/2 ⇒ Req=2 Ω.');
q('fis-18','Uma carga elétrica move-se paralelamente a um campo magnético uniforme. Força magnética?','zero',['máxima','igual a qvB','igual a qB','sempre aponta na direção da velocidade'],'F=qvB senθ e θ=0°, então a força é nula.');
q('fis-18','Segundo a lei de Lenz, o sentido da corrente induzida tende a:','opor-se à variação do fluxo que a produz',['favorecer sempre a variação de fluxo','anular o campo original em toda situação','independer do fluxo','produzir energia sem fonte'],'A corrente induzida gera efeito magnético contrário à variação de fluxo.');
q('fis-18','Um transformador ideal tem 100 espiras no primário e 200 no secundário. Vp=12 V. Vs?','24 V',['6 V','12 V','48 V','100 V'],'Vs/Vp=Ns/Np=2 ⇒ Vs=24 V.');
// Original language questions, designed to require reasoning rather than recognition of external content.
const lang=[
['por-01','“Embora o simulador falhasse algumas vezes, a equipe continuava treinando.” A relação entre as orações é:','concessão',['causa','finalidade','tempo','consequência'],'Embora indica concessão: a falha não impediu o treino.'],
['por-01','“A revisão ajudou a lembrar os conceitos, mas não dispensou a prática.” O texto sustenta que:','revisar ajuda, porém praticar continua necessário',['revisar substitui toda prática','a revisão foi inútil','praticar impede a revisão','revisar garante aprovação'],'O conectivo mas introduz ressalva à primeira afirmação.'],
['por-02','Qual palavra é proparoxítona?','médico',['café','papel','maré','tambor'],'MÉ-di-co tem a antepenúltima sílaba tônica.'],
['por-02','Qual grafia está correta?','anti-inflamatório',['antiinflamatório','anti inflamatório','antí-inflamatório','antii-flamatório'],'O prefixo anti termina em i, e inflamatório começa em i; usa-se hífen.'],
['por-03','Em “O oficial atento ouviu a orientação”, atento é:','adjetivo',['substantivo','verbo','advérbio','artigo'],'Caracteriza o substantivo oficial.'],
['por-03','Em “Eles estudaram cuidadosamente”, cuidadosamente é:','advérbio',['pronome','adjetivo','conjunção','substantivo'],'Modifica o verbo estudaram, indicando modo.'],
['por-04','Qual palavra exemplifica derivação prefixal?','infeliz',['guarda-chuva','passatempo','pedreiro','florista'],'Há prefixo in- adicionado à base feliz.'],
['por-04','Qual palavra é antônima de “prudente”?','imprudente',['cauteloso','sensato','cuidadoso','precavido'],'Imprudente expressa sentido oposto.'],
['por-05','Em “Se ela treinasse mais, avançaria”, treinasse está em que modo?','subjuntivo',['indicativo','imperativo','infinitivo','gerúndio'],'Treinasse expressa condição hipotética no pretérito imperfeito do subjuntivo.'],
['por-05','Qual forma é um gerúndio?','estudando',['estudar','estudado','estudasse','estudará'],'Gerúndio de estudar termina em -ando.'],
['por-06','Em “O marinheiro examinou o mapa”, o mapa exerce função de:','objeto direto',['sujeito','vocativo','adjunto adverbial','objeto indireto'],'Examinou o quê? O mapa. Complemento sem preposição exigida.'],
['por-06','Em “À noite, Wesley revisou a teoria”, à noite é:','adjunto adverbial de tempo',['sujeito','objeto direto','predicativo do sujeito','aposto'],'Indica a circunstância temporal.'],
['por-07','“Treinei bastante, portanto melhorei.” Portanto introduz:','conclusão',['oposição','causa','condição','concessão'],'A segunda oração apresenta conclusão derivada da primeira.'],
['por-07','“Quando o sinal tocou, a equipe saiu.” A oração iniciada por quando é:','subordinada adverbial temporal',['coordenada adversativa','subordinada causal','coordenada conclusiva','substantiva objetiva direta'],'Localiza no tempo a saída da equipe.'],
['por-08','Qual frase tem concordância correta?','Havia muitos candidatos.',['Haviam muitos candidatos.','Existia muitos candidatos.','Fazem dois anos que estudo.','Os candidatos chegou cedo.'],'Haver no sentido de existir é impessoal e fica no singular.'],
['por-08','Escolha a frase correta.','As questões difíceis foram resolvidas.',['As questão difíceis foram resolvidas.','As questões difícil foi resolvidas.','A questões difíceis foram resolvida.','As questões difíceis foi resolvido.'],'Artigo, substantivo, adjetivo, verbo e particípio concordam adequadamente.'],
['por-09','Assinale a frase com crase obrigatória.','Fui à biblioteca.',['Fui à pé.','Comecei à estudar.','Entreguei à ele.','Vi à professora.'],'Ir exige preposição a e biblioteca admite artigo a. As demais construções não pedem crase.'],
['por-09','Na norma-padrão, qual colocação pronominal está correta?','Não me esqueci do exercício.',['Não esqueci-me do exercício.','Nunca esqueci-me.','Jamais explicou-me.','Nada disse-me.'],'Palavras negativas atraem o pronome para antes do verbo.'],
['por-10','Qual frase apresenta pontuação adequada?','Wesley, depois da aula, revisou a matéria.',['Wesley, revisou a matéria.','Wesley revisou, a matéria.','Wesley revisou a, matéria.','Wesley depois, da aula revisou a matéria.'],'As duas vírgulas isolam a expressão intercalada.'],
['por-10','Em “Ela disse: — Vou revisar amanhã”, o trecho depois dos dois-pontos está em:','discurso direto',['discurso indireto','discurso indireto livre','narração descritiva','voz passiva'],'Reproduz a fala da personagem.'],
['por-11','“O livro abriu uma janela para o mundo.” Qual figura predomina?','metáfora',['hipérbato','eufemismo','onomatopeia','pleonasmo'],'Janela é empregada figuradamente para representar acesso ao conhecimento.'],
['por-11','“Estudar é remar contra a própria desistência.” A palavra remar significa, no contexto:','esforçar-se para superar dificuldades',['navegar literalmente','interromper estudos','viajar a bordo','dispensar disciplina'],'O texto usa remo como metáfora de esforço.'],
['eng-01','“The crew arrived early because the weather was good.” Why did the crew arrive early?','Because the weather was good.',['Because the ship was late.','Because the weather was bad.','Because they were lost.','Because they did not travel.'],'Because introduces the cause explicitly stated in the sentence.'],
['eng-01','Choose the Portuguese meaning of “The ship leaves at noon.”','O navio parte ao meio-dia.',['O navio chega à noite.','O navio parte de manhã.','A tripulação almoça no navio.','O navio espera até amanhã.'],'Leaves means parte/sai; noon means meio-dia.'],
['eng-02','Choose the correct article: “She waited for ___ hour.”','an',['a','theirs','many','these'],'Hour begins with a vowel sound because h is silent.'],
['eng-02','“Those are ___ books.” (the books belong to them)','their',['there','they','them','theirs'],'Their is a possessive determiner before a noun.'],
['eng-03','Complete: “He ___ mathematics every day.”','studies',['study','studying','are studying','have studied'],'Third-person singular simple present: study → studies.'],
['eng-03','Choose the correct question.','Does she study English?',['Does she studies English?','Do she studies English?','Is she study English?','She does study English?'],'Does is followed by the base form study.'],
['eng-04','“Look! They ___ the ship now.”','are cleaning',['cleans','cleaned yesterday','will cleaned','has clean'],'Present continuous: are + -ing, action happening now.'],
['eng-04','“Yesterday, he ___ two chapters.”','read',['reads','reading','will read','has reading'],'Simple past of read is written read and pronounced differently.'],
['eng-05','“She has already ___ the exercise.”','finished',['finish','finishing','finishes','to finish'],'Present perfect requires have/has + past participle.'],
['eng-05','“Before I arrived, the lesson ___ started.”','had',['have','has','is','will'],'Past perfect marks the action that happened before another past action.'],
['eng-06','“The meeting starts ___ 8 a.m.”','at',['on','in','to','from'],'At is used with a specific clock time.'],
['eng-06','“Although he was tired, he studied.” Although expresses:','contrast',['cause','sequence','addition','result'],'Although introduces concession or contrast.'],
['eng-07','“This route is ___ than the old one.”','shorter',['shortest','more short than','short','most short'],'Comparative of short is shorter.'],
['eng-07','“How ___ water do you need?”','much',['many','few','several','these'],'Water is uncountable; much is used with uncountable nouns.'],
['eng-08','“You ___ wear a life jacket during the drill.” (obligation)','must',['might','could','would','may'],'Must expresses a strong obligation.'],
['eng-08','“She enjoys ___ in English.”','reading',['read','to reading','reads','has read'],'Enjoy is followed by the -ing form.'],
['eng-09','Active: “The crew repaired the engine.” Choose passive.','The engine was repaired by the crew.',['The engine repaired the crew.','The engine is repair by the crew.','The crew was repaired.','The engine has repairing.'],'Past passive uses was/were + past participle.'],
['eng-09','“He said, ‘I am ready.’” Choose reported form with backshift.','He said that he was ready.',['He said that I am ready.','He said that he ready.','He said that he is be ready.','He said that he were ready.'],'I becomes he and am becomes was in typical backshift.'],
['eng-10','“If I study regularly, I ___ improve.”','will',['would have','had','was','would had'],'First conditional: if + present, will + base form.'],
['eng-10','“The woman ___ teaches physics is here.”','who',['where','when','whose she','what she'],'Who introduces a relative clause referring to a person.'],
['eng-11','“Eventually, the rain stopped.” What does eventually mean here?','por fim',['eventualmente no sentido de talvez','imediatamente','raramente','nunca'],'Eventually commonly means in the end, after some time.'],
['eng-11','“Do not give up.” The phrasal verb means:','desistir',['entregar','subir','acelerar','conduzir'],'Give up means stop trying or abandon an effort.'],
['eng-12','“Fog reduced visibility; therefore, the captain slowed down.” Why did the captain slow down?','Because visibility was reduced by fog.',['Because visibility improved.','Because the crew was asleep.','Because the ship was empty.','Because the captain wanted to leave.'],'Therefore connects the consequence to the preceding cause.'],
['eng-12','“Unlike the previous test, this one was difficult.” What can be inferred?','The previous test was less difficult.',['Both tests were equally difficult.','The previous test was harder.','There was no previous test.','The current test was easy.'],'Unlike signals a contrast with the previous test.']
];
for(const a of lang)q(...a);
export const QUESTIONS=Object.freeze(bank);
export function pickQuestions({subject='all',topic='all',level='all',count=10,seedValue=Date.now(),exclude=[]}={}){
 const ex=new Set(exclude);
 let pool=QUESTIONS.filter(q=>(subject==='all'||q.subject===subject)&&(topic==='all'||q.topic===topic)&&(level==='all'||q.level===level)&&!ex.has(q.id));
 return shuffle(pool,String(seedValue)).slice(0,Math.max(0,Math.min(count,pool.length)));
}
export function mockQuestions(countPerSubject=20,seedValue=Date.now()){
 return ['por','eng','mat','fis'].flatMap(s=>pickQuestions({subject:s,count:countPerSubject,seedValue:String(seedValue)+s}));
}
