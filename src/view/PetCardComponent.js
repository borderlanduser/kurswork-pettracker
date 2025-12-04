import { AbstractComponent } from '../framework/view/abstract-component.js';

export class PetCardComponent extends AbstractComponent {
  constructor(pet) {
    super();
    this._pet = pet;
    this._callback = {
      editClick: null,
      deleteClick: null
    };
  }

  getTemplate() {
    return `
      <div class="profile-card">
        <div class="profile-header">
          <div class="profile-info">
            <h3>${this._pet.name}</h3>
            <p>${this._pet.breed}<br>${this._pet.age} ${this._getAgeText()}</p>
          </div>
          <div class="profile-actions">
            <button class="edit-pet-btn" type="button" data-id="${this._pet.id}">
              <i class="fas fa-edit"></i>
            </button>
            <button class="delete-pet-btn" type="button" data-id="${this._pet.id}">
              <i class="fas fa-times"></i>
            </button>
          </div>
        </div>
        <div class="profile-details">
          <div class="detail-grid">
            <div class="detail-item">
              <span class="detail-label">Вес</span>
              <span class="detail-value">${this._pet.weight} кг</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">${this._pet.type === 'dog' ? 'Рост' : 'Длина'}</span>
              <span class="detail-value">${this._pet.height} см</span>
            </div>
            <!-- Убрали тип и ID - остались только вес и рост/длина -->
          </div>
        </div>
      </div>
    `;
  }

  _getAgeText() {
    const age = this._pet.age;
    if (age === 1) return 'год';
    if (age >= 2 && age <= 4) return 'года';
    return 'лет';
  }

  setEditClickHandler(callback) {
    this._callback.editClick = callback;
    const editBtn = this.getElement().querySelector('.edit-pet-btn');
    if (editBtn) {
      editBtn.addEventListener('click', this._editClickHandler);
    }
  }

  setDeleteClickHandler(callback) {
    this._callback.deleteClick = callback;
    const deleteBtn = this.getElement().querySelector('.delete-pet-btn');
    if (deleteBtn) {
      deleteBtn.addEventListener('click', this._deleteClickHandler);
    }
  }

  _editClickHandler = (evt) => {
    evt.preventDefault();
    if (this._callback.editClick) {
      this._callback.editClick(this._pet);
    }
  }

  _deleteClickHandler = (evt) => {
    evt.preventDefault();
    if (this._callback.deleteClick) {
      this._callback.deleteClick(this._pet);
    }
  }
}