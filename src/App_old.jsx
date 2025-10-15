import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog.jsx'
import { Label } from '@/components/ui/label.jsx'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select.jsx'
import { Search, RotateCcw, ShoppingCart, Package, Plus, Minus, PlusCircle, Pencil, Trash2 } from 'lucide-react'
import initialData from './data.json'
import './App.css'

function App() {
  const [items, setItems] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('Todos')
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [newItem, setNewItem] = useState({ name: '', category: '' })
  const [newCategoryName, setNewCategoryName] = useState('')
  const [isCreatingNewCategory, setIsCreatingNewCategory] = useState(false)

  // Carregar dados do localStorage ou usar dados iniciais
  useEffect(() => {
    const savedItems = localStorage.getItem('riosShoppingList')
    if (savedItems) {
      setItems(JSON.parse(savedItems))
    } else {
      setItems(initialData)
    }
  }, [])

  // Salvar no localStorage sempre que items mudar
  useEffect(() => {
    if (items.length > 0) {
      localStorage.setItem('riosShoppingList', JSON.stringify(items))
    }
  }, [items])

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
  const updateQuantity = (id, newQuantity) => {
    const quantity = Math.max(0, parseInt(newQuantity) || 0)
    setItems(items.map(item => 
      item.id === id ? { ...item, quantity } : item
    ))
  }

  // Incrementar quantidade
  const incrementQuantity = (id) => {
    setItems(items.map(item => 
      item.id === id ? { ...item, quantity: item.quantity + 1 } : item
    ))
  }

  // Decrementar quantidade
  const decrementQuantity = (id) => {
    setItems(items.map(item => 
      item.id === id ? { ...item, quantity: Math.max(0, item.quantity - 1) } : item
    ))
  }

  // Adicionar novo item
  const addNewItem = () => {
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

    setItems([...items, newItemData])
    setNewItem({ name: '', category: '' })
    setNewCategoryName('')
    setIsCreatingNewCategory(false)
    setIsAddDialogOpen(false)
  }

  // Abrir dialog de edição
  const openEditDialog = (item) => {
    setEditingItem({ ...item })
    setIsEditDialogOpen(true)
  }

  // Salvar edição
  const saveEdit = () => {
    if (!editingItem.name.trim()) {
      alert('Por favor, digite o nome do item')
      return
    }

    setItems(items.map(item => 
      item.id === editingItem.id ? editingItem : item
    ))
    setIsEditDialogOpen(false)
    setEditingItem(null)
  }

  // Remover item
  const removeItem = (id) => {
    if (confirm('Tem certeza que deseja remover este item?')) {
      setItems(items.filter(item => item.id !== id))
    }
  }

  // Reset todos os itens
  const resetAll = () => {
    if (confirm('Resetar todas as quantidades para 0?')) {
      setItems(items.map(item => ({ ...item, quantity: 0 })))
    }
  }

  // Estatísticas
  const totalItems = items.length
  const itemsWithQuantity = items.filter(item => item.quantity > 0).length
  const totalQuantity = items.reduce((sum, item) => sum + (parseInt(item.quantity) || 0), 0)

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-orange-100 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-orange-500 to-amber-600 p-2.5 rounded-xl shadow-md">
                <ShoppingCart className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Rios Brazil</h1>
                <p className="text-sm text-gray-600">Lista de Compras</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogTrigger asChild>
                  <Button 
                    variant="default" 
                    size="sm"
                    className="gap-2 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
                  >
                    <PlusCircle className="w-4 h-4" />
                    Adicionar
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px]">
                  <DialogHeader>
                    <DialogTitle>Adicionar Novo Item</DialogTitle>
                    <DialogDescription>
                      Adicione um novo item à lista de compras
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                      <Label htmlFor="item-name">Nome do Item</Label>
                      <Input
                        id="item-name"
                        placeholder="Ex: Tomate, Arroz, etc."
                        value={newItem.name}
                        onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                      />
                    </div>
                    <div className="grid gap-2">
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
                            variant="outline" 
                            size="sm"
                            onClick={() => setIsCreatingNewCategory(true)}
                          >
                            Nova
                          </Button>
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <Input
                            placeholder="Nome da nova categoria"
                            value={newCategoryName}
                            onChange={(e) => setNewCategoryName(e.target.value)}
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
                    <Button onClick={addNewItem}>Adicionar Item</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
              
              <Button 
                variant="outline" 
                size="sm"
                onClick={resetAll}
                className="gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                Resetar
              </Button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3 mb-4">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-3 rounded-lg">
              <div className="text-xs text-blue-600 font-medium mb-1">Total Itens</div>
              <div className="text-2xl font-bold text-blue-900">{totalItems}</div>
            </div>
            <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-3 rounded-lg">
              <div className="text-xs text-orange-600 font-medium mb-1">Com Quantidade</div>
              <div className="text-2xl font-bold text-orange-900">{itemsWithQuantity}</div>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-green-100 p-3 rounded-lg">
              <div className="text-xs text-green-600 font-medium mb-1">Total Unidades</div>
              <div className="text-2xl font-bold text-green-900">{totalQuantity}</div>
            </div>
          </div>

          {/* Search */}
          <div className="relative mb-3">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              type="text"
              placeholder="Buscar item..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 h-11 bg-white border-gray-200 focus:border-orange-400 focus:ring-orange-400"
            />
          </div>

          {/* Category Filter */}
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {categories.map(category => (
              <Badge
                key={category}
                variant={selectedCategory === category ? "default" : "outline"}
                className={`cursor-pointer whitespace-nowrap transition-all ${
                  selectedCategory === category 
                    ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white border-0 shadow-md' 
                    : 'hover:bg-orange-50 hover:border-orange-300'
                }`}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </Badge>
            ))}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-6 pb-20">
        {Object.keys(groupedItems).length === 0 ? (
          <div className="text-center py-16">
            <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">Nenhum item encontrado</p>
          </div>
        ) : (
          Object.entries(groupedItems).map(([category, categoryItems]) => (
            <div key={category} className="mb-6">
              <div className="flex items-center gap-2 mb-3">
                <h2 className="text-lg font-semibold text-gray-800">{category}</h2>
                <Badge variant="secondary" className="text-xs">
                  {categoryItems.length}
                </Badge>
              </div>
              <div className="space-y-2">
                {categoryItems.map(item => (
                  <div
                    key={item.id}
                    className={`
                      flex items-center gap-3 p-3 rounded-xl border-2 transition-all duration-200
                      ${item.quantity > 0
                        ? 'bg-gradient-to-r from-orange-50 to-amber-50 border-orange-300 shadow-sm' 
                        : 'bg-white border-gray-200'
                      }
                    `}
                  >
                    <span className={`
                      flex-1 text-base transition-all
                      ${item.quantity > 0 ? 'text-gray-900 font-semibold' : 'text-gray-700'}
                    `}>
                      {item.name}
                    </span>
                    
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 hover:bg-blue-50"
                        onClick={() => openEditDialog(item)}
                      >
                        <Pencil className="w-4 h-4 text-blue-600" />
                      </Button>
                      
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 hover:bg-red-50"
                        onClick={() => removeItem(item.id)}
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </Button>
                      
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-9 w-9 rounded-lg border-2 hover:bg-red-50 hover:border-red-300"
                        onClick={() => decrementQuantity(item.id)}
                      >
                        <Minus className="w-4 h-4" />
                      </Button>
                      
                      <Input
                        type="number"
                        min="0"
                        value={item.quantity}
                        onChange={(e) => updateQuantity(item.id, e.target.value)}
                        className="w-16 h-9 text-center font-bold text-lg border-2 focus:border-orange-400"
                      />
                      
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-9 w-9 rounded-lg border-2 hover:bg-green-50 hover:border-green-300"
                        onClick={() => incrementQuantity(item.id)}
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </main>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Editar Item</DialogTitle>
            <DialogDescription>
              Modifique o nome ou categoria do item
            </DialogDescription>
          </DialogHeader>
          {editingItem && (
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="edit-name">Nome do Item</Label>
                <Input
                  id="edit-name"
                  value={editingItem.name}
                  onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-category">Categoria</Label>
                <Select value={editingItem.category} onValueChange={(value) => setEditingItem({ ...editingItem, category: value })}>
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
            <Button onClick={saveEdit}>Salvar Alterações</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Footer */}
      <footer className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-lg border-t border-gray-200 py-3">
        <div className="max-w-4xl mx-auto px-4 text-center text-sm text-gray-600">
          <p>🛒 Use os botões + e - ou digite a quantidade necessária</p>
        </div>
      </footer>
    </div>
  )
}

export default App

