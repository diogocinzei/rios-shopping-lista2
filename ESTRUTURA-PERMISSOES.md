# Estrutura de Dados - Sistema de Permissões

## 📊 Estrutura no Firebase Realtime Database

```json
{
  "users": {
    "uid1": {
      "email": "admin@example.com",
      "role": "Admin",
      "tags": ["tag1", "tag2"]
    },
    "uid2": {
      "email": "user@example.com",
      "role": "User",
      "tags": ["tag1"]
    }
  },
  
  "tags": {
    "tag1": {
      "id": "tag1",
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
        },
        "items": {
          "item_1": {
            "view": true,
            "edit": true,
            "add": false,
            "remove": false
          }
        }
      }
    },
    "tag2": {
      "id": "tag2",
      "name": "Gerentes",
      "description": "Gerentes de loja",
      "color": "#3498db",
      "permissions": {
        "categories": {
          "*": {
            "view": true,
            "edit": true,
            "add": true,
            "remove": true
          }
        }
      }
    }
  },
  
  "items": {
    "item_1": {
      "id": 1,
      "name": "Coca-Cola",
      "category": "Bebidas",
      "quantity": 10
    }
  }
}
```

## 🔑 Tipos de Permissões

### Por Categoria
- **view**: Ver itens da categoria
- **edit**: Editar itens da categoria
- **add**: Adicionar novos itens na categoria
- **remove**: Remover itens da categoria

### Por Item Específico
- **view**: Ver o item
- **edit**: Editar o item
- **add**: N/A (não se aplica a itens específicos)
- **remove**: Remover o item

### Wildcard (*)
- `"*"`: Aplica permissão a todas as categorias

## 🎯 Lógica de Permissões

### Prioridade (do maior para o menor):
1. **Admin**: Acesso total sempre
2. **Permissão de Item Específico**: Sobrescreve permissão de categoria
3. **Permissão de Categoria**: Aplica a todos os itens da categoria
4. **Wildcard (*)**: Aplica quando não há regra específica
5. **Padrão**: Sem acesso se não houver regra

### Exemplo de Resolução:
```javascript
// Usuário com tag "Vendas" tenta editar item "Coca-Cola" da categoria "Bebidas"

1. É Admin? → Não → Continua
2. Tem permissão específica para "item_1"? → Sim, edit: true → PERMITIDO
3. Se não tivesse, verifica categoria "Bebidas" → edit: true → PERMITIDO
4. Se não tivesse, verifica wildcard "*" → Não existe → NEGADO
```

## 🏗️ Componentes a Criar

### 1. TagManager (Gerenciamento de Tags)
- Criar/Editar/Remover tags
- Definir nome, descrição, cor
- Atribuir usuários às tags

### 2. PermissionEditor (Editor de Permissões)
- Interface para definir permissões por categoria
- Interface para definir permissões por item
- Checkboxes para view/edit/add/remove
- Preview de permissões

### 3. UserPermissions (Visualização de Usuários)
- Lista de todos os usuários
- Tags atribuídas a cada usuário
- Botão para editar tags do usuário

### 4. PermissionChecker (Hook/Função)
- Verifica se usuário tem permissão para ação
- Usa lógica de prioridade
- Retorna boolean

## 🔄 Fluxo de Uso

### Admin cria uma tag:
1. Admin acessa "Gerenciar Tags"
2. Clica em "Nova Tag"
3. Define nome, descrição, cor
4. Define permissões por categoria
5. Define permissões por item (opcional)
6. Salva

### Admin atribui tag a usuário:
1. Admin acessa "Gerenciar Usuários"
2. Seleciona usuário
3. Adiciona/Remove tags
4. Salva

### Usuário acessa o app:
1. Sistema carrega tags do usuário
2. Sistema carrega permissões de cada tag
3. Sistema filtra itens visíveis
4. Sistema habilita/desabilita botões baseado em permissões

