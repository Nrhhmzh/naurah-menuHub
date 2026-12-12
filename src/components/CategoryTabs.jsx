export default function CategoryTabs({ categories, activeCategory, onChange }) {
  return (
    <div className="category-tabs" role="tablist" aria-label="Recipe categories">
      {categories.map((category) => (
        <button
          className={`category-tab${activeCategory === category.id ? ' is-active' : ''}`}
          key={category.id}
          type="button"
          role="tab"
          aria-selected={activeCategory === category.id}
          onClick={() => onChange(category.id)}
        >
          <span aria-hidden="true">{category.icon}</span>
          {category.name}
        </button>
      ))}
    </div>
  )
}