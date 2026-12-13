import { BookOpen } from 'lucide-react'
import { yupResolver } from '@hookform/resolvers/yup'
import { Controller, useForm } from 'react-hook-form'
import { useEffect, useState } from 'react'
import Select from 'react-select'
import * as yup from 'yup'

const fallbackImage = 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=900&q=85'
const maxImageSize = 5 * 1024 * 1024
const supportedImageTypes = ['image/jpeg', 'image/png', 'image/webp']

const blankRecipe = {
  name: '',
  category: '',
  description: '',
  tips: '',
  prepTime: '10',
  cookTime: '15',
  servings: '2',
  difficulty: 'Easy',
  tag: '',
  image: '',
  imageFile: null,
  available: true,
  color: 'rose',
  ingredientsText: '',
  instructionsText: '',
}

const selectStyles = {
  control: (base, state) => ({
    ...base,
    height: 42,
    minHeight: 42,
    boxSizing: 'border-box',
    borderColor: state.isFocused ? '#c5b0cd' : 'var(--border)',
    borderRadius: 5,
    boxShadow: state.isFocused ? '0 0 0 3px rgba(197,176,205,.14)' : 'none',
    color: 'var(--ink)',
    backgroundColor: 'var(--surface)',
    fontSize: 13,
    '&:hover': { borderColor: '#c5b0cd' },
  }),
  valueContainer: (base) => ({ ...base, height: 40, minHeight: 0, padding: '0 11px' }),
  indicatorsContainer: (base) => ({ ...base, height: 40 }),
  input: (base) => ({ ...base, margin: 0, padding: 0 }),
  placeholder: (base) => ({ ...base, color: 'var(--text-soft)' }),
  indicatorSeparator: (base) => ({ ...base, backgroundColor: '#eee8ef' }),
  dropdownIndicator: (base) => ({ ...base, color: '#887891', padding: 8 }),
  menu: (base) => ({
    ...base,
    zIndex: 20,
    marginTop: 5,
    padding: 5,
    border: '1px solid var(--border)',
    borderRadius: 7,
    boxShadow: '0 12px 30px rgba(47,37,52,.14)',
    backgroundColor: 'var(--surface-raised, #fff)',
    overflow: 'hidden',
  }),
  menuPortal: (base) => ({ ...base, zIndex: 20 }),
  option: (base, state) => ({
    ...base,
    margin: '2px 0',
    borderRadius: 5,
    backgroundColor: state.isSelected
      ? 'var(--purple-soft, #e8e1f6)'
      : state.isFocused
        ? 'var(--surface-soft, #faf8fa)'
        : 'var(--surface, #fff)',
    color: 'var(--ink)',
    cursor: 'pointer',
    fontSize: 13,
    padding: '10px 11px',
  }),
}

function recipeToForm(recipe) {
  return {
    ...recipe,
    tips: recipe.tips || '',
    prepTime: String(recipe.prepTime),
    cookTime: String(recipe.cookTime),
    servings: String(recipe.servings),
    ingredientsText: recipe.ingredients
      .map((ingredient) => ingredient.amount ? `${ingredient.amount} | ${ingredient.name}` : ingredient.name)
      .join('\n'),
    instructionsText: recipe.instructions.join('\n'),
  }
}

function parseIngredients(text = '') {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const separatorIndex = line.indexOf('|')
      return separatorIndex === -1
        ? { amount: '', name: line }
        : { amount: line.slice(0, separatorIndex).trim(), name: line.slice(separatorIndex + 1).trim() }
    })
}

function parseInstructions(text = '') {
  return text.split(/\r?\n/).map((step) => step.trim()).filter(Boolean)
}

