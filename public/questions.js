import {zeroQuestions} from './foundations.js';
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
// Extra original, deterministic practice variants. Appending keeps all v1 IDs stable.
const nv=(topic,stem,value,unit,explanation)=>{
 const c=Number(value);if(!Number.isFinite(c)||!Number.isInteger(c))throw Error('Valor de exercício inválido');
 const fmt=x=>String(x)+unit;
 q(topic,stem,fmt(c),[2*c+1,c-1,c+2,c+4].filter((n,i,a)=>n!==c&&a.indexOf(n)===i).concat([c+6,c+7,c+8,c+9]).filter((n,i,a)=>n!==c&&a.indexOf(n)===i).slice(0,4).map(fmt),explanation);
};
for(let k=2;k<=13;k++){
 const a=k+2,b=k+1;
 nv('mat-01',`Calcule (${a} + ${b}) × 3 − ${k}.`,(a+b)*3-k,'',`Parênteses primeiro: ${a+b}. Multiplique por 3 e subtraia ${k}: ${(a+b)*3-k}.`);
 nv('mat-02',`Em uma lista de ${20*k} exercícios, 25% foram feitos. Quantos exercícios?`,5*k,'',`25% = 1/4. Divida ${20*k} por 4: ${5*k}.`);
 nv('mat-03',`Calcule √${(k+3)**2} + 2².`,k+7,'',`A raiz quadrada positiva é ${k+3}; 2²=4. Soma: ${k+7}.`);
 nv('mat-04',`Uma equipe percorre ${k*15} km em ${k} horas a velocidade constante. Quantos quilômetros em ${k+2} horas?`,(k+2)*15,' km',`Distância por hora: 15 km. Multiplique por ${k+2} horas.`);
 nv('mat-05',`Resolva 4(x − ${k}) = ${4*(k+1)}.`,2*k+1,'',`Divida ambos os lados por 4: x−${k}=${k+1}. Some ${k}.`);
 nv('mat-06',`Em um grupo de ${k*10} alunos, ${k*6} estudam inglês, ${k*5} matemática e ${k*2} estudam ambas. Quantos estudam pelo menos uma dessas matérias?`,k*9,'',`Use |A∪B|=|A|+|B|−|A∩B|. ${k*6}+${k*5}−${k*2}=${k*9}.`);
 nv('mat-07',`O produto das raízes de x² − ${2*k+1}x + ${k*(k+1)}=0 é:`,k*(k+1),'',`Pelas relações de Girard, produto=c/a=${k*(k+1)}.`);
 nv('mat-08',`Para f(x)=2x²−3x+1, determine f(${k}).`,2*k*k-3*k+1,'',`Substitua x por ${k}: 2×${k*k}−3×${k}+1=${2*k*k-3*k+1}.`);
 nv('mat-09',`Determine x: 3ˣ = ${3**k}.`,k,'',`Escreva o segundo membro como 3^${k}; bases iguais implicam expoentes iguais.`);
 nv('mat-10',`Uma PG tem a₁=${k} e razão 2. Qual é a soma dos cinco primeiros termos?`,31*k,'',`S₅=a₁(2⁵−1)/(2−1)=${k}×31.`);
 nv('mat-11',`Resolva o sistema x+y=${3*k+2}, x−y=${k}. Qual é x?`,2*k+1,'',`Some as equações: 2x=${4*k+2}. Divida por 2.`);
 nv('mat-12',`Um trapézio tem bases de ${2*k} cm e ${4*k} cm, e altura 5 cm. Área?`,15*k,' cm²',`A=(B+b)h/2=(${4*k}+${2*k})×5/2.`);
 nv('mat-13',`Um prisma de base retangular de ${k} cm por 4 cm tem altura 3 cm. Volume?`,12*k,' cm³',`V = área da base × altura = ${k}×4×3.`);
 nv('mat-14',`Num triângulo retângulo, o lado oposto a um ângulo de 30° tem ${k} cm. Qual é a hipotenusa?`,2*k,' cm',`sen 30°=1/2=oposto/hipotenusa. Logo a hipotenusa vale duas vezes ${k}.`);
 nv('mat-15',`Qual é o módulo do número complexo z=${3*k}+${4*k}i?`,5*k,'',`|z|=√[(${3*k})²+(${4*k})²]=${5*k}.`);
 nv('mat-16',`Qual o resto da divisão de P(x)=x³+2x−1 por x−${k}?`,k**3+2*k-1,'',`Teorema do resto: P(${k})=${k**3}+${2*k}−1.`);
 nv('mat-17',`Em uma sala há ${k+4} pessoas. De quantas formas escolher um líder e um vice (pessoas diferentes)?`,(k+4)*(k+3),'',`A ordem importa: ${k+4} escolhas para líder e ${k+3} restantes para vice.`);
 nv('mat-18',`A mediana dos dados ordenados ${k}, ${k+4}, ${k+7}, ${k+10}, ${k+14} é:`,k+7,'',`Há cinco valores. A mediana é o terceiro, ${k+7}.`);
 nv('mat-19',`Calcule o produto escalar dos vetores u=(${k}, 3) e v=(2, 4).`,2*k+12,'',`u·v=${k}×2+3×4.`);
 nv('mat-20',`Calcule lim x→${k} de (x² + 3x + 2).`,k*k+3*k+2,'',`Polinômios são contínuos. Substitua x diretamente por ${k}.`);
 nv('mat-21',`Se f(x)=x³+2x, determine f′(${k}).`,3*k*k+2,'',`f′(x)=3x²+2; f′(${k})=${3*k*k+2}.`);
 nv('mat-22',`Calcule ∫₀^${k} 2x dx.`,k*k,'',`A antiderivada de 2x é x². Avalie nos limites: ${k}²−0².`);
 nv('fis-01',`Converta ${36*k} km/h para m/s.`,10*k,' m/s',`Divida a velocidade em km/h por 3,6: ${36*k}/3,6=${10*k}.`);
 nv('fis-02',`Um vetor tem componentes perpendiculares ${3*k} N e ${4*k} N. Qual é seu módulo?`,5*k,' N',`Pitágoras: √((${3*k})²+(${4*k})²)=${5*k} N.`);
 nv('fis-03',`Em MRU a velocidade é ${k+3} m/s. Qual é o deslocamento em 12 s?`,12*(k+3),' m',`Δs=vΔt=${k+3}×12.`);
 nv('fis-04',`Um móvel parte do repouso com aceleração de ${k} m/s². Qual é a velocidade após 6 s?`,6*k,' m/s',`v=v₀+at=0+${k}×6.`);
 nv('fis-05',`Uma partícula faz ${k*20} voltas em 10 s. Qual é a frequência?`,2*k,' Hz',`f=N/Δt=${k*20}/10.`);
 nv('fis-06',`Um corpo de massa ${k} kg sofre duas forças horizontais opostas, de ${(k+5)*k} N e ${3*k} N. Módulo da aceleração?`,k+2,' m/s²',`Resultante=${(k+2)*k} N. Pela segunda lei, a=F/m=${(k+2)*k}/${k}=${k+2}.`);
 nv('fis-07',`Uma força constante de ${k*5} N, paralela ao movimento, desloca um objeto por 4 m. Trabalho?`,20*k,' J',`W=F·d·cos 0°=${k*5}×4.`);
 nv('fis-08',`Uma massa de ${k} kg move-se a 7 m/s. Módulo de sua quantidade de movimento?`,7*k,' kg·m/s',`p=mv=${k}×7.`);
 nv('fis-09',`Uma força de ${10*k} N perpendicular atua na ponta de uma barra com braço de 3 m. Módulo do torque?`,30*k,' N·m',`τ=Fd sen 90°=${10*k}×3.`);
 nv('fis-10',`Uma caixa exerce força perpendicular de ${100*k} N sobre uma área de 2 m². Pressão média?`,50*k,' Pa',`p=F/A=${100*k}/2.`);
 nv('fis-11',`Uma onda tem comprimento ${k} m e frequência 8 Hz. Velocidade de propagação?`,8*k,' m/s',`v=λf=${k}×8.`);
 nv('fis-12',`Em um espelho plano, um objeto está a ${k+2} cm do espelho. Qual é a distância entre objeto e imagem?`,2*(k+2),' cm',`A imagem está à mesma distância atrás do espelho. A separação é o dobro.`);
 nv('fis-13',`Uma temperatura de ${5*k} °C corresponde a quantos kelvin? Use a aproximação T(K)=T(°C)+273.`,5*k+273,' K',`Some 273 a ${5*k}.`);
 nv('fis-14',`Um corpo de massa ${k} kg e calor específico de 400 J/(kg·°C) é aquecido em 5 °C. Calor absorvido?`,2000*k,' J',`Q=mcΔT=${k}×400×5.`);
 nv('fis-15',`Um gás recebe ${k*100} J de calor e realiza trabalho de ${k*40} J. Variação da energia interna?`,60*k,' J',`Pela primeira lei: ΔU=Q−W=${k*100}−${k*40}.`);
 nv('fis-16',`Uma carga de ${k} C atravessa uma diferença de potencial de 12 V. Qual o módulo da variação da energia potencial elétrica?`,12*k,' J',`|ΔU|=|qΔV|=${k}×12.`);
 nv('fis-17',`Um resistor de ${k} Ω é percorrido por uma corrente de 3 A. Potência dissipada?`,9*k,' W',`P=Ri²=${k}×3².`);
 nv('fis-18',`Uma espira com ${k} voltas sofre variação de fluxo magnético de 4 Wb por volta em 2 s. Módulo da força eletromotriz média?`,2*k,' V',`Faraday: |ε|=N|ΔΦ|/Δt=${k}×4/2.`);
}

