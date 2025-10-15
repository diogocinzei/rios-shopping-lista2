import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog.jsx'
import { Label } from '@/components/ui/label.jsx'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select.jsx'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs.jsx'
import { Search, RotateCcw, ShoppingCart, Plus, Minus, PlusCircle, Pencil, Trash2, RefreshCw, LogOut, Settings } from 'lucide-react'
import { useAuth } from './contexts/AuthContext'
import { usePermissions } from './hooks/usePermissions'
import { database } from './firebase'
import { ref, onValue, set, update, remove } from 'firebase/database'
import initialData from './data.json'
import TagManager from './components/TagManager'
import UserManager from './components/UserManager'
import './App.css'

function App() {
  const { currentUser, logout, isAdmin } = useAuth()
  const {
    hasPermission,
    canAddToCategory,
    filterVisibleItems,
    getVisibleCategories,
    loading: permissionsLoading
  } = usePermissions()

  const [items, setItems] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('Todos')
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [newItem, setNewItem] = useState({ name: '', category: '' })
  const [newCategoryName, setNewCategoryName] = useState('')
  const [isCreatingNewCategory, setIsCreatingNewCategory] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [showAdminPanel, setShowAdminPanel] = useState(false)

  // Carregar dados do Firebase
  useEffect(() => {
    const itemsRef = ref(database, 'items')
    
    // Listener em tempo real
    const unsubscribe = onValue(itemsRef, (snapshot) => {
      const data = snapshot.val()
      if (data) {
        // Converter objeto para array
        const itemsArray = Object.keys(data).map(key => ({
          ...data[key],
          firebaseKey: key
        }))
        setItems(itemsArray)
      } else {
        // Se não houver dados, inicializar com dados padrão
        initializeData()
      }
      setIsLoading(false)
    })

    return () => unsubscribe()
  }, [])

  // Inicializar dados no Firebase
  const initializeData = async () => {
    const itemsRef = ref(database, 'items')
    const itemsObject = {}
    initialData.forEach(item => {
      itemsObject[`item_${item.id}`] = item
    })
    await set(itemsRef, itemsObject)
  }

  // Filtrar itens com base em permissões
  const visibleItems = filterVisibleItems(items)
  
  // Obter categorias visíveis
  const visibleCategories = getVisibleCategories(items)
  const categories = ['Todos', ...visibleCategories]
  const categoriesWithoutAll = visibleCategories

  // Filtrar itens por busca e categoria
  const filteredItems = visibleItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory === 'Todos' || item.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  // Agrupar por categoria
  const groupedItems = filteredItems.reduce((acc, item) => {
    if (!acc[item.category]) {
      acc[item.category] = []
    }
    acc[item.category].push(item)
    return acc
  }, {})

  // Atualizar quantidade
  const updateQuantity = async (item, newQuantity) => {
    if (!hasPermission('edit', item)) {
      alert('Você não tem permissão para editar este item')
      return
    }
    const quantity = Math.max(0, parseInt(newQuantity) || 0)
    const itemRef = ref(database, `items/${item.firebaseKey}`)
    await update(itemRef, { quantity })
  }

  // Incrementar quantidade
  const incrementQuantity = (item) => {
    updateQuantity(item, item.quantity + 1)
  }

  // Decrementar quantidade
  const decrementQuantity = (item) => {
    updateQuantity(item, Math.max(0, item.quantity - 1))
  }

  // Adicionar novo item
  const addNewItem = async () => {
    if (!newItem.name.trim()) {
      alert('Por favor, digite o nome do item')
      return
    }
    
    const categoryToUse = isCreatingNewCategory ? newCategoryName.trim() : newItem.category
    
    if (!categoryToUse) {
      alert('Por favor, selecione ou crie uma categoria')
      return
    }

    if (!isAdmin && !canAddToCategory(categoryToUse)) {
      alert('Você não tem permissão para adicionar itens nesta categoria')
      return
    }

    const maxId = items.length > 0 ? Math.max(...items.map(i => i.id)) : 0
    const newItemData = {
      id: maxId + 1,
      name: newItem.name.trim(),
      category: categoryToUse,
      quantity: 0
    }

    const itemRef = ref(database, `items/item_${newItemData.id}`)
    await set(itemRef, newItemData)

    setNewItem({ name: '', category: '' })
    setNewCategoryName('')
    setIsCreatingNewCategory(false)
    setIsAddDialogOpen(false)
  }

  // Editar item
  const saveEditItem = async () => {
    if (!editingItem || !editingItem.name.trim()) {
      alert('Por favor, digite o nome do item')
      return
    }

    if (!hasPermission('edit', editingItem)) {
      alert('Você não tem permissão para editar este item')
      return
    }

    const itemRef = ref(database, `items/${editingItem.firebaseKey}`)
    await update(itemRef, {
      name: editingItem.name.trim(),
      category: editingItem.category
    })

    setEditingItem(null)
    setIsEditDialogOpen(false)
  }

  // Remover item
  const removeItem = async (item) => {
    if (!hasPermission('remove', item)) {
      alert('Você não tem permissão para remover este item')
      return
    }

    if (confirm('Tem certeza que deseja remover este item?')) {
      const itemRef = ref(database, `items/${item.firebaseKey}`)
      await remove(itemRef)
    }
  }

  // Resetar quantidades
  const resetQuantities = async () => {
    if (!isAdmin) {
      alert('Apenas administradores podem resetar quantidades')
      return
    }

    if (confirm('Tem certeza que deseja resetar todas as quantidades?')) {
      const updates = {}
      items.forEach(item => {
        updates[`items/${item.firebaseKey}/quantity`] = 0
      })
      await update(ref(database), updates)
    }
  }

  // Estatísticas
  const stats = {
    total: visibleItems.length,
    withQuantity: visibleItems.filter(i => i.quantity > 0).length,
    totalUnits: visibleItems.reduce((sum, i) => sum + i.quantity, 0)
  }

  if (isLoading || permissionsLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="w-12 h-12 animate-spin text-orange-500 mx-auto mb-4" />
          <p className="text-gray-600">Carregando...</p>
        </div>
      </div>
    )
  }

  // Painel Admin
  if (showAdminPanel && isAdmin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100">
        <header className="bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg">
          <div className="container mx-auto px-4 py-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Settings className="w-8 h-8" />
                <div>
                  <h1 className="text-2xl font-bold">Painel Administrativo</h1>
                  <p className="text-sm text-orange-100">Gerenciar Tags e Permissões</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={() => setShowAdminPanel(false)}
                  variant="outline"
                  className="bg-white/20 hover:bg-white/30 text-white border-white/30"
                >
                  Voltar para Lista
                </Button>
                <Button
                  onClick={logout}
                  variant="outline"
                  className="bg-white/20 hover:bg-white/30 text-white border-white/30"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Sair
                </Button>
              </div>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-6 max-w-6xl">
          <Tabs defaultValue="tags" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="tags">Tags e Permissões</TabsTrigger>
              <TabsTrigger value="users">Usuários</TabsTrigger>
            </TabsList>
            <TabsContent value="tags" className="mt-6">
              <TagManager items={items} />
            </TabsContent>
            <TabsContent value="users" className="mt-6">
              <UserManager />
            </TabsContent>
          </Tabs>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100">
      {/* Header */}
      <header className="bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <ShoppingCart className="w-8 h-8" />
              <div>
                <h1 className="text-2xl font-bold">Rios Brazil</h1>
                <p className="text-sm text-orange-100">Lista Sincronizada 🔄</p>
              </div>
            </div>
            <div className="flex gap-2">
              {isAdmin && (
                <>
                  <Button
                    onClick={resetQuantities}
                    variant="outline"
                    className="bg-white/20 hover:bg-white/30 text-white border-white/30"
                  >
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Resetar
                  </Button>
                  <Button
                    onClick={() => setShowAdminPanel(true)}
                    variant="outline"
                    className="bg-white/20 hover:bg-white/30 text-white border-white/30"
                  >
                    <Settings className="w-4 h-4 mr-2" />
                    Admin
                  </Button>
                </>
              )}
              <Button
                onClick={logout}
                variant="outline"
                className="bg-white/20 hover:bg-white/30 text-white border-white/30"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Sair
              </Button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mt-6">
            <div className="bg-white/20 rounded-lg p-4 backdrop-blur-sm">
              <p className="text-sm text-orange-100">Total Itens</p>
              <p className="text-3xl font-bold">{stats.total}</p>
            </div>
            <div className="bg-white/20 rounded-lg p-4 backdrop-blur-sm">
              <p className="text-sm text-orange-100">Com Quantidade</p>
              <p className="text-3xl font-bold">{stats.withQuantity}</p>
            </div>
            <div className="bg-white/20 rounded-lg p-4 backdrop-blur-sm">
              <p className="text-sm text-orange-100">Total Unidades</p>
              <p className="text-3xl font-bold">{stats.totalUnits}</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6 max-w-4xl">
        {/* Add Button */}
        {isAdmin && (
          <Button
            onClick={() => setIsAddDialogOpen(true)}
            className="w-full mb-4 bg-green-600 hover:bg-green-700 text-white"
            size="lg"
          >
            <PlusCircle className="w-5 h-5 mr-2" />
            Adicionar Item
          </Button>
        )}

        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            type="text"
            placeholder="Buscar item..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-white"
          />
        </div>

        {/* Category Filters */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {categories.map(cat => (
            <Button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              variant={selectedCategory === cat ? "default" : "outline"}
              className={selectedCategory === cat ? "bg-orange-500 hover:bg-orange-600" : ""}
            >
              {cat}
              {cat !== 'Todos' && (
                <Badge variant="secondary" className="ml-2">
                  {visibleItems.filter(i => i.category === cat).length}
                </Badge>
              )}
            </Button>
          ))}
        </div>

        {/* Items List */}
        {Object.keys(groupedItems).map(category => (
          <div key={category} className="mb-8">
            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
              {category}
              <Badge variant="secondary">{groupedItems[category].length}</Badge>
            </h2>

            <div className="space-y-3">
              {groupedItems[category].map(item => (
                <div
                  key={item.firebaseKey}
                  className={`bg-white rounded-lg p-4 shadow-sm border-2 transition-all ${
                    item.quantity > 0 ? 'border-orange-300 bg-orange-50' : 'border-gray-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{item.name}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      {/* Edit Button - Apenas com permissão */}
                      {hasPermission('edit', item) && (
                        <Button
                          onClick={() => {
                            setEditingItem({...item})
                            setIsEditDialogOpen(true)
                          }}
                          variant="outline"
                          size="sm"
                          className="text-blue-600 hover:bg-blue-50"
                        >
                          <Pencil className="w-4 h-4" />
                        </Button>
                      )}

                      {/* Remove Button - Apenas com permissão */}
                      {hasPermission('remove', item) && (
                        <Button
                          onClick={() => removeItem(item)}
                          variant="outline"
                          size="sm"
                          className="text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}

                      {/* Quantity Controls - Apenas com permissão de edição */}
                      {hasPermission('edit', item) && (
                        <>
                          <Button
                            onClick={() => decrementQuantity(item)}
                            variant="outline"
                            size="sm"
                            className="w-10 h-10"
                          >
                            <Minus className="w-4 h-4" />
                          </Button>

                          <Input
                            type="number"
                            value={item.quantity}
                            onChange={(e) => updateQuantity(item, e.target.value)}
                            className="w-20 text-center"
                            min="0"
                          />

                          <Button
                            onClick={() => incrementQuantity(item)}
                            variant="outline"
                            size="sm"
                            className="w-10 h-10"
                          >
                            <Plus className="w-4 h-4" />
                          </Button>
                        </>
                      )}

                      {/* Se não tem permissão de edição, mostrar apenas quantidade */}
                      {!hasPermission('edit', item) && (
                        <div className="px-4 py-2 bg-gray-100 rounded-lg">
                          <span className="font-semibold">{item.quantity}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* Footer */}
        <div className="text-center text-sm text-gray-500 mt-8 pb-4">
          <p>🔄 Lista sincronizada em tempo real • Todos veem as mesmas atualizações</p>
        </div>
      </main>

      {/* Dialog Adicionar Item */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Adicionar Novo Item</DialogTitle>
            <DialogDescription>
              Preencha os dados do novo item
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label>Nome do Item</Label>
              <Input
                value={newItem.name}
                onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                placeholder="Ex: Coca-Cola"
              />
            </div>

            <div>
              <Label>Categoria</Label>
              {!isCreatingNewCategory ? (
                <div className="space-y-2">
                  <Select
                    value={newItem.category}
                    onValueChange={(value) => {
                      if (value === '__new__') {
                        setIsCreatingNewCategory(true)
                      } else {
                        setNewItem({ ...newItem, category: value })
                      }
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione uma categoria" />
                    </SelectTrigger>
                    <SelectContent>
                      {categoriesWithoutAll.map(cat => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                      <SelectItem value="__new__">+ Nova Categoria</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              ) : (
                <div className="space-y-2">
                  <Input
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    placeholder="Nome da nova categoria"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setIsCreatingNewCategory(false)
                      setNewCategoryName('')
                    }}
                  >
                    Cancelar
                  </Button>
                </div>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={addNewItem} className="bg-green-600 hover:bg-green-700">
              Adicionar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog Editar Item */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Item</DialogTitle>
            <DialogDescription>
              Modifique os dados do item
            </DialogDescription>
          </DialogHeader>

          {editingItem && (
            <div className="space-y-4">
              <div>
                <Label>Nome do Item</Label>
                <Input
                  value={editingItem.name}
                  onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                />
              </div>

              <div>
                <Label>Categoria</Label>
                <Select
                  value={editingItem.category}
                  onValueChange={(value) => setEditingItem({ ...editingItem, category: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categoriesWithoutAll.map(cat => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={saveEditItem} className="bg-blue-600 hover:bg-blue-700">
              Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default App

