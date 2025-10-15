# 🔐 Guia Completo - Sistema de Permissões Granulares

## 📋 Visão Geral

O sistema agora possui **controle granular de permissões** onde Admins podem:
- ✅ Criar **tags** (grupos) personalizadas
- ✅ Definir **permissões por categoria** (ver, editar, adicionar, remover)
- ✅ Definir **permissões por item específico**
- ✅ Atribuir **tags aos usuários**
- ✅ Controlar exatamente o que cada usuário pode fazer

---

## 🎯 Funcionalidades Implementadas

### Para Admins:
1. **Painel Administrativo** - Acesso via botão "Admin" no header
2. **Gerenciar Tags** - Criar, editar e remover tags
3. **Definir Permissões** - Controle granular por categoria
4. **Gerenciar Usuários** - Atribuir tags aos usuários
5. **Acesso Total** - Admins sempre têm acesso completo

### Para Usuários:
1. **Visualização Filtrada** - Veem apenas itens permitidos
2. **Ações Controladas** - Botões aparecem conforme permissões
3. **Feedback Claro** - Mensagens quando não tem permissão
4. **Interface Limpa** - Sem elementos desnecessários

---

## 🏗️ Estrutura de Dados

### Tags no Firebase:
```json
{
  "tags": {
    "tag_1234567890": {
      "id": "tag_1234567890",
      "name": "Vendas",
      "description": "Equipe de vendas",
      "color": "#FF5733",
      "permissions": {
        "categories": {
          "Bebidas": {
            "view": true,
            "edit": true,
            "add": true,
            "remove": false
          },
          "Limpeza": {
            "view": true,
            "edit": false,
            "add": false,
            "remove": false
          }
        }
      }
    }
  }
}
```

### Usuários com Tags:
```json
{
  "users": {
    "uid123": {
      "email": "vendedor@example.com",
      "role": "User",
      "tags": ["tag_1234567890", "tag_0987654321"]
    }
  }
}
```

---

## 🔑 Tipos de Permissões

### 1. **view** (Visualizar)
- Permite ver itens da categoria/item
- Sem esta permissão, o item não aparece na lista

### 2. **edit** (Editar)
- Permite alterar nome, categoria e quantidade
- Mostra botões +/- e campo de quantidade
- Mostra botão de editar (lápis)

### 3. **add** (Adicionar)
- Permite adicionar novos itens na categoria
- Controla acesso ao botão "Adicionar Item"

### 4. **remove** (Remover)
- Permite deletar itens
- Mostra botão de remover (lixeira)

---

## 🎨 Como Usar - Passo a Passo

### 1️⃣ Admin Cria uma Tag

1. Faça login como Admin
2. Clique no botão **"Admin"** no header
3. Na aba **"Tags e Permissões"**, clique em **"Nova Tag"**
4. Preencha:
   - **Nome**: Ex: "Vendas"
   - **Descrição**: Ex: "Equipe de vendas"
   - **Cor**: Escolha uma cor para identificação visual
5. Defina permissões:
   - **Wildcard (*)**: Aplica a todas as categorias
   - **Categorias específicas**: Controle individual
6. Clique em **"Salvar"**

### 2️⃣ Admin Atribui Tag a Usuário

1. No painel Admin, vá para aba **"Usuários"**
2. Encontre o usuário desejado
3. Clique em **"Gerenciar Tags"**
4. Marque as tags que deseja atribuir
5. Clique em **"Salvar"**

### 3️⃣ Usuário Acessa com Permissões

1. Usuário faz login normalmente
2. Sistema carrega automaticamente suas tags e permissões
3. Vê apenas itens/categorias permitidos
4. Botões aparecem conforme permissões

---

## 📊 Exemplos Práticos

### Exemplo 1: Equipe de Vendas

**Objetivo**: Vendedores podem ver e editar quantidades de bebidas, mas não remover

**Configuração da Tag "Vendas"**:
```
Categoria: Bebidas
- view: ✅ Sim
- edit: ✅ Sim
- add: ✅ Sim
- remove: ❌ Não
```

**Resultado**: 
- Vendedor vê todos os itens de Bebidas
- Pode alterar quantidades
- Pode adicionar novos itens de Bebidas
- NÃO pode remover itens

### Exemplo 2: Conferente

**Objetivo**: Apenas visualizar e atualizar quantidades, sem adicionar ou remover

**Configuração da Tag "Conferente"**:
```
Wildcard (*)
- view: ✅ Sim
- edit: ✅ Sim
- add: ❌ Não
- remove: ❌ Não
```

**Resultado**:
- Vê todos os itens de todas as categorias
- Pode editar quantidades
- NÃO pode adicionar novos itens
- NÃO pode remover itens

### Exemplo 3: Gerente de Setor

**Objetivo**: Controle total sobre sua seção, visualização limitada de outras

**Configuração da Tag "Gerente Bebidas"**:
```
Categoria: Bebidas
- view: ✅ Sim
- edit: ✅ Sim
- add: ✅ Sim
- remove: ✅ Sim

Categoria: Limpeza
- view: ✅ Sim
- edit: ❌ Não
- add: ❌ Não
- remove: ❌ Não
```

**Resultado**:
- Controle total sobre Bebidas
- Apenas visualiza Limpeza (sem editar)

---

## 🔄 Lógica de Prioridade

Quando um usuário tem múltiplas tags, o sistema verifica na seguinte ordem:

1. **É Admin?** → Acesso total sempre
2. **Tem permissão específica para o item?** → Usa essa
3. **Tem permissão para a categoria?** → Usa essa
4. **Tem permissão wildcard (*)?** → Usa essa
5. **Nenhuma permissão** → Acesso negado