// Author-written reading, grammar and English items, not copied course questions.
const extraLanguage=[
['por-01','Leia: “O laboratório não ampliou o horário; passou a agendar atendimentos para reduzir filas.” Qual é a ideia central?','Organização dos atendimentos para reduzir filas.',['Aumento do horário de funcionamento.','Fechamento do laboratório.','Proibição de atender estudantes.','Redução do número de funcionários.'],'O texto contrapõe não ampliar horário a agendar atendimentos com finalidade de reduzir filas.'],
['por-01','Leia: “Apesar da previsão de chuva, os alunos mantiveram a atividade planejada.” O que se conclui com segurança?','A atividade foi mantida.',['A chuva ocorreu necessariamente.','Todos os alunos ficaram satisfeitos.','A previsão estava errada.','A escola suspendeu as aulas.'],'A oração principal informa que a atividade foi mantida; a previsão não confirma chuva.'],
['por-01','Leia: “O grupo testou dois métodos. O primeiro foi rápido; o segundo, mais preciso.” Que informação é explícita?','O segundo método teve maior precisão.',['O primeiro método falhou por completo.','O segundo método era mais rápido.','Ambos produziram o mesmo resultado.','O grupo desistiu dos testes.'],'O adjetivo comparativo mais preciso qualifica o segundo método.'],
['por-02','Qual palavra está corretamente grafada?','Exceção',['Esseção','Excessão','Exceçâo','Eceção'],'A grafia normativa é exceção, com xc e ç.'],
['por-02','Assinale a forma com hífen empregada corretamente.','Anti-inflamatório',['Autó-escola','Extra-ordinário','Contra-regra','Multi-cultural'],'Usa-se hífen quando o prefixo termina na mesma vogal que inicia a palavra seguinte: anti-inflamatório.'],
['por-02','Identifique a palavra cuja antepenúltima sílaba é tônica.','Matemática',['Café','Naval','Papel','Estudar'],'A sílaba tônica de matemática é má, a antepenúltima.'],
['por-03','Em “A equipe revisou cuidadosamente o relatório”, qual é a classe de “cuidadosamente”?','Advérbio',['Substantivo','Pronome','Adjetivo','Preposição'],'Cuidadosamente modifica o verbo revisou, indicando modo.'],
['por-03','Em “Ela entregou seus livros”, “seus” é:','Pronome possessivo',['Conjunção','Advérbio','Verbo','Interjeição'],'Seus acompanha livros e indica posse.'],
['por-03','Em “O navio grande atracou”, a palavra “grande” é:','Adjetivo',['Artigo','Preposição','Pronome pessoal','Conjunção'],'Grande caracteriza o substantivo navio.'],
['por-04','Qual palavra é formada por prefixação?','Desleal',['Couve-flor','Pedreiro','Beija-flor','Girassol'],'Des- é prefixo associado ao adjetivo leal.'],
['por-04','Em “O aluno quebrou o silêncio”, “quebrou” tem sentido:','Figurado',['Literal de partir em pedaços','De medir comprimento','De contar objetos','De calcular velocidade'],'Quebrar o silêncio significa interrompê-lo, não partir materialmente algo.'],
['por-04','Em “A resposta foi clara”, qual antônimo cabe no contexto?','Obscura',['Luminosa','Exata','Direta','Evidente'],'Obscura, nesse contexto, significa difícil de compreender.'],
['por-05','“Se ele estudasse diariamente, teria mais prática.” Estudasse está no:','Pretérito imperfeito do subjuntivo',['Futuro do presente','Pretérito perfeito do indicativo','Presente do indicativo','Imperativo afirmativo'],'A hipótese usa se + pretérito imperfeito do subjuntivo.'],
['por-05','Complete segundo a norma-padrão: “Quando nós ___ o exercício, revisaremos o cálculo.”','Terminarmos',['Terminaria','Terminou','Terminávamos','Terminasse'],'Quando + ação futura requer futuro do subjuntivo; nós terminarmos.'],
['por-05','“Eu tinha resolvido as questões.” Qual é o verbo principal da locução?','Resolvido',['Eu','Tinha','As','Questões'],'Tinha é auxiliar; resolvido é a forma nominal do verbo principal resolver.'],
['por-06','Em “Chegaram cedo os estudantes”, o sujeito é:','Os estudantes',['Cedo','Chegaram cedo','Indeterminado','Oração sem sujeito'],'Os estudantes concorda com chegaram, mesmo depois do verbo.'],
['por-06','Em “A pesquisadora analisou os dados”, “os dados” funciona como:','Objeto direto',['Sujeito','Predicativo do sujeito','Adjunto adverbial','Vocativo'],'Analisar exige complemento sem preposição obrigatória.'],
['por-06','Qual oração tem verbo impessoal no sentido de existir?','Havia muitos livros na mesa.',['Os livros chegaram.','Os alunos haviam estudado.','Faltaram duas folhas.','A equipe encontrou erros.'],'Haver com sentido existencial é impessoal.'],
['por-07','“O plano mudou porque faltou energia.” Porque introduz oração de:','Causa',['Concessão','Finalidade','Comparação','Condição'],'A falta de energia explica o motivo da mudança.'],
['por-07','“Mesmo que esteja difícil, continue praticando.” A primeira oração expressa:','Concessão',['Causa','Conclusão','Consequência','Tempo'],'Mesmo que admite obstáculo sem impedir a ação principal.'],
['por-07','“Leia a teoria e resolva questões.” A conjunção “e” estabelece:','Adição',['Oposição','Causa','Condição','Concessão'],'E soma duas ações coordenadas.'],
['por-08','Qual frase está de acordo com a concordância verbal?','Faltam três páginas para concluir.',['Falta três páginas para concluir.','Os alunos chegou cedo.','Existia muitos erros.','Fazem dois anos que estudo.'],'O sujeito é três páginas, portanto o verbo faltar vai ao plural.'],
['por-08','Qual forma é adequada?','As alunas ficaram atentas.',['As alunas ficaram atento.','As alunas ficou atentas.','As alunas ficaram atentos.','As aluna ficaram atenta.'],'O predicativo atentas concorda em gênero e número com alunas.'],
['por-08','Assinale a construção correta na norma-padrão.','Faz três meses que comecei.',['Fazem três meses que comecei.','Houveram mudanças ontem.','Havia chegado os alunos.','Existe dúvidas comuns.'],'Fazer indicando tempo decorrido é impessoal e fica no singular.'],
['por-09','Complete: “O estudante chegou ___ escola.”','À',['Á','Ao','Às uma','Aos'],'Chegar, nesse uso, rege a; escola admite artigo a. A + a = à.'],
['por-09','Qual frase apresenta próclise obrigatória pela presença de palavra negativa?','Não me avisaram.',['Não avisaram-me.','Me não avisaram.','Não avisarão-me.','Não me avisar-me.'],'A palavra não atrai o pronome átono para antes do verbo.'],
['por-09','Na norma-padrão, em qual oração a regência de “assistir” no sentido de ver está adequada?','Assisti ao filme.',['Assisti o filme.','Assisti no filme.','Assisti com o filme.','Assisti para o filme.'],'Assistir no sentido de ver, na regência tradicional cobrada em provas, pede a.'],
['por-10','Em “Wesley, confira o gabarito”, a vírgula separa:','Vocativo',['Sujeito do predicado','Objeto do verbo','Aposto enumerativo','Oração relativa restritiva'],'Wesley é pessoa diretamente chamada; vocativo é isolado por vírgula.'],
['por-10','Qual frase pontua corretamente uma enumeração?','Estudei matemática, inglês e física.',['Estudei, matemática inglês e física.','Estudei matemática inglês, e, física.','Estudei, matemática, inglês, e física.','Estudei matemática, inglês e, física.'],'Vírgulas separam elementos de uma enumeração simples; não se separa verbo de seu objeto.'],
['por-10','“A professora disse que o exercício era simples.” Qual tipo de discurso?','Indireto',['Direto','Indireto livre necessariamente','Vocativo','Interrogativo direto'],'A fala é recontada com verbo de dizer seguido por que, sem citação direta.'],
['por-11','Em “A cidade acordou cedo”, atribuir ação humana à cidade é:','Personificação',['Hipérbole','Antítese','Eufemismo','Onomatopeia'],'Atribuir ação humana a elemento não humano caracteriza personificação.'],
['por-11','Em “Estudei um mar de questões”, qual recurso predomina?','Metáfora',['Pleonasmo','Onomatopeia','Apóstrofe','Elipse'],'Mar designa grande quantidade por associação figurada.'],
['por-11','Leia: “Embora houvesse mais equipamentos, a produtividade não aumentou.” Qual relação entre as informações?','Contraste entre expectativa e resultado.',['Relação de causa confirmada.','Resultado inevitável do aumento de equipamentos.','Relação temporal sem contraste.','Equivalência entre equipamentos e produtividade.'],'Embora marca concessão e frustra uma expectativa de aumento.'],
['eng-01','“The ship arrived at the port.” What is the meaning of “arrived”?','Chegou',['Saiu','Comprou','Dormiu','Estudou'],'Arrive means chegar.'],
['eng-01','“The crew works together.” Which word means equipe ou tripulação?','Crew',['Works','Together','The','Port'],'Crew means a team working on a vessel or aircraft.'],
['eng-01','“The room is quiet.” Quiet means:','Silencioso',['Rápido','Cheio','Quente','Perigoso'],'Quiet means with little or no noise.'],
['eng-02','Complete: “___ umbrella is on the table.”','An',['A','Many','These','Those'],'Umbrella begins with a vowel sound, so use an.'],
['eng-02','“This book belongs to me. It is ___.”','Mine',['My','Me','I','Myself'],'Mine replaces my book; a possessive pronoun stands alone.'],
['eng-02','What is the plural of “child”?','Children',['Childs','Childes','Childrens','Childies'],'Child has the irregular plural children.'],
['eng-03','Choose: “I ___ ready.”','Am',['Is','Are','Be','Were'],'The present of to be with I is am.'],
['eng-03','Complete: “They ___ physics on Mondays.”','Study',['Studies','Studying','Studied yesterday','Is studying'],'They takes base-form simple present in habitual actions.'],
['eng-03','Choose the negative form of “She likes science.”','She does not like science.',['She do not likes science.','She not likes science.','She is not like science.','She does not likes science.'],'Use does not + base verb like.'],
['eng-04','“Right now, I ___ an English exercise.”','Am doing',['Do yesterday','Does','Will did','Have do'],'Right now signals present continuous: am + doing.'],
['eng-04','“Last week they ___ to the port.”','Went',['Go','Gone','Going','Will go'],'Went is the simple past of go.'],
['eng-04','“Look at those dark clouds! It ___ rain.”','Is going to',['Was went to','Has go to','Does going to','Is go to'],'Going to can express a prediction based on present evidence.'],
['eng-05','“We have ___ this lesson before.”','Seen',['Saw','See','Seeing','Sees'],'Present perfect: have + past participle seen.'],
['eng-05','“She ___ already left when I arrived.”','Had',['Have','Has','Will','Does'],'Past perfect describes a past action earlier than another past action.'],
['eng-05','“I have lived here ___ 2020.”','Since',['For','At','During','Ago'],'Since introduces the starting point of an ongoing period.'],
['eng-06','“The test is ___ Monday.”','On',['In','At','To','Between'],'Use on with named days.'],
['eng-06','“He was tired; ___, he finished the task.”','However',['Because','Therefore because','Before','Until'],'However signals contrast between fatigue and finishing.'],
['eng-06','“She travels ___ bus.”','By',['At','Into','To','From'],'By bus describes the means of transport.'],
['eng-07','“He runs ___ than his brother.”','Faster',['Fastest','More fast','Fastly','Most fast'],'The comparative of fast is faster.'],
['eng-07','“There are ___ books on the desk.” Choose a quantifier for count nouns.','Many',['Much','A little','Less water','Any water'],'Many modifies plural countable nouns.'],
['eng-07','“This is the ___ question in the test.” (maximum difficulty)','Most difficult',['More difficult','Difficulty','Most difficulty','Difficulter'],'Long adjective: the most difficult.'],
['eng-08','“You ___ not smoke here.” (prohibition)','Must',['Could','Might','Would','Can to'],'Must not is a prohibition.'],
['eng-08','“He decided ___ harder.”','To study',['Study to','Studying to','Studies','Studied'],'Decide is followed by a to-infinitive.'],
['eng-08','Which is an imperative?','Read the instructions.',['She reads the instructions.','They have read the instructions.','He is reading.','We read yesterday.'],'An imperative uses a base verb as an instruction.'],
['eng-09','“They clean the room every day.” Passive form?','The room is cleaned every day.',['The room was cleaning every day.','The room cleans every day.','The room is clean by they.','The room has cleaning.'],'Present passive: is + past participle cleaned.'],
['eng-09','“She said, ‘I need help.’” Conventional reported speech with backshift:','She said that she needed help.',['She said that I needed help.','She said she need help.','She said that she needs to needed help.','She said that needed she help.'],'In this standard backshift exercise, need becomes needed and I becomes she.'],
['eng-09','“The report will be written tomorrow.” The voice is:','Passive',['Active','Imperative','Conditional only','Reported question'],'Will be + past participle forms future passive.'],
['eng-10','“If I had more time, I ___ read more.”','Would',['Will','Am','Had','Do'],'Second conditional: if + past, would + base verb.'],
['eng-10','“This is the place ___ we study.”','Where',['Who','Whose','When he','Which he'],'Where introduces a relative clause of place.'],
['eng-10','“You are ready, ___?”','Aren’t you',['Are you not ready','Do you','Is it','Don’t you'],'An affirmative clause with are uses the negative tag aren’t you.'],
['eng-11','“Actually, I was at home.” Actually means:','Na verdade',['Atualmente','Amanhã','Raramente','Gentilmente'],'Actually is a false cognate; it means in fact.'],
['eng-11','“Look up the word.” What does look up mean in this context?','Pesquisar',['Levantar fisicamente','Perder','Recusar','Aguardar'],'Look up a word means search for its meaning or information.'],
['eng-11','“The meeting was called off.” What happened?','Foi cancelada.',['Foi antecipada.','Foi prolongada.','Foi escrita.','Foi repetida.'],'Call off means to cancel.'],
['eng-12','“The vessel stopped because the visibility was poor.” Why did the vessel stop?','Because it was difficult to see.',['Because the weather was perfect.','Because there was no crew.','Because it arrived early.','Because the engine was new.'],'Poor visibility means difficulty seeing; because gives the reason.'],
['eng-12','“The first trial failed, yet the team continued.” Yet indicates:','Contrast',['Cause','Definition','Purpose','Addition only'],'Yet contrasts the failure with continuing.'],
['eng-12','“The new method uses less energy than the old method.” What can be inferred?','The old method uses more energy.',['Both methods use equal energy.','The new method uses more energy.','The old method uses no energy.','The new method is necessarily slower.'],'Less than establishes a comparison of energy usage.']
];
for(const item of extraLanguage)q(...item);

zeroQuestions(add);
export const QUESTIONS=Object.freeze(bank);
export function pickQuestions({subject='all',topic='all',level='all',count=10,seedValue=Date.now(),exclude=[]}={}){
 const ex=new Set(exclude);
 let pool=QUESTIONS.filter(q=>(subject==='all'||q.subject===subject)&&(topic==='all'||q.topic===topic)&&(level==='all'||q.level===level)&&!ex.has(q.id));
 return shuffle(pool,String(seedValue)).slice(0,Math.max(0,Math.min(count,pool.length)));
}
export function mockQuestions(countPerSubject=20,seedValue=Date.now()){
 return ['por','eng','mat','fis'].flatMap(s=>pickQuestions({subject:s,count:countPerSubject,seedValue:String(seedValue)+s}));
}