function createRecipeSchema(categories) {
  return yup.object({
    name: yup.string().trim().required('Enter a recipe name.').max(70, 'Use 70 characters or fewer.'),
    category: yup.string()
      .required('Choose a category.')
      .oneOf(categories.filter((item) => item.id !== 'all').map((item) => item.id), 'Choose an available category.'),
    description: yup.string().trim().required('Add a short description.').max(180, 'Use 180 characters or fewer.'),
    tips: yup.string().trim().max(500, 'Use 500 characters or fewer.'),
    prepTime: yup.number().typeError('Enter prep time in whole minutes.').integer('Use whole minutes.').min(0, 'Time cannot be negative.').required('Enter prep time.'),
    cookTime: yup.number().typeError('Enter cook time in whole minutes.').integer('Use whole minutes.').min(0, 'Time cannot be negative.').required('Enter cook time.'),
    servings: yup.number().typeError('Enter a number of servings.').integer('Use a whole number.').min(1, 'Servings must be at least one.').required('Enter the servings.'),
    difficulty: yup.string().oneOf(['Easy', 'Intermediate', 'Project recipe'], 'Choose a difficulty.').required('Choose a difficulty.'),
    tag: yup.string().trim().max(32, 'Use 32 characters or fewer.'),
    image: yup.string().default(''),
    imageFile: yup.mixed()
      .nullable()
      .test('image-type', 'Choose a JPG, PNG, or WEBP image.', (files) => (
        !files?.[0] || supportedImageTypes.includes(files[0].type)
      ))
      .test('image-size', 'Choose an image smaller than 5 MB.', (files) => (
        !files?.[0] || files[0].size <= maxImageSize
      )),
    available: yup.boolean().required(),
    color: yup.string().required(),
    ingredientsText: yup.string().test(
      'valid-ingredients',
      'Add at least one ingredient with a name.',
      (value) => {
        const ingredients = parseIngredients(value)
        return ingredients.length > 0 && ingredients.every((ingredient) => ingredient.name)
      },
    ),
    instructionsText: yup.string().test(
      'valid-instructions',
      'Add at least one cooking step.',
      (value) => parseInstructions(value).length > 0,
    ),
  })
}

function FieldError({ id, error }) {
  return error ? <span className="form-error" id={id} role="alert">{error.message}</span> : null
}

