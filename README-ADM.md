# Painel ADM — CoyoteCCS

## O que foi adicionado

- Botão **ADM** no topo do site.
- Tela de acesso do administrador.
- E-mail autorizado: `davilettrari@gmail.com`.
- Cadastro separado por categoria: **Consul** e **CCs Full**.
- Adicionar, editar e excluir produtos.
- Alterações aparecem imediatamente nas duas páginas do site.
- Botão para restaurar a lista original.

## Como abrir

No terminal, dentro da pasta do projeto:

```bash
npm install
npm run dev
```

Depois abra o endereço `localhost` mostrado no terminal.

## Como usar o ADM

1. Clique no botão **ADM**.
2. Informe `davilettrari@gmail.com`.
3. Cadastre, edite ou exclua os produtos.
4. Escolha a categoria correta: **Consul** ou **CCs Full**.

## Importante sobre segurança e publicação

Nesta primeira versão, o painel usa uma autorização local no navegador e os produtos são salvos no `localStorage`. Isso permite testar e administrar o projeto no mesmo navegador, mas **não é uma proteção de servidor para um site público** e os produtos não são sincronizados entre computadores.

Para publicação pública com acesso realmente exclusivo ao Gmail e dados compartilhados entre dispositivos, a próxima etapa é configurar autenticação real (Google OAuth) e um banco de dados, como Supabase, com regras de acesso no servidor.
