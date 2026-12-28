// A zero-prerequisite bridge. Stable IDs preserve existing progress.
const rows={
 mat:[
 ['Números, contagem e valor posicional',30,'Um número representa uma quantidade. Algarismos são os símbolos 0 a 9; os mesmos algarismos podem ter valores diferentes dependendo da posição. Uma unidade vale 1, uma dezena vale 10 unidades, uma centena vale 100 unidades. A partir da direita: unidade, dezena, centena. Em 506, o 5 vale 500, o 0 mostra que não há dezenas e o 6 vale 6.','Em 243: 2 centenas = 200; 4 dezenas = 40; 3 unidades = 3. 200+40+3=243.','Conte objetos, escreva os números de 0 a 100 e decomponha cada número em casas.',['math','ferrettoAdd']],
 ['Adição do zero',35,'Somar é juntar quantidades. Comece no primeiro número e avance na reta numérica. Ao chegar a dez unidades, troque por uma dezena.','7+5: complete 10 usando 3; restam 2. 10+2=12. Em 27+15, 7+5=12: escreva 2 e leve 1 dezena. 2+1+1=4, logo 42.','Use dedos ou riscos primeiro; depois faça contas de cabeça. Confira contando de novo.',['ferrettoAdd','math']],
 ['Subtração do zero',35,'Subtrair é descobrir quanto resta ou qual é a diferença. Troque uma dezena por dez unidades quando necessário.','32−17: troque 1 dezena por 10 unidades. 12−7=5; 2−1=1; resultado 15. Confira: 15+17=32.','Treine retirar, comparar e fazer a operação inversa.',['ferrettoAdd','math']],
 ['Multiplicação e tabuada 0 a 10',45,'Multiplicar é somar grupos iguais. Ex.: 3×4 = três grupos de quatro. Zero vezes qualquer número é zero; um vezes conserva o número.','6×7 = 5×7 + 1×7 = 35+7 = 42. Inverta: 7×6 também vale 42.','Pratique as tabuadas 0,1,2,5,10; depois 3,4,6,7,8,9. Responda antes de consultar a tabela. Repita os erros no dia seguinte.',['math','ferretto']],
 ['Divisão e resto',45,'Dividir é repartir igualmente ou contar quantos grupos cabem. Multiplicação e divisão são operações inversas.','17÷5: 3 grupos de 5 = 15, sobram 2. Quociente 3, resto 2. 24÷6=4 porque 6×4=24. Não se divide por zero.','Use desenhos de grupos. Em divisão exata, multiplique a resposta pelo divisor para conferir.',['math','ferretto']],
 ['Múltiplos, divisores e números primos',40,'Múltiplo é um resultado da tabuada. Divisor é um número que divide outro sem resto. Primo maior que 1 tem exatamente dois divisores positivos.','12 tem divisores 1,2,3,4,6,12. Múltiplos de 4: 0,4,8,12. 7 é primo; 9 não, pois 3×3=9.','Faça listas de múltiplos para encontrar MMC; liste divisores em comum para encontrar MDC.',['math','ferretto']],
 ['Números negativos e reta numérica',35,'A reta numérica aumenta para a direita. Antes do zero ficam os negativos. Um número menos negativo é maior.','−3+5: saia de −3, avance cinco casas e chegue a 2. −4−2: volte duas casas e chegue a −6.','Desenhe uma reta de −10 a 10 e treine deslocamentos.',['math','ferrettoOps']],
 ['Frações básicas e metade',35,'Divida um todo em partes iguais. O número de baixo diz quantas partes; o de cima, quantas foram tomadas.','1/2 de 8: separe 8 objetos em dois grupos iguais, cada grupo tem 4. 1/4 de 12=3.','Use papel quadriculado ou alimentos imaginários para praticar metade, terço e quarto.',['ferrettoFrac1','math']]
 ],
 fis:[
 ['O que é Física? Observar e comparar',30,'Física estuda fenômenos da natureza: movimento, calor, luz, eletricidade. Antes de calcular, descreva o fenômeno e identifique o que pode ser medido.','Uma bola parada muda de posição quando empurrada. A massa é medida em kg, a distância em metros e o tempo em segundos.','Olhe um objeto cotidiano e diga o que pode medir: comprimento, tempo ou massa.',['physics','boaro']],
 ['Medir distância, tempo e massa',35,'Medir é comparar uma quantidade com uma unidade. Use régua, relógio e balança. 1 metro tem 100 centímetros, 1 minuto tem 60 segundos.','2 minutos = 60+60 = 120 s. 300 cm = 3 m. Identifique a unidade que foi pedida antes de calcular.','Converta distâncias e tempos pequenos. Faça uma tabela com grandeza, instrumento e unidade.',['physics','math']]
 ],
 por:[
 ['Palavras, frases e pontuação inicial',30,'Palavra é uma unidade da língua com significado ou função: navio, azul, estudar. Sozinhas, as palavras podem nomear coisas, descrever ou indicar ações. Frase é um enunciado com sentido completo em um contexto: Silêncio! ou O navio chegou. Frase não exige verbo; quando contém verbo, há uma oração. Separe palavras por espaços, inicie a frase com maiúscula e use ponto final para afirmar, interrogação para perguntar e exclamação para expressar emoção ou ordem.','Em O aluno estuda. há três palavras, uma frase e uma oração porque estuda é verbo. Em Bom dia! há duas palavras e uma frase sem verbo. O aluno estuda? é uma pergunta; Cuidado! é uma advertência.','Leia frases em voz alta, conte palavras e reescreva com maiúscula e pontuação.',['portuguese','khanpt']],
 ['Quem faz o quê? Leitura de frases',35,'Descubra quem aparece na frase e o que acontece. Comece com textos de duas a três linhas, sem procurar regras complexas.','“Ana abriu o livro.” Quem? Ana. O que fez? abriu. O quê? o livro.','Responda quem, o quê, quando e onde usando apenas informações escritas.',['leticiaTexto','khanpt']]
 ],
 eng:[
 ['Alfabeto, cumprimentos e palavras comuns',30,'Aprenda pouco vocabulário por vez. Hello = olá; goodbye = tchau; yes = sim; no = não; book = livro; water = água.','“Hello, Ana!” quer dizer “Olá, Ana!”. Escreva cada palavra com sua tradução e tente lembrar sem olhar.','Faça cartões com 10 palavras e fale em voz alta.',['british','reading']],
 ['Números em inglês e pronomes pessoais',35,'One, two, three, four, five = 1,2,3,4,5. I = eu; you = você; he = ele; she = ela; we = nós; they = eles/elas.','I am a student = Eu sou estudante. She is here = Ela está aqui. Não precisa decorar todos os tempos verbais agora.','Treine reconhecer os números e pronomes em frases muito curtas.',['paulaToBe','british']]
 ],
 red:[
 ['Da frase ao pequeno parágrafo',30,'Uma boa redação começa por uma frase clara. Um parágrafo desenvolve uma ideia com começo, explicação e exemplo.','“Estudar todos os dias ajuda a aprender. A repetição permite corrigir erros. Por exemplo, rever a tabuada melhora o cálculo.”','Escreva três frases sobre por que deseja estudar. Releia e corrija palavras repetidas.',['gramatizei','khanpt']]
 ]
};
export const ZERO_TOPICS=Object.entries(rows).flatMap(([subject,items])=>items.map((r,i)=>({id:subject+'-z'+String(i+1).padStart(2,'0'),subject,order:i+1,title:r[0],level:'zero',minutes:r[1],summary:r[2],example:r[3],practice:r[4],resources:r[5],prereq:i?[subject+'-z'+String(i).padStart(2,'0')]:[]})));
export function zeroQuestions(add){
 const opt=(t,s,a,exp)=>add(t,s,a,[a+1,a+2,a+3,a+4],exp);
 for(let n=1;n<=10;n++){opt('mat-z01',`Quantas unidades existem em ${n} dezenas?`,n*10,`Uma dezena equivale a 10 unidades. ${n}×10=${n*10}.`);opt('mat-z02',`Junte ${n+4} objetos a mais ${n+2} objetos. Quantos ficam ao todo?`,2*n+6,`Conte os ${n+4} e avance ${n+2} números: ${2*n+6}.`);opt('mat-z03',`Havia ${n+12} livros. Retire ${n+3}. Quantos restam?`,9,`Faça ${n+12}−${n+3}=9. Confira: 9+${n+3}=${n+12}.`)}
 for(let a=0;a<=10;a++)for(let b=0;b<=10;b++){const v=a*b;opt('mat-z04',`Quanto é ${a} × ${b}?`,v,`Multiplicação: ${a} grupos de ${b}. ${a}×${b}=${v}.`)}
 for(let a=1;a<=10;a++)for(let b=1;b<=10;b++)opt('mat-z05',`Reparta ${a*b} unidades em ${a} grupos iguais. Quantas unidades em cada grupo?`,b,`${a*b}÷${a}=${b}, pois ${a}×${b}=${a*b}.`);
 for(let n=2;n<=12;n++){opt('mat-z06',`Qual é o terceiro múltiplo positivo de ${n}?`,3*n,`O terceiro múltiplo positivo é ${n}×3=${3*n}.`);opt('mat-z07',`Saia de −${n} na reta e avance ${n+3} casas. Onde chega?`,3,`−${n}+${n+3}=3.`);opt('mat-z08',`Quanto vale metade de ${2*n}?`,n,`Metade significa dividir em dois grupos iguais. ${2*n}÷2=${n}.`)}
 const qs=[
 ['fis-z01','Qual instrumento mede o tempo?','Relógio',['Régua','Balança','Termômetro','Lupa'],'Tempo é medido por relógios ou cronômetros.'],
 ['fis-z01','Qual grandeza indica a quantidade de matéria?','Massa',['Tempo','Temperatura','Comprimento','Velocidade'],'Massa é medida em quilogramas (kg).'],
 ['fis-z01','Um objeto saiu do lugar. Qual fenômeno ocorreu?','Movimento',['Congelamento','Fusão','Evaporação','Reflexão'],'Movimento é mudança de posição em relação a uma referência.'],
 ['por-z01','Qual frase começa corretamente?','O navio partiu.',['o navio partiu.','o Navio partiu','o navio partiu','O navio partiu,'],'Comece com letra maiúscula e encerre uma afirmação com ponto.'],
 ['por-z01','Qual sinal encerra uma pergunta?','?',['.',';',':',','],'O ponto de interrogação indica uma pergunta.'],
 ['por-z01','Quantas palavras há em “A turma estudou”?','3',['1','2','4','5'],'A, turma e estudou são três palavras.'],
 ['por-z02','Na frase “João abriu a porta”, quem abriu?','João',['Porta','Abriu','A','Não informado'],'João é a pessoa que executa a ação.'],
 ['por-z02','“Maria chegou cedo.” O que ela fez?','Chegou',['Dormiu','Correu','Estudou','Almoçou'],'O verbo chegou informa a ação.'],
 ['por-z02','“O menino perdeu o lápis.” O que foi perdido?','O lápis',['O menino','A bolsa','O livro','A porta'],'O complemento do verbo é o lápis.'],
 ['eng-z01','O que significa “Hello”?','Olá',['Adeus','Livro','Água','Escola'],'Hello é um cumprimento: olá.'],
 ['eng-z01','O que significa “book”?','Livro',['Navio','Água','Mesa','Aluno'],'Book significa livro.'],
 ['eng-z01','O que significa “water”?','Água',['Fogo','Terra','Navio','Papel'],'Water significa água.'],
 ['eng-z02','Qual palavra significa “eu”?','I',['You','He','She','They'],'I é o pronome pessoal eu.'],
 ['eng-z02','O que significa “three”?','Três',['Um','Dois','Quatro','Cinco'],'One, two, three: um, dois, três.'],
 ['eng-z02','Qual palavra significa “nós”?','We',['I','He','She','You'],'We corresponde a nós.']
 ];
 for(let n=1;n<=10;n++)opt('fis-z02',`Quantos segundos existem em ${n} minuto(s)?`,n*60,`1 minuto tem 60 segundos: ${n}×60=${n*60}.`);
 for(const q of qs)add(...q);
 // Questões variadas acrescentadas ao fim: IDs antigos permanecem estáveis.
 add('mat-z01','No número 352, qual é o valor do algarismo 5?','50',['5','500','2','300'],'O 5 está na casa das dezenas: 5 × 10 = 50.');
 add('mat-z01','Qual número possui 4 centenas, 2 dezenas e 7 unidades?','427',['472','247','724','407'],'400 + 20 + 7 = 427.');
 add('mat-z01','Qual algarismo ocupa a casa das unidades em 816?','6',['8','1','80','16'],'A primeira casa, a partir da direita, é a das unidades.');
 add('mat-z01','Qual é a decomposição correta de 609?','600 + 9',['60 + 9','600 + 90','6 + 9','900 + 6'],'São 6 centenas, zero dezenas e 9 unidades.');
 add('por-z01','Qual alternativa é uma frase com sentido completo?','O barco chegou.',['o','barco','chegou o','barco e'],'A frase informa algo completo; o barco chegou.');
 add('por-z01','Em “Bom dia!”, quantas palavras aparecem?','2',['1','3','4','5'],'Bom e dia são duas palavras; o sinal de exclamação não é palavra.');
 add('por-z01','Qual frase não contém verbo?','Que frio!',['Ana dormiu.','O navio saiu.','Nós estudamos.','Ele escreveu.'],'Que frio! é uma frase nominal: comunica uma ideia sem verbo.');
 add('por-z01','Qual sinal completa “Você estudou hoje” se for uma pergunta?','?',['.','!',',',':'],'O ponto de interrogação sinaliza a pergunta.');
 add('por-z01','Na frase “A menina leu.”, qual palavra indica ação?','leu',['A','menina','a menina','ponto'],'Leu é o verbo que indica a ação realizada.');
 add('por-z01','Qual alternativa está escrita como uma frase afirmativa completa?','O sol nasceu.',['o sol nasceu','O sol nasceu?','O sol','o Sol nasceu,'],'Começa com maiúscula, transmite sentido completo e termina com ponto final.');
}