export default function RecipeForm({ recipe, categories, onSave, onCancel, submitLabel }) {
  const [imagePreview, setImagePreview] = useState('')
  const categoryOptions = categories
    .filter((item) => item.id !== 'all')
    .map((item) => ({ value: item.id, label: item.name }))
  const { register, control, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    defaultValues: recipe
      ? recipeToForm(recipe)
      : { ...blankRecipe, category: categoryOptions[0]?.value || '' },
    resolver: yupResolver(createRecipeSchema(categories)),
  })

  const imageFileField = register('imageFile')

  useEffect(() => () => {
    if (imagePreview) URL.revokeObjectURL(imagePreview)
  }, [imagePreview])

  const handleValidSubmit = (values) => {
    const { ingredientsText, instructionsText, imageFile, ...recipeValues } = values
    onSave({
      ...recipeValues,
      image: recipeValues.image || fallbackImage,
      imageFile: imageFile?.[0] || null,
      ingredients: parseIngredients(ingredientsText),
      instructions: parseInstructions(instructionsText),
    })
  }

  const handleImageChange = (event) => {
    const file = event.target.files?.[0]
    setImagePreview(file ? URL.createObjectURL(file) : '')
    imageFileField.onChange(event)
  }

  return (
    <form className="menu-form recipe-form" noValidate onSubmit={handleSubmit(handleValidSubmit)}>
      <label>Recipe name<input {...register('name')} maxLength="70" aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'recipe-name-error' : undefined} placeholder="e.g. Sunday morning banana bread" /><FieldError id="recipe-name-error" error={errors.name} /></label>
      <div className="form-two-col recipe-form-stats">
        <label>Category
          <Controller
            name="category"
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                inputId="recipe-category"
                classNamePrefix="recipe-select"
                options={categoryOptions}
                value={categoryOptions.find((option) => option.value === field.value) || null}
                onChange={(option) => field.onChange(option?.value || '')}
                onBlur={field.onBlur}
                placeholder="Choose a category"
                isSearchable
                menuPortalTarget={document.body}
                menuPosition="fixed"
                styles={selectStyles}
                aria-invalid={Boolean(errors.category)}
                aria-describedby={errors.category ? 'recipe-category-error' : undefined}
              />
            )}
          />
          <FieldError id="recipe-category-error" error={errors.category} />
        </label>
        <label>Difficulty
          <Controller
            name="difficulty"
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                inputId="recipe-difficulty"
                classNamePrefix="recipe-select"
                options={['Easy', 'Intermediate', 'Project recipe'].map((value) => ({ value, label: value }))}
                value={{ value: field.value, label: field.value }}
                onChange={(option) => field.onChange(option?.value || '')}
                onBlur={field.onBlur}
                isSearchable={false}
                menuPortalTarget={document.body}
                menuPosition="fixed"
                styles={selectStyles}
                aria-invalid={Boolean(errors.difficulty)}
                aria-describedby={errors.difficulty ? 'recipe-difficulty-error' : undefined}
              />
            )}
          />
          <FieldError id="recipe-difficulty-error" error={errors.difficulty} />
        </label>
        <label>Prep time (min)<input {...register('prepTime')} type="number" min="0" step="1" aria-invalid={Boolean(errors.prepTime)} aria-describedby={errors.prepTime ? 'recipe-prep-time-error' : undefined} /><FieldError id="recipe-prep-time-error" error={errors.prepTime} /></label>
        <label>Cook time (min)<input {...register('cookTime')} type="number" min="0" step="1" aria-invalid={Boolean(errors.cookTime)} aria-describedby={errors.cookTime ? 'recipe-cook-time-error' : undefined} /><FieldError id="recipe-cook-time-error" error={errors.cookTime} /></label>
        <label>Servings<input {...register('servings')} type="number" min="1" step="1" aria-invalid={Boolean(errors.servings)} aria-describedby={errors.servings ? 'recipe-servings-error' : undefined} /><FieldError id="recipe-servings-error" error={errors.servings} /></label>
        <label>Small label <span className="optional-label">OPTIONAL</span><input {...register('tag')} maxLength="32" aria-invalid={Boolean(errors.tag)} aria-describedby={errors.tag ? 'recipe-tag-error' : undefined} placeholder="Weeknight favorite..." /><FieldError id="recipe-tag-error" error={errors.tag} /></label>
      </div>
      <label>Short description<textarea {...register('description')} maxLength="180" rows="2" aria-invalid={Boolean(errors.description)} aria-describedby={errors.description ? 'recipe-description-error' : undefined} placeholder="What makes this one worth cooking?" /><FieldError id="recipe-description-error" error={errors.description} /></label>
      <label>Recipe tips <span className="optional-label">OPTIONAL</span><textarea {...register('tips')} maxLength="500" rows="3" aria-invalid={Boolean(errors.tips)} aria-describedby={errors.tips ? 'recipe-tips-error' : undefined} placeholder="Add a helpful tip, substitution, or make-ahead note..." /><FieldError id="recipe-tips-error" error={errors.tips} /></label>
      <label>Ingredients <span className="field-hint">One per line. Separate amount and ingredient with |</span><textarea {...register('ingredientsText')} rows="5" aria-invalid={Boolean(errors.ingredientsText)} aria-describedby={errors.ingredientsText ? 'recipe-ingredients-error' : undefined} placeholder={'1 cup | all-purpose flour\n2 | ripe bananas'} /><FieldError id="recipe-ingredients-error" error={errors.ingredientsText} /></label>
      <label>Cooking steps <span className="field-hint">One step per line, in order</span><textarea {...register('instructionsText')} rows="5" aria-invalid={Boolean(errors.instructionsText)} aria-describedby={errors.instructionsText ? 'recipe-instructions-error' : undefined} placeholder={'Preheat the oven to 180°C.\nMix the dry ingredients in a bowl.'} /><FieldError id="recipe-instructions-error" error={errors.instructionsText} /></label>
      <label>Recipe photo <span className="optional-label">OPTIONAL</span><input {...imageFileField} type="file" accept=".jpg,.jpeg,.png,.webp" onChange={handleImageChange} aria-invalid={Boolean(errors.imageFile)} aria-describedby={errors.imageFile ? 'recipe-image-error' : 'recipe-image-hint'} /><span className="field-hint" id="recipe-image-hint">Choose a JPG, PNG, or WEBP image, up to 5 MB.</span>{(imagePreview || recipe?.image) && <img className="recipe-image-preview" src={imagePreview || recipe.image} alt="Recipe photo preview" />}<FieldError id="recipe-image-error" error={errors.imageFile} /></label>
      <div className="modal-actions"><button className="button button-soft" type="button" onClick={onCancel}>Cancel</button><button className="button button-dark" type="submit" disabled={isSubmitting}>{submitLabel} <BookOpen size={15} /></button></div>
    </form>
  )
}
