# Folhas manuscritas no Firebase

O acervo manuscrito usa documents independentes em `users/{uid}/notebooks/{questionKey}`. A versão local é gravada em IndexedDB (com fallback no armazenamento do navegador), mesmo quando o Firebase não responde. A sincronização só é indicada como concluída após confirmação do Firestore.

Se as suas regras do Cloud Firestore concederem acesso apenas a `users/{uid}`, é necessário conceder acesso à subcoleção, somente ao seu proprietário. Dentro do bloco existente `match /databases/{database}/documents`, adicione:

```
match /users/{uid}/notebooks/{questionKey} {
  allow read, create, update: if request.auth != null && request.auth.uid == uid;
}
```

Não substitua as demais regras do projeto. Não habilite acesso público. A regra acima não permite que outro usuário leia ou edite suas folhas. Não há necessidade de publicar um novo aplicativo Google ou compartilhar a senha.

A correção manuscrita abre o ChatGPT e exporta um PNG para anexar manualmente; não há chamada direta a um modelo de visão no site. Cole a devolutiva na caixa de correção da questão para guardá-la.