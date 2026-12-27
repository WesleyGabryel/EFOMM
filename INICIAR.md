# Wesley rumo à aprovação EFOMM

Painel de preparação individual, do zero à prova: planejamento adaptativo, diagnóstico por assunto, estudo, exercícios, revisão, redação, provas anteriores e desempenho. A aplicação roda no seu Linux Mint, sem assinatura e sem hospedagem externa.

## Primeiro acesso

1. No terminal, confirme que você tem o Node.js 22.13 ou superior (recomendado: 24 LTS):

   ```bash
   node -v
   ```

2. Clone este repositório privado e inicie o servidor:

   ```bash
   git clone https://github.com/WesleyGabryel/EFOMM.git
   cd EFOMM
   npm start
   ```

   Se o Git pedir autenticação, use suas credenciais autorizadas do GitHub. Se já usa a CLI do GitHub, pode clonar com `gh repo clone WesleyGabryel/EFOMM`. Nunca coloque uma senha ou token neste código.

3. Abra **http://127.0.0.1:4177** no navegador.
4. Cadastre **somente a sua conta** com e-mail, senha de pelo menos 12 caracteres e o código único exibido no terminal do servidor. O cadastro fica fechado depois disso. Não é necessário enviar o e-mail, a senha ou o código a ninguém.
5. Configure os turnos, marque sua experiência em cada assunto (ou comece tudo do zero), confira a prévia e ative o plano. Registre sessões e acertos reais; ajuste o plano quando quiser.

Não há dependências adicionais nem necessidade de um serviço pago. Mantenha o terminal aberto enquanto estiver estudando. Nos próximos acessos, entre na pasta do projeto e execute `npm start`. Para receber futuras alterações, use `git pull` na pasta do repositório antes de iniciar.

## Recursos

- Raio-X de 67 módulos de Matemática, Física, Português, Inglês e Redação, com níveis, pré-requisitos e autodiagnóstico.
- Rotina ajustável em nove turnos, carga semanal e plano de sete dias, com prévia, confirmação e reajuste baseado no progresso.
- Miniaulas autorais, exemplos resolvidos, prática guiada e links de aulas e materiais gratuitos.
- 764 questões autorais de múltipla escolha com resolução, filtros, simulados de 80 questões, histórico, caderno de erros e revisão espaçada.
- Provas e gabaritos oficiais da Marinha reunidos por edição, para resolver no original e registrar seus acertos manualmente.
- Redação com propostas de treino, checklist e histórico; correção humana ou por tutor externo não incluída.
- Progresso mensal, calendário, sequência, minutos realmente estudados e registros.
- Botões para copiar um prompt de tutoria contextualizado e abrir ChatGPT ou Claude. Basta colar e enviar. Não há chamada automática a modelos pagos.
- Planejamento adaptativo por regras locais, não por uma IA externa.

**Referência:** edital PS EFOMM 2027 e acervo oficial da Marinha (CIAGA/CIABA). Quando sair um novo edital, confira o conteúdo e informe a data na configuração. Não há contagem regressiva inventada. As questões autorais não são anunciadas como itens oficiais; as provas antigas ficam separadas, com seus links oficiais. Fênix, Estratégia Militares e outros recursos são referenciados apenas pelas páginas públicas gratuitas, sem copiar assinaturas ou cursos fechados. Nenhum curso ou aplicativo garante aprovação.

## Privacidade e backup

O servidor aceita conexões exclusivamente do próprio computador. A conta e o progresso ficam em um banco SQLite em `~/.local/share/wesley-efomm/`, fora do repositório. A senha é armazenada como hash com salt; o código de configuração é temporário. Há sessão com cookie HttpOnly, limitação de tentativas, controle de origem e revisão de salvamento para evitar sobrescrever mudanças de outra aba.

O site não está publicado na internet. Não há sincronização automática entre computadores ou celulares. Para usar no mesmo computador, não é necessário manter conexão com o GitHub; conexão de internet é necessária para acessar vídeos, documentos e tutores externos. A pasta dos dados não é criptografada em repouso: proteja sua conta de usuário do Linux e as suas cópias.

Na tela de configurações, exporte um backup do progresso quando quiser. Para uma cópia completa (conta inclusive), pare o servidor com Ctrl+C, e copie **a pasta inteira** com:

```bash
cp -a ~/.local/share/wesley-efomm ~/backup-wesley-efomm
```

Guarde o backup em um local privado. Não envie arquivos SQLite, credenciais ou backups ao GitHub.

## Novidades da versão 1.1

- Níveis progressivos de XP, conquistas, missões diárias e trilha de evolução. Não há nível máximo fixado.
- 67 flashcards de autoavaliação, com revisão independente da nota de simulados.
- Guias detalhados para 12 módulos iniciais e novas videoaulas públicas.
- O plano é reavaliado quando você abre a plataforma em um novo dia.
- A prévia online privada é separada do aplicativo local. Não use senha real nela: os dados de demonstração ficam apenas no navegador.

## Verificações

```bash
npm run check
npm test
```

Os testes usam dados isolados e fictícios. Verificam currículo, questões, plano, revisões, controle de acesso, salvamento e persistência após reiniciar. A integração com o navegador do seu próprio Linux deve ser conferida no primeiro acesso.
