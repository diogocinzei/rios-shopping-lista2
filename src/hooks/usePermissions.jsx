import { useState, useEffect } from 'react'
import { ref, onValue } from 'firebase/database'
import { database } from '../firebase'
import { useAuth } from '../contexts/AuthContext'

export const usePermissions = () => {
  const { currentUser, isAdmin } = useAuth()
  const [userTags, setUserTags] = useState([])
  const [tagsData, setTagsData] = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!currentUser) {
      setLoading(false)
      return
    }

    // Carregar tags do usuário
    const userRef = ref(database, `users/${currentUser.uid}`)
    const unsubscribeUser = onValue(userRef, (snapshot) => {
      const userData = snapshot.val()
      if (userData && userData.tags) {
        setUserTags(userData.tags)
      } else {
        setUserTags([])
      }
    })

    // Carregar dados de todas as tags
    const tagsRef = ref(database, 'tags')
    const unsubscribeTags = onValue(tagsRef, (snapshot) => {
      const data = snapshot.val()
      setTagsData(data || {})
      setLoading(false)
    })

    return () => {
      unsubscribeUser()
      unsubscribeTags()
    }
  }, [currentUser])

  /**
   * Verifica se o usuário tem permissão para uma ação específica
   * @param {string} action - 'view', 'edit', 'add', 'remove'
   * @param {object} item - Item a verificar (deve ter .category e .firebaseKey)
   * @returns {boolean}
   */
  const hasPermission = (action, item) => {
    // Admin tem acesso total
    if (isAdmin) return true

    // Se não tem tags, não tem permissão
    if (userTags.length === 0) return false

    let hasPermissionFlag = false

    // Verificar permissões de cada tag do usuário
    for (const tagId of userTags) {
      const tag = tagsData[tagId]
      if (!tag || !tag.permissions) continue

      // 1. Verificar permissão específica do item
      if (tag.permissions.items && tag.permissions.items[item.firebaseKey]) {
        const itemPerm = tag.permissions.items[item.firebaseKey]
        if (itemPerm[action] === true) {
          hasPermissionFlag = true
          break
        }
      }

      // 2. Verificar permissão da categoria
      if (tag.permissions.categories) {
        // Verificar categoria específica
        if (tag.permissions.categories[item.category]) {
          const catPerm = tag.permissions.categories[item.category]
          if (catPerm[action] === true) {
            hasPermissionFlag = true
            break
          }
        }

        // Verificar wildcard (*)
        if (tag.permissions.categories['*']) {
          const wildcardPerm = tag.permissions.categories['*']
          if (wildcardPerm[action] === true) {
            hasPermissionFlag = true
            break
          }
        }
      }
    }

    return hasPermissionFlag
  }

  /**
   * Verifica se o usuário pode ver uma categoria
   * @param {string} category - Nome da categoria
   * @returns {boolean}
   */
  const canViewCategory = (category) => {
    if (isAdmin) return true
    if (userTags.length === 0) return false

    for (const tagId of userTags) {
      const tag = tagsData[tagId]
      if (!tag || !tag.permissions || !tag.permissions.categories) continue

      // Verificar categoria específica
      if (tag.permissions.categories[category]?.view === true) {
        return true
      }

      // Verificar wildcard
      if (tag.permissions.categories['*']?.view === true) {
        return true
      }
    }

    return false
  }

  /**
   * Verifica se o usuário pode adicionar itens em uma categoria
   * @param {string} category - Nome da categoria
   * @returns {boolean}
   */
  const canAddToCategory = (category) => {
    if (isAdmin) return true
    if (userTags.length === 0) return false

    for (const tagId of userTags) {
      const tag = tagsData[tagId]
      if (!tag || !tag.permissions || !tag.permissions.categories) continue

      if (tag.permissions.categories[category]?.add === true) {
        return true
      }

      if (tag.permissions.categories['*']?.add === true) {
        return true
      }
    }

    return false
  }

  /**
   * Filtra itens que o usuário pode ver
   * @param {array} items - Array de itens
   * @returns {array} - Itens filtrados
   */
  const filterVisibleItems = (items) => {
    if (isAdmin) return items

    return items.filter(item => hasPermission('view', item))
  }

  /**
   * Retorna todas as categorias visíveis para o usuário
   * @param {array} items - Array de todos os itens
   * @returns {array} - Array de categorias únicas visíveis
   */
  const getVisibleCategories = (items) => {
    if (isAdmin) {
      return [...new Set(items.map(item => item.category))]
    }

    const visibleItems = filterVisibleItems(items)
    return [...new Set(visibleItems.map(item => item.category))]
  }

  return {
    hasPermission,
    canViewCategory,
    canAddToCategory,
    filterVisibleItems,
    getVisibleCategories,
    userTags,
    tagsData,
    loading
  }
}

