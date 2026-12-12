import { useMemo, useState } from 'react'
import { categories as initialCategories, menuItems as initialMenuItems } from '../data/demoData'
import MenuDataContext from '../contexts/MenuDataContext'

export default function MenuDataProvider({ children }) {
  const [menus, setMenus] = useState(initialMenuItems)
  const [categories, setCategories] = useState(initialCategories)

  const value = useMemo(
    () => ({
      menus,
      categories,
      addMenu: (menu) => setMenus((items) => [{ ...menu, id: crypto.randomUUID() }, ...items]),
      updateMenu: (menuId, updates) =>
        setMenus((items) => items.map((item) => (item.id === menuId ? { ...item, ...updates } : item))),
      deleteMenu: (menuId) => setMenus((items) => items.filter((item) => item.id !== menuId)),
      addCategory: (name) =>
        setCategories((items) => [
          ...items,
          { id: `category-${crypto.randomUUID()}`, name, icon: '✿' },
        ]),
      deleteCategory: (categoryId) =>
        setCategories((items) => items.filter((item) => item.id !== categoryId)),
    }),
    [menus, categories],
  )

  return <MenuDataContext.Provider value={value}>{children}</MenuDataContext.Provider>
}
