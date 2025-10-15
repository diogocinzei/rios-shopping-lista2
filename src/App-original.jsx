import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog.jsx'
import { Label } from '@/components/ui/label.jsx'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select.jsx'
import { Search, RotateCcw, ShoppingCart, Plus, Minus, PlusCircle, Pencil, Trash2, RefreshCw, LogOut } from 'lucide-react'
import { useAuth } from './contexts/AuthContext'
import { database } from './firebase'
import { ref, onValue, set, update, remove } from 'firebase/database'
import initialData from './data.json'
import './App.css'

function App() {
  const { currentUser, logout, isAdmin } = useAuth()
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

  // Obter categorias únicas
  const categories = ['Todos', ...new Set(items.map(item => item.category))]
  const categoriesWithoutAll = [...new Set(items.map(item => item.category))]

  // Filtrar itens
  const filteredItems = items.filter(item => {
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
    if (confirm('Tem certeza que deseja remover este item?')) {
      const itemRef = ref(database, `items/${item.firebaseKey}`)
      await remove(itemRef)
    }
  }

  // Resetar quantidades
  const resetQuantities = async () => {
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
    total: items.length,
    withQuantity: items.filter(i => i.quantity > 0).length,
    totalUnits: items.reduce((sum, i) => sum + i.quantity, 0)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="w-12 h-12 animate-spin text-orange-500 mx-auto mb-4" />
          <p className="text-gray-600">Carregando...</p>
        </div>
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
              <Button
                onClick={resetQuantities}
                variant="outline"
                className="bg-white/20 hover:bg-white/30 text-white border-white/30"
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Resetar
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
        <Button
          onClick={() => setIsAddDialogOpen(true)}
          className="w-full mb-4 bg-green-600 hover:bg-green-700 text-white"
          size="lg"
        >
          <PlusCircle className="w-5 h-5 mr-2" />
          Adicionar Item
        </Button>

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
                  {items.filter(i => i.category === cat).length}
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
                      {/* Edit Button - Apenas Admin */}
                      {isAdmin && (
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

                      {/* Remove Button - Apenas Admin */}
                      {isAdmin && (
                        <Button
                          onClick={() => removeItem(item)}
                          variant="outline"
                          size="sm"
                          className="text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}

                      {/* Quantity Controls */}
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

      {/* Add Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Adicionar Novo Item</DialogTitle>
            <DialogDescription>
              Adicione um novo item à lista de compras
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label>Nome do Item</Label>
              <Input
                placeholder="Ex: Tomate"
                value={newItem.name}
                onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
              />
            </div>

            <div>
              <Label>Categoria</Label>
              {!isCreatingNewCategory ? (
                <div className="flex gap-2">
                  <Select value={newItem.category} onValueChange={(value) => setNewItem({ ...newItem, category: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione uma categoria" />
                    </SelectTrigger>
                    <SelectContent>
                      {categoriesWithoutAll.map(cat => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button
                    onClick={() => setIsCreatingNewCategory(true)}
                    variant="outline"
                  >
                    Nova
                  </Button>
                </div>
              ) : (
                <div className="space-y-2">
                  <Input
                    placeholder="Nome da nova categoria"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                  />
                  <Button
                    onClick={() => {
                      setIsCreatingNewCategory(false)
                      setNewCategoryName('')
                    }}
                    variant="outline"
                    size="sm"
                  >
                    Cancelar
                  </Button>
                </div>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button onClick={addNewItem} className="bg-green-600 hover:bg-green-700">
              Adicionar Item
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Item</DialogTitle>
          </DialogHeader>

          {editingItem && (
            <div className="space-y-4">
              <div>
                <Label>Nome do Item</Label>
                <Input
                  value={editingItem.name}
                  onChange={(e) => setEditingItem({...editingItem, name: e.target.value})}
                />
              </div>

              <div>
                <Label>Categoria</Label>
                <Select
                  value={editingItem.category}
                  onValueChange={(value) => setEditingItem({...editingItem, category: value})}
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

