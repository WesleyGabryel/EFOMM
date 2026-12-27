# ⚓ Rumo à EFOMM

Plataforma pessoal de preparação para a Escola de Formação de Oficiais da Marinha Mercante (EFOMM), com percurso progressivo **do zero à aprovação**.

## Objetivos
- Diagnóstico inicial em Matemática, Física, Português e Inglês, com avaliação de redação.
- Plano de estudo progressivo: fundamentos → intermediário → avançado → provas EFOMM.
- Questões, revisões, simulados, flashcards e acompanhamento de desempenho.
- Acesso responsivo no computador, celular e futuramente tablet.
- Integração com Firebase Authentication (Google) e Cloud Firestore para persistência de progresso, quando configurados e testados.

## Biblioteca de materiais
Os PDFs devem ser catalogados por **disciplina, assunto, origem (EFOMM/IME/ITA/outros), ano, dificuldade, tipo (teoria/prova/gabarito)** e situação de direitos de uso. Materiais de IME e ITA são complementares avançados, não o ponto de partida do aluno.

**Importante:** os 89 PDFs mencionados pelo proprietário ainda precisam ser conferidos e importados individualmente; este README não declara a importação concluída. Materiais de plataformas com acesso restrito só podem ser incorporados quando houver permissão para redistribuição.

## Roteiro de evolução
1. Inventariar e classificar os 89 PDFs; importar apenas arquivos efetivamente acessíveis e autorizados.
2. Validar login Google, regras de acesso do Firestore e restauração do diagnóstico já respondido, sem sobrescrever progresso.
3. Criar biblioteca navegável, com filtros e abertura de PDFs.
4. Implementar quadro de rascunho com Pointer Events, suporte a dedo, mouse e caneta, desfazer, apagar e salvar desenhos por usuário.
5. Melhorar tela de acesso, animações acessíveis, contraste e layout para tablets.
6. Testar em Brave e navegadores móveis; verificar GitHub Actions e GitHub Pages.

## Estrutura
- `public/`: aplicação web, estilos e recursos.
- `index.html`: página de entrada informativa na raiz do repositório.
- `README.md`: documentação e planejamento.

## Privacidade e progresso
O progresso deve ser associado ao **UID autenticado do Google**, não ao CPF. Não é necessário coletar CPF para guardar respostas. Antes de migrar dados locais, deve-se fazer cópia de segurança e confirmar a conta correta. As regras do Firestore devem restringir cada usuário aos próprios documentos.

## Licença e uso
Projeto de uso pessoal. **Nenhuma licença de software é concedida por este README.** A ausência de um arquivo LICENSE não impede o funcionamento do site e não torna o código privado se o repositório estiver público.

## Estado
Documentação inicial adicionada. Recursos planejados não devem ser confundidos com funcionalidades já verificadas em produção.