### Exemplo de Resolução:
```
Usuário tem 2 tags:
- Tag A: Bebidas (view: Sim, edit: Não)
- Tag B: Wildcard (*) (view: Sim, edit: Sim)

Tenta editar item de Bebidas:
1. Não é Admin → Continua
2. Verifica Tag A (Bebidas): edit = Não
3. Verifica Tag B (*): edit = Sim → PERMITIDO ✅
```

**Resultado**: Se QUALQUER tag permitir, a ação é permitida.

---

## 🚀 Deploy e Configuração

### Passo 1: Atualizar Regras do Firebase

Use o arquivo `firebase-rules-final.json`:

```json
{
  "rules": {
    "items": {
      ".read": "auth != null",
      ".write": "auth != null"
    },
    "users": {
      ".read": "auth != null",
      "$uid": {
        ".write": "auth.uid === $uid || root.child('users').child(auth.uid).child('role').val() === 'Admin'"
      }
    },
    "tags": {
      ".read": "auth != null",
      ".write": "root.child('users').child(auth.uid).child('role').val() === 'Admin'"
    }
  }
}
```

### Passo 2: Fazer Deploy

```bash
# Commit e push
git add .
git commit -m "Adiciona sistema de permissões granulares"
git push

# Ou upload manual na Vercel
```

### Passo 3: Criar Primeira Tag

1. Faça login como Admin
2. Clique em "Admin" → "Nova Tag"
3. Configure permissões
4. Atribua a usuários

---

## 🎨 Componentes Criados

### 1. **usePermissions** (Hook)
- Arquivo: `src/hooks/usePermissions.jsx`
- Função: Verificar permissões do usuário
- Métodos:
  - `hasPermission(action, item)` - Verifica permissão específica
  - `canViewCategory(category)` - Verifica acesso à categoria
  - `canAddToCategory(category)` - Verifica permissão de adicionar
  - `filterVisibleItems(items)` - Filtra itens visíveis
  - `getVisibleCategories(items)` - Retorna categorias visíveis

### 2. **TagManager** (Componente)
- Arquivo: `src/components/TagManager.jsx`
- Função: Gerenciar tags e permissões
- Recursos:
  - Criar/Editar/Remover tags
  - Definir permissões por categoria
  - Seletor de cores
  - Interface intuitiva

### 3. **UserManager** (Componente)
- Arquivo: `src/components/UserManager.jsx`
- Função: Gerenciar usuários e suas tags
- Recursos:
  - Listar todos os usuários
  - Visualizar tags atribuídas
  - Atribuir/Remover tags
  - Indicadores visuais

### 4. **App** (Atualizado)
- Arquivo: `src/App.jsx`
- Mudanças:
  - Integração com sistema de permissões
  - Painel administrativo
  - Filtragem automática de itens
  - Controle de botões por permissão

---

## 🧪 Testando o Sistema

### Teste 1: Criar Tag e Atribuir

1. Login como Admin
2. Criar tag "Teste" com permissões limitadas
3. Atribuir tag a um usuário
4. Fazer logout
5. Login com o usuário
6. Verificar se vê apenas itens permitidos

### Teste 2: Múltiplas Tags

1. Criar 2 tags com permissões diferentes
2. Atribuir ambas a um usuário
3. Verificar se permissões são combinadas corretamente

### Teste 3: Wildcard

1. Criar tag com wildcard (*) e permissão de view
2. Verificar se usuário vê todas as categorias
3. Adicionar permissão específica de categoria
4. Verificar prioridade

---

## 📱 Interface do Usuário

### Para Admins:
- Botão **"Admin"** no header (laranja)
- Painel com 2 abas: Tags e Usuários
- Botão **"Resetar"** (zerar quantidades)
- Botão **"Sair"**

### Para Usuários:
- Lista filtrada de itens
- Botões aparecem conforme permissões:
  - ✏️ Editar (se tem permissão edit)
  - 🗑️ Remover (se tem permissão remove)
  - ➕➖ Quantidade (se tem permissão edit)
- Mensagens claras quando tenta ação sem permissão

---

## ⚠️ Notas Importantes

1. **Admins sempre têm acesso total** - Não são afetados por tags
2. **Usuários sem tags não veem nada** - Atribua pelo menos uma tag
3. **Permissões são em tempo real** - Mudanças aplicam imediatamente
4. **Wildcard (*) é poderoso** - Use com cuidado
5. **Cores ajudam na organização** - Use cores diferentes para cada setor

---

## 🔧 Troubleshooting

### Usuário não vê nenhum item
- ✅ Verificar se tem tags atribuídas
- ✅ Verificar se as tags têm permissão de view
- ✅ Verificar se as categorias existem nas permissões

### Botões não aparecem
- ✅ Verificar permissões específicas (edit, remove)
- ✅ Verificar se não é Admin (Admin vê tudo)
- ✅ Recarregar página

### Mudanças não aplicam
- ✅ Fazer logout e login novamente
- ✅ Verificar se salvou as alterações
- ✅ Verificar regras do Firebase

---

## 🎉 Benefícios do Sistema

1. **Segurança** - Controle total sobre quem acessa o quê
2. **Flexibilidade** - Permissões personalizadas por setor
3. **Escalabilidade** - Fácil adicionar novos usuários e tags
4. **Auditoria** - Saber exatamente quem pode fazer o quê
5. **Experiência** - Interface limpa sem opções desnecessárias

---

## 📞 Suporte

Para dúvidas ou problemas:
1. Consulte este guia
2. Verifique `ESTRUTURA-PERMISSOES.md` para detalhes técnicos
3. Revise os arquivos de componentes para customizações

