import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Label } from '@/components/ui/label.jsx'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Checkbox } from '@/components/ui/checkbox.jsx'
import { Textarea } from '@/components/ui/textarea.jsx'
import { Tags, Plus, Pencil, Trash2, Save } from 'lucide-react'
import { ref, onValue, set, remove } from 'firebase/database'
import { database } from '../firebase'

export default function TagManager({ items }) {
  const [tags, setTags] = useState({})
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingTag, setEditingTag] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    color: '#FF5733',
    permissions: {
      categories: {},
      items: {}
    }
  })

  // Carregar tags do Firebase
  useEffect(() => {
    const tagsRef = ref(database, 'tags')
    const unsubscribe = onValue(tagsRef, (snapshot) => {
      const data = snapshot.val()
      setTags(data || {})
    })
    return () => unsubscribe()
  }, [])

  // Obter categorias únicas
  const categories = [...new Set(items.map(item => item.category))]

  const openDialog = (tag = null) => {
    if (tag) {
      setEditingTag(tag.id)
      setFormData({
        name: tag.name,
        description: tag.description || '',
        color: tag.color || '#FF5733',
        permissions: tag.permissions || { categories: {}, items: {} }
      })
    } else {
      setEditingTag(null)
      setFormData({
        name: '',
        description: '',
        color: '#FF5733',
        permissions: {
          categories: {},
          items: {}
        }
      })
    }
    setIsDialogOpen(true)
  }

  const saveTag = async () => {
    if (!formData.name.trim()) {
      alert('Por favor, digite o nome da tag')
      return
    }

    const tagId = editingTag || `tag_${Date.now()}`
    const tagData = {
      id: tagId,
      ...formData
    }

    const tagRef = ref(database, `tags/${tagId}`)
    await set(tagRef, tagData)

    setIsDialogOpen(false)
  }

  const deleteTag = async (tagId) => {
    if (confirm('Tem certeza que deseja remover esta tag?')) {
      const tagRef = ref(database, `tags/${tagId}`)
      await remove(tagRef)
    }
  }

  const toggleCategoryPermission = (category, permission) => {
    setFormData(prev => ({
      ...prev,
      permissions: {
        ...prev.permissions,
        categories: {
          ...prev.permissions.categories,
          [category]: {
            ...(prev.permissions.categories[category] || {}),
            [permission]: !(prev.permissions.categories[category]?.[permission])
          }
        }
      }
    }))
  }

  const toggleItemPermission = (itemKey, permission) => {
    setFormData(prev => ({
      ...prev,
      permissions: {
        ...prev.permissions,
        items: {
          ...prev.permissions.items,
          [itemKey]: {
            ...(prev.permissions.items[itemKey] || {}),
            [permission]: !(prev.permissions.items[itemKey]?.[permission])
          }
        }
      }
    }))
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Tags className="w-5 h-5 text-orange-500" />
          <h2 className="text-xl font-bold">Gerenciar Tags</h2>
        </div>
        <Button onClick={() => openDialog()} className="bg-orange-500 hover:bg-orange-600">
          <Plus className="w-4 h-4 mr-2" />
          Nova Tag
        </Button>
      </div>

      {/* Lista de Tags */}
      <div className="grid gap-3">
        {Object.values(tags).map(tag => (
          <div key={tag.id} className="bg-white rounded-lg p-4 shadow-sm border-2 border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 flex-1">
                <div
                  className="w-4 h-4 rounded-full"
                  style={{ backgroundColor: tag.color }}
                />
                <div>
                  <h3 className="font-semibold">{tag.name}</h3>
                  {tag.description && (
                    <p className="text-sm text-gray-600">{tag.description}</p>
                  )}
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={() => openDialog(tag)}
                  variant="outline"
                  size="sm"
                  className="text-blue-600"
                >
                  <Pencil className="w-4 h-4" />
                </Button>
                <Button
                  onClick={() => deleteTag(tag.id)}
                  variant="outline"
                  size="sm"
                  className="text-red-600"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        ))}

        {Object.keys(tags).length === 0 && (
          <div className="text-center py-8 text-gray-500">
            Nenhuma tag criada ainda. Clique em "Nova Tag" para começar.
          </div>
        )}
      </div>

      {/* Dialog de Criar/Editar Tag */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingTag ? 'Editar Tag' : 'Nova Tag'}</DialogTitle>
            <DialogDescription>
              Configure as permissões de acesso para esta tag
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* Informações Básicas */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Nome da Tag</Label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Ex: Vendas"
                />
              </div>
              <div>
                <Label>Cor</Label>
                <div className="flex gap-2">
                  <Input
                    type="color"
                    value={formData.color}
                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                    className="w-20"
                  />
                  <Input
                    value={formData.color}
                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                    placeholder="#FF5733"
                  />
                </div>
              </div>
            </div>

            <div>
              <Label>Descrição</Label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Descrição opcional da tag"
                rows={2}
              />
            </div>

            {/* Permissões por Categoria */}
            <div>
              <h3 className="font-semibold mb-2">Permissões por Categoria</h3>
              <div className="border rounded-lg p-4 space-y-3">
                {/* Wildcard */}
                <div className="bg-gray-50 p-3 rounded">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium">* (Todas as Categorias)</span>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {['view', 'edit', 'add', 'remove'].map(perm => (
                      <label key={perm} className="flex items-center gap-2 cursor-pointer">
                        <Checkbox
                          checked={formData.permissions.categories['*']?.[perm] || false}
                          onCheckedChange={() => toggleCategoryPermission('*', perm)}
                        />
                        <span className="text-sm capitalize">{perm}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Categorias Específicas */}
                {categories.map(category => (
                  <div key={category} className="border-t pt-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium">{category}</span>
                    </div>
                    <div className="grid grid-cols-4 gap-2">
                      {['view', 'edit', 'add', 'remove'].map(perm => (
                        <label key={perm} className="flex items-center gap-2 cursor-pointer">
                          <Checkbox
                            checked={formData.permissions.categories[category]?.[perm] || false}
                            onCheckedChange={() => toggleCategoryPermission(category, perm)}
                          />
                          <span className="text-sm capitalize">{perm}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={saveTag} className="bg-orange-500 hover:bg-orange-600">
              <Save className="w-4 h-4 mr-2" />
              Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

