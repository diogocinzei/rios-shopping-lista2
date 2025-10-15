import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog.jsx'
import { Checkbox } from '@/components/ui/checkbox.jsx'
import { Users, UserCog, Save } from 'lucide-react'
import { ref, onValue, update } from 'firebase/database'
import { database } from '../firebase'

export default function UserManager() {
  const [users, setUsers] = useState({})
  const [tags, setTags] = useState({})
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const [selectedTags, setSelectedTags] = useState([])

  // Carregar usuários
  useEffect(() => {
    const usersRef = ref(database, 'users')
    const unsubscribe = onValue(usersRef, (snapshot) => {
      const data = snapshot.val()
      setUsers(data || {})
    })
    return () => unsubscribe()
  }, [])

  // Carregar tags
  useEffect(() => {
    const tagsRef = ref(database, 'tags')
    const unsubscribe = onValue(tagsRef, (snapshot) => {
      const data = snapshot.val()
      setTags(data || {})
    })
    return () => unsubscribe()
  }, [])

  const openDialog = (uid, userData) => {
    setEditingUser({ uid, ...userData })
    setSelectedTags(userData.tags || [])
    setIsDialogOpen(true)
  }

  const toggleTag = (tagId) => {
    setSelectedTags(prev => {
      if (prev.includes(tagId)) {
        return prev.filter(t => t !== tagId)
      } else {
        return [...prev, tagId]
      }
    })
  }

  const saveUserTags = async () => {
    if (!editingUser) return

    const userRef = ref(database, `users/${editingUser.uid}`)
    await update(userRef, {
      tags: selectedTags
    })

    setIsDialogOpen(false)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Users className="w-5 h-5 text-orange-500" />
        <h2 className="text-xl font-bold">Gerenciar Usuários</h2>
      </div>

      {/* Lista de Usuários */}
      <div className="grid gap-3">
        {Object.entries(users).map(([uid, userData]) => (
          <div key={uid} className="bg-white rounded-lg p-4 shadow-sm border-2 border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-semibold">{userData.email}</span>
                  <Badge variant={userData.role === 'Admin' ? 'default' : 'secondary'}>
                    {userData.role}
                  </Badge>
                </div>
                <div className="flex gap-2 flex-wrap">
                  {(userData.tags || []).map(tagId => {
                    const tag = tags[tagId]
                    if (!tag) return null
                    return (
                      <Badge
                        key={tagId}
                        style={{
                          backgroundColor: tag.color + '20',
                          color: tag.color,
                          borderColor: tag.color
                        }}
                        className="border"
                      >
                        {tag.name}
                      </Badge>
                    )
                  })}
                  {(!userData.tags || userData.tags.length === 0) && (
                    <span className="text-sm text-gray-500">Sem tags atribuídas</span>
                  )}
                </div>
              </div>
              <Button
                onClick={() => openDialog(uid, userData)}
                variant="outline"
                size="sm"
                className="text-blue-600"
              >
                <UserCog className="w-4 h-4 mr-2" />
                Gerenciar Tags
              </Button>
            </div>
          </div>
        ))}

        {Object.keys(users).length === 0 && (
          <div className="text-center py-8 text-gray-500">
            Nenhum usuário cadastrado ainda.
          </div>
        )}
      </div>

      {/* Dialog de Editar Tags do Usuário */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Gerenciar Tags do Usuário</DialogTitle>
            <DialogDescription>
              {editingUser?.email}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3">
            {Object.values(tags).map(tag => (
              <label
                key={tag.id}
                className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50"
              >
                <Checkbox
                  checked={selectedTags.includes(tag.id)}
                  onCheckedChange={() => toggleTag(tag.id)}
                />
                <div
                  className="w-4 h-4 rounded-full"
                  style={{ backgroundColor: tag.color }}
                />
                <div className="flex-1">
                  <div className="font-medium">{tag.name}</div>
                  {tag.description && (
                    <div className="text-sm text-gray-600">{tag.description}</div>
                  )}
                </div>
              </label>
            ))}

            {Object.keys(tags).length === 0 && (
              <div className="text-center py-4 text-gray-500">
                Nenhuma tag disponível. Crie tags primeiro.
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={saveUserTags} className="bg-orange-500 hover:bg-orange-600">
              <Save className="w-4 h-4 mr-2" />
              Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

