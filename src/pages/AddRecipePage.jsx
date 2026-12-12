import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import FormField from '../components/FormField.jsx';
import Modal from '../components/Modal.jsx';
import Page from '../components/Page.jsx';
import SuccessMessage from '../components/SuccessMessage.jsx';
import useLocalStorage from '../hooks/useLocalStorage.js';
import { validateRecipe } from '../utils/validateRecipe.js';

const USER_RECIPES_KEY = 'recipe-finder-user-recipes';
const CATEGORIES = [
  'Beef', 'Breakfast', 'Chicken', 'Dessert', 'Goat', 'Lamb', 'Miscellaneous',
  'Pasta', 'Pork', 'Seafood', 'Side', 'Starter', 'Vegan', 'Vegetarian',
];

const EMPTY_FORM = {
  name: '',
  category: '',
  area: '',
  ingredients: '',
  instructions: '',
  imageUrl: '',
};

function makeRecipeId() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`;
}

export default function AddRecipePage() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [touched, setTouched] = useState({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [success, setSuccess] = useState(false);
  const [recipePendingDeletion, setRecipePendingDeletion] = useState(null);
  const [storedRecipes, setStoredRecipes] = useLocalStorage(USER_RECIPES_KEY, []);
  const savedRecipesHeadingRef = useRef(null);
  const focusHeadingAfterDeleteRef = useRef(false);
  const errors = useMemo(() => validateRecipe(form), [form]);
  const savedRecipes = Array.isArray(storedRecipes) ? storedRecipes : [];
  const formIsValid = Object.keys(errors).length === 0;

  const closeDeleteModal = useCallback(() => {
    setRecipePendingDeletion(null);
  }, []);

  useEffect(() => {
    if (!recipePendingDeletion && focusHeadingAfterDeleteRef.current) {
      savedRecipesHeadingRef.current?.focus();
      focusHeadingAfterDeleteRef.current = false;
    }
  }, [recipePendingDeletion]);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setSuccess(false);
  }

  function markTouched(event) {
    setTouched((current) => ({ ...current, [event.target.name]: true }));
  }

  function showError(field) {
    return Boolean(errors[field] && (touched[field] || submitAttempted));
  }

  function handleSubmit(event) {
    event.preventDefault();
    setSubmitAttempted(true);
    if (!formIsValid) return;

    const recipe = {
      id: makeRecipeId(),
      name: form.name.trim(),
      category: form.category,
      area: form.area.trim(),
      ingredients: form.ingredients.split('\n').map((ingredient) => ingredient.trim()).filter(Boolean),
      instructions: form.instructions.trim(),
      imageUrl: form.imageUrl.trim(),
    };

    setStoredRecipes((current) => [ ...(Array.isArray(current) ? current : []), recipe ]);
    setForm(EMPTY_FORM);
    setTouched({});
    setSubmitAttempted(false);
    setSuccess(true);
  }

  function deleteRecipe(recipeId) {
    setStoredRecipes((current) => (
      Array.isArray(current) ? current.filter((recipe) => recipe.id !== recipeId) : []
    ));
  }

  function confirmDeleteRecipe() {
    if (!recipePendingDeletion) return;
    deleteRecipe(recipePendingDeletion.id);
    focusHeadingAfterDeleteRef.current = true;
    setRecipePendingDeletion(null);
  }

  return (
    <Page title="Add a recipe" description="Save a recipe of your own in this browser.">
      <form className="recipe-form" onSubmit={handleSubmit} noValidate>
        <FormField id="recipe-name" label="Recipe name" error={errors.name} showError={showError('name')}>
          <input name="name" type="text" value={form.name} onChange={updateField} onBlur={markTouched} required minLength={3} />
        </FormField>

        <FormField id="recipe-category" label="Category" error={errors.category} showError={showError('category')}>
          <select name="category" value={form.category} onChange={updateField} onBlur={markTouched} required>
            <option value="">Choose a category</option>
            {CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}
          </select>
        </FormField>

        <FormField id="recipe-area" label="Cuisine or area (optional)">
          <input name="area" type="text" value={form.area} onChange={updateField} />
        </FormField>

        <FormField id="recipe-ingredients" label="Ingredients (one per line)" error={errors.ingredients} showError={showError('ingredients')}>
          <textarea name="ingredients" rows="5" value={form.ingredients} onChange={updateField} onBlur={markTouched} required />
        </FormField>

        <FormField id="recipe-instructions" label="Instructions" error={errors.instructions} showError={showError('instructions')}>
          <textarea name="instructions" rows="6" value={form.instructions} onChange={updateField} onBlur={markTouched} required minLength={20} />
        </FormField>

        <FormField id="recipe-image-url" label="Image URL (optional)" error={errors.imageUrl} showError={showError('imageUrl')}>
          <input name="imageUrl" type="url" value={form.imageUrl} onChange={updateField} onBlur={markTouched} />
        </FormField>

        <button className="submit-recipe" type="submit" disabled={!formIsValid}>Save recipe</button>
        {success && <SuccessMessage>Your recipe was saved.</SuccessMessage>}
      </form>

      <section className="saved-recipes" aria-labelledby="saved-recipes-title">
        <h2 id="saved-recipes-title" ref={savedRecipesHeadingRef} tabIndex={-1}>Your saved recipes</h2>
        {savedRecipes.length === 0 ? (
          <p className="saved-recipes-empty">No recipes added yet.</p>
        ) : (
          <ul className="saved-recipe-list">
            {savedRecipes.filter((recipe) => recipe && recipe.id && recipe.name).map((recipe) => (
              <li className="saved-recipe-item" key={recipe.id}>
                <div>
                  <h3>{recipe.name}</h3>
                  <p>{recipe.category}</p>
                </div>
                <button type="button" className="delete-recipe" aria-label={`Delete ${recipe.name}`} onClick={() => setRecipePendingDeletion(recipe)}>
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Modal isOpen={Boolean(recipePendingDeletion)} onClose={closeDeleteModal}>
        <Modal.Title>Delete this recipe?</Modal.Title>
        <Modal.Description>
          Do you want to delete “{recipePendingDeletion?.name}” from your saved recipes?
        </Modal.Description>
        <Modal.Actions>
          <button type="button" className="modal-action-button" onClick={closeDeleteModal}>Cancel</button>
          <button type="button" className="modal-action-button modal-action-button--danger" onClick={confirmDeleteRecipe}>
            Delete
          </button>
        </Modal.Actions>
      </Modal>
    </Page>
  );
}
