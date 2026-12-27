# Rumo à EFOMM ⚓

Plataforma privada de preparação independente para a Escola de Formação de Oficiais da Marinha Mercante (EFOMM), do nível zero à resolução de provas.

## Recursos existentes
- Diagnóstico inicial e raio-X de desempenho por assunto
- Trilhas de estudo, plano e revisões espaçadas
- Questões, simulados, provas anteriores e gabaritos
- Redação, flashcards, caderno de erros e evolução
- Biblioteca de materiais e conteúdos em vídeo
- Progresso persistente conforme o modo de hospedagem e autenticação

## Trilha de aprendizagem
1. **Zero:** operações fundamentais, frações, álgebra inicial, leitura e gramática básica, inglês inicial e fundamentos de Física.
2. **Básico:** pré-requisitos de cada disciplina e exercícios guiados.
3. **Intermediário:** questões progressivas e integração de conceitos.
4. **Avançado EFOMM:** simulados cronometrados, provas anteriores e redação.
5. **Desafio extra:** questões de ITA, IME e outras seleções militares, identificadas separadamente — não são exigências automáticas da EFOMM.

## Biblioteca de PDFs
Os materiais devem ser catalogados por disciplina, assunto, dificuldade, origem, ano, direitos de uso e localização. Arquivos privados ou licenciados não devem ser publicados no repositório ou redistribuídos sem autorização. A presença de um registro no catálogo não significa que o PDF foi incorporado fisicamente ao site.

## Resolução com caneta
Objetivo de compatibilidade com mouse, toque e stylus em celular/tablet, com área de rascunho por questão, desfazer, borracha, salvamento e revisão de resolução. A correção automática de escrita matemática manuscrita requer implementação e testes próprios; não está prometida como pronta.

## Desenvolvimento
```bash
npm install
npm run check
npm test
npm start
```
Requer Node.js >=22.13.0. Consulte as instruções do projeto para autenticação e modo de execução.

## Licença e atribuições
Código autoral: consulte [LICENSE](LICENSE). Materiais de terceiros, provas, imagens, marcas, vídeos e PDFs mantêm seus próprios direitos e condições de uso. Projeto independente, não oficial e sem vínculo institucional com a Marinha do Brasil.

## Roadmap
- [ ] Auditar e deduplicar os PDFs recebidos
- [ ] Associar cada PDF ao nível e aos tópicos do currículo
- [ ] Integrar materiais com autorização de uso e links privados quando necessário
- [ ] Testar o rascunho com stylus em Android e iPadOS
- [ ] Revisar acessibilidade, responsividade e visual
- [ ] Validar testes automatizados e publicação
