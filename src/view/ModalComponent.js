// ModalComponent.js
import { AbstractComponent } from '../framework/view/abstract-component.js';

export class ModalComponent extends AbstractComponent {
  constructor(type, data = null, model = null) {
    super();
    this._type = type;
    this._data = data;
    this._model = model; // Добавляем модель
    this._onSubmit = null;
    this._onConfirm = null;
    this._isOpen = false;
  }

  getTemplate() {
    const templates = {
      add: this._getAddPetTemplate(),
      edit: this._getEditPetTemplate(),
      delete: this._getDeleteTemplate(),
      feeding: this._getFeedingTemplate(),
      walk: this._getWalkTemplate(),
      photo: this._getPhotoTemplate(),
      vaccination: this._getVaccinationTemplate(),
      hygiene: this._getHygieneTemplate(),
      procedure: this._getProcedureTemplate()
    };

    const template = templates[this._type] || `<div><p>Ошибка: шаблон не найден (${this._type})</p></div>`;

    return `
      <div class="modal-overlay" style="display: none;">
        <div class="modal-content">
          <button class="close-modal" aria-label="Закрыть">&times;</button>
          ${template}
        </div>
      </div>
    `;
  }

  /* ---------------------- Шаблоны ---------------------- */
  _getAddPetTemplate() {
    return `
      <h2>Добавить нового питомца</h2>
      <form class="modal-form" id="add-pet-form">
        <div class="form-group">
          <label for="petName">Имя питомца *</label>
          <input type="text" id="petName" name="name" required placeholder="Введите имя">
        </div>
        <div class="form-group">
          <label for="petType">Тип животного *</label>
          <select id="petType" name="type" required>
            <option value="">Выберите тип</option>
            <option value="dog">Собака</option>
            <option value="cat">Кошка</option>
            <option value="rabbit">Кролик</option>
          </select>
        </div>
        <div class="form-group">
          <label for="petBreed">Порода</label>
          <input type="text" id="petBreed" name="breed" placeholder="Например: Сиамская">
        </div>
        <div class="form-row">
          <div class="form-group">
            <label for="petAge">Возраст (лет)</label>
            <input type="number" id="petAge" name="age" min="0" max="50" step="0.1" placeholder="0">
          </div>
          <div class="form-group">
            <label for="petWeight">Вес (кг)</label>
            <input type="number" id="petWeight" name="weight" min="0" step="0.1" placeholder="0">
          </div>
        </div>
        <div class="form-group">
          <label for="petHeight">Рост/Длина (см)</label>
          <input type="number" id="petHeight" name="height" min="0" placeholder="0">
        </div>

        <div class="form-actions">
          <button type="button" class="modal-btn modal-cancel">Отмена</button>
          <button type="submit" class="modal-btn modal-submit">Добавить питомца</button>
        </div>
      </form>
    `;
  }

  _getEditPetTemplate() {
    if (!this._data) return '<div>Ошибка: данные питомца не предоставлены</div>';

    return `
      <h2>Редактировать питомца</h2>
      <form class="modal-form" id="edit-pet-form">
        <div class="form-group">
          <label for="editPetName">Имя питомца</label>
          <input type="text" id="editPetName" name="name" value="${this._data.name || ''}" required>
        </div>
        <div class="form-group">
          <label for="editPetType">Тип животного</label>
          <select id="editPetType" name="type" required>
            <option value="dog" ${this._data.type === 'dog' ? 'selected' : ''}>Собака</option>
            <option value="cat" ${this._data.type === 'cat' ? 'selected' : ''}>Кошка</option>
            <option value="rabbit" ${this._data.type === 'rabbit' ? 'selected' : ''}>Кролик</option>
          </select>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label for="editPetBreed">Порода</label>
            <input type="text" id="editPetBreed" name="breed" value="${this._data.breed || ''}">
          </div>
          <div class="form-group">
            <label for="editPetAge">Возраст (лет)</label>
            <input type="number" id="editPetAge" name="age" value="${this._data.age || ''}" min="0" max="50" step="0.1">
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label for="editPetWeight">Вес (кг)</label>
            <input type="number" id="editPetWeight" name="weight" value="${this._data.weight || ''}" step="0.1" required>
          </div>
          <div class="form-group">
            <label for="editPetHeight">${this._data.type === 'dog' ? 'Рост' : 'Длина'} (см)</label>
            <input type="number" id="editPetHeight" name="height" value="${this._data.height || ''}" required>
          </div>
        </div>

        <div class="form-actions">
          <button type="button" class="modal-btn modal-cancel">Отмена</button>
          <button type="submit" class="modal-btn modal-submit">Сохранить</button>
        </div>
      </form>
    `;
  }

  _getDeleteTemplate() {
    if (!this._data) return '<div>Ошибка: данные питомца не предоставлены</div>';

    return `
      <h2>Удалить питомца</h2>
      <div class="delete-confirmation">
        <p>Вы уверены, что хотите удалить <strong>${this._data.name || 'питомца'}</strong>?</p>
        <p class="delete-warning">Это действие нельзя отменить.</p>
        <div class="form-actions">
          <button type="button" class="modal-btn modal-cancel">Отмена</button>
          <button type="submit" class="modal-btn modal-submit confirm-delete-btn">Удалить</button>
        </div>
      </div>
    `;
  }

  _getVaccinationTemplate() {
    const data = this._data || {};
    const defaultDate = data.date ? this._convertToYYYYMMDD(data.date) : this._getTodayDate();
    const defaultTime = data.time || '';
    
    // Получаем питомцев динамически
    const pets = this._getPets();
    const hasPets = pets.length > 0;
    const selectedPetId = data.petId || (hasPets ? pets[0].id : null);
    
    return `
      <h2>${data.id ? 'Редактировать вакцинацию' : 'Добавить вакцинацию'}</h2>
      <form class="modal-form" id="vaccination-form">
        <div class="form-group">
          <label>Выберите питомца</label>
          ${!hasPets ? 
            '<p class="error-message">Нет доступных питомцев. Сначала добавьте питомца.</p>' : 
            `<select name="petId" required>
              <option value="">Выберите питомца</option>
              ${pets.map(pet => `
                <option value="${pet.id}" ${selectedPetId == pet.id ? 'selected' : ''}>
                  ${pet.name}
                </option>
              `).join('')}
            </select>`
          }
        </div>
        
        ${hasPets ? `
          <div class="form-group">
            <label for="vaccinationTitle">Название вакцинации</label>
            <input type="text" id="vaccinationTitle" name="title" value="${data.title || ''}" required placeholder="Например: Комплексная вакцинация">
          </div>
          <div class="form-group">
            <label for="vaccinationDescription">Описание</label>
            <textarea id="vaccinationDescription" name="description" placeholder="Дополнительная информация" rows="2">${data.description || ''}</textarea>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="vaccinationDate">Дата вакцинации</label>
              <input type="date" id="vaccinationDate" name="date" value="${defaultDate}" required>
            </div>
            <div class="form-group">
              <label for="vaccinationTime">Время</label>
              <input type="time" id="vaccinationTime" name="time" value="${defaultTime}">
            </div>
          </div>
          <div class="form-actions">
            <button type="button" class="modal-btn modal-cancel">Отмена</button>
            <button type="submit" class="modal-btn modal-submit">
              ${data.id ? 'Сохранить изменения' : 'Добавить вакцинацию'}
            </button>
          </div>
        ` : ''}
      </form>
    `;
  }

  _getHygieneTemplate() {
    const data = this._data || {};
    const defaultDate = data.date ? this._convertToYYYYMMDD(data.date) : this._getTodayDate();

    // Получаем питомцев динамически
    const pets = this._getPets();
    const hasPets = pets.length > 0;
    const selectedPetId = data.petId || (hasPets ? pets[0].id : null);

    return `
      <h2>${data.id ? 'Редактировать уход' : 'Добавить уход'}</h2>
      <form class="modal-form" id="hygiene-form">
        <div class="form-group">
          <label>Выберите питомца</label>
          ${!hasPets ? 
            '<p class="error-message">Нет доступных питомцев. Сначала добавьте питомца.</p>' : 
            `<select name="petId" required>
              <option value="">Выберите питомца</option>
              ${pets.map(pet => `
                <option value="${pet.id}" ${selectedPetId == pet.id ? 'selected' : ''}>
                  ${pet.name}
                </option>
              `).join('')}
            </select>`
          }
        </div>

        ${hasPets ? `
          <div class="form-group">
            <label for="hygieneTitle">Название процедуры</label>
            <input id="hygieneTitle" name="title" 
                   value="${data.title || ''}" placeholder="Например: купание" required>
          </div>

          <div class="form-group">
            <label for="hygieneDescription">Описание</label>
            <textarea id="hygieneDescription" name="description" 
                      placeholder="Дополнительные заметки..." rows="2">${data.description || ''}</textarea>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="hygieneDate">Дата</label>
              <input type="date" id="hygieneDate" name="date" 
                     value="${defaultDate}" required>
            </div>
          </div>

          <div class="form-actions">
            <button type="button" class="modal-btn modal-cancel">Отмена</button>
            <button type="submit" class="modal-btn modal-submit">
              ${data.id ? 'Сохранить' : 'Добавить'}
            </button>
          </div>
        ` : ''}
      </form>
    `;
  }

  _getProcedureTemplate() {
    const data = this._data || {};
    const defaultDate = data.date ? this._convertToYYYYMMDD(data.date) : this._getTodayDate();
    const defaultTime = data.time || '';
    
    // Получаем питомцев динамически
    const pets = this._getPets();
    const hasPets = pets.length > 0;
const selectedPetId = data.petId !== undefined ? data.petId : (hasPets ? pets[0].id : null);
    
    return `
      <h2>${data.id ? 'Редактировать процедуру' : 'Добавить процедуру'}</h2>
      <form class="modal-form" id="procedure-form">
        <div class="form-group">
          <label>Выберите питомца</label>
          ${!hasPets ? 
            '<p class="error-message">Нет доступных питомцев. Сначала добавьте питомца.</p>' : 
            `<select name="petId" required>
              <option value="">Выберите питомца</option>
              ${pets.map(pet => `
                <option value="${pet.id}" ${selectedPetId == pet.id ? 'selected' : ''}>
                  ${pet.name}
                </option>
              `).join('')}
            </select>`
          }
        </div>
        
        ${hasPets ? `
          <div class="form-group">
            <label for="procedureTitle">Название процедуры</label>
            <input id="procedureTitle" name="title" value="${data.title || ''}" placeholder="Например: Стрижка когтей" required>
          </div>
          <div class="form-group">
            <label for="procedureDescription">Описание</label>
            <textarea id="procedureDescription" name="description" placeholder="Доп. информация" rows="2">${data.description || ''}</textarea>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="procedureDate">Дата</label>
              <input type="date" id="procedureDate" name="date" value="${defaultDate}" required>
            </div>
            <div class="form-group">
              <label for="procedureTime">Время</label>
              <input type="time" id="procedureTime" name="time" value="${defaultTime}">
            </div>
          </div>
          <div class="form-actions">
            <button type="button" class="modal-btn modal-cancel">Отмена</button>
            <button type="submit" class="modal-btn modal-submit">
              ${data.id ? 'Сохранить изменения' : 'Добавить'}
            </button>
          </div>
        ` : ''}
      </form>
    `;
  }

  _getFeedingTemplate() {
    const data = this._data || {};
    const defaultDate = data.date ? this._convertToYYYYMMDD(data.date) : this._getTodayDate();
    const defaultTime = data.time ? this._extractTimeFromISO(data.time) : '';
    
    // Получаем питомцев динамически
    const pets = this._getPets();
    const hasPets = pets.length > 0;
    const selectedPetId = data.petId || (hasPets ? pets[0].id : null);
    
    return `
      <h2>${data.id ? 'Редактировать кормление' : 'Отметить кормление'}</h2>
      <form class="modal-form" id="feeding-form">
        <div class="form-group">
          <label>Выберите питомца</label>
          ${!hasPets ? 
            '<p class="error-message">Нет доступных питомцев. Сначала добавьте питомца.</p>' : 
            `<div class="pet-selection" data-name="petId">
              ${pets.map(pet => `
                <button type="button" class="pet-option ${selectedPetId == pet.id ? 'active' : ''}" 
                        data-value="${pet.id}">
                  ${pet.name}
                </button>
              `).join('')}
              <input type="hidden" name="petId" value="${selectedPetId}">
            </div>`
          }
        </div>
        
        ${hasPets ? `
          <div class="form-row">
            <div class="form-group">
              <label for="feedingDate">Дата</label>
              <input type="date" id="feedingDate" name="date" value="${defaultDate}" required>
            </div>
            <div class="form-group">
              <label for="feedingTime">Время</label>
              <input type="time" id="feedingTime" name="time" value="${defaultTime}">
            </div>
          </div>
          
          <div class="form-row">
            <div class="form-group">
              <label for="foodType">Тип корма</label>
              <select id="foodType" name="foodType" required>
                <option value="">Выберите тип корма</option>
                <option value="dry" ${data.foodType === 'dry' ? 'selected' : ''}>Сухой корм</option>
                <option value="wet" ${data.foodType === 'wet' ? 'selected' : ''}>Влажный корм</option>
                <option value="natural" ${data.foodType === 'natural' ? 'selected' : ''}>Натуральная пища</option>
              </select>
            </div>
            <div class="form-group">
              <label for="foodAmount">Количество (г)</label>
              <input type="number" id="foodAmount" name="amount" value="${data.amount || ''}" min="0" step="10" placeholder="Введите количество">
            </div>
          </div>
          
          <div class="form-group">
            <label for="feedingDescription">Описание</label>
            <textarea id="feedingDescription" name="description" placeholder="Дополнительные заметки..." rows="2">${data.description || ''}</textarea>
          </div>
          
          <div class="form-actions">
            <button type="button" class="modal-btn modal-cancel">Отмена</button>
            <button type="submit" class="modal-btn modal-submit">
              ${data.id ? 'Сохранить изменения' : 'Сохранить кормление'}
            </button>
          </div>
        ` : ''}
      </form>
    `;
  }

  _getWalkTemplate() {
    const data = this._data || {};
    const defaultDate = data.date ? this._convertToYYYYMMDD(data.date) : this._getTodayDate();
    const defaultTime = data.time ? this._extractTimeFromISO(data.time) : '';
    
    // Получаем питомцев динамически
    const pets = this._getPets();
    const hasPets = pets.length > 0;
    const selectedPetId = data.petId || (hasPets ? pets[0].id : null);
    
    return `
      <h2>${data.id ? 'Редактировать прогулку' : 'Отметить прогулку'}</h2>
      <form class="modal-form" id="walk-form">
        <div class="form-group">
          <label>Выберите питомца</label>
          ${!hasPets ? 
            '<p class="error-message">Нет доступных питомцев. Сначала добавьте питомца.</p>' : 
            `<div class="pet-selection" data-name="petId">
              ${pets.map(pet => `
                <button type="button" class="pet-option ${selectedPetId == pet.id ? 'active' : ''}" 
                        data-value="${pet.id}">
                  ${pet.name}
                </button>
              `).join('')}
              <input type="hidden" name="petId" value="${selectedPetId}">
            </div>`
          }
        </div>
        
        ${hasPets ? `
          <div class="form-row">
            <div class="form-group">
              <label for="walkDate">Дата</label>
              <input type="date" id="walkDate" name="date" value="${defaultDate}" required>
            </div>
            <div class="form-group">
              <label for="walkTime">Время</label>
              <input type="time" id="walkTime" name="time" value="${defaultTime}">
            </div>
          </div>
          
          <div class="form-row">
            <div class="form-group">
              <label for="walkDuration">Продолжительность (мин)</label>
              <input type="number" id="walkDuration" name="duration" value="${data.duration || ''}" min="0" step="5" placeholder="Например: 30">
            </div>
            <div class="form-group">
              <label for="walkDistance">Дистанция (км)</label>
              <input type="number" id="walkDistance" name="distance" value="${data.distance || ''}" min="0" step="0.1" placeholder="Например: 2.5">
            </div>
          </div>
          
          <div class="form-group">
            <label for="walkTitle">Название</label>
            <input type="text" id="walkTitle" name="title" value="${data.title || 'Прогулка'}" placeholder="Например: Утренняя прогулка">
          </div>
          
          <div class="form-group">
            <label for="walkDescription">Описание</label>
            <textarea id="walkDescription" name="description" placeholder="Заметки о прогулке..." rows="2">${data.description || ''}</textarea>
          </div>
          
          <div class="form-actions">
            <button type="button" class="modal-btn modal-cancel">Отмена</button>
            <button type="submit" class="modal-btn modal-submit">
              ${data.id ? 'Сохранить изменения' : 'Сохранить прогулку'}
            </button>
          </div>
        ` : ''}
      </form>
    `;
  }

  _getPhotoTemplate() {
    // Получаем питомцев динамически
    const pets = this._getPets();
    const hasPets = pets.length > 0;
    
    return `
      <h2>Добавить фото и замеры</h2>
      <form class="modal-form" id="photo-form" enctype="multipart/form-data">
        <div class="form-group">
          <label>Выберите питомца</label>
          ${!hasPets ? 
            '<p class="error-message">Нет доступных питомцев. Сначала добавьте питомца.</p>' : 
            `<select name="petId" required>
              <option value="">Выберите питомца</option>
              ${pets.map(pet => `
                <option value="${pet.id}">${pet.name}</option>
              `).join('')}
            </select>`
          }
        </div>
        
        ${hasPets ? `
          <div class="form-group">
            <label for="photoFile">Загрузить фото</label>
            <div class="file-upload-container">
              <input type="file" 
                     id="photoFile" 
                     name="photoFile" 
                     accept="image/*,.jpg,.jpeg,.png,.gif" 
                     class="file-input"
                     required>
              <label for="photoFile" class="file-upload-btn">
                <i class="fas fa-cloud-upload-alt"></i>
                <span>Выберите файл</span>
              </label>
              <div class="file-name" id="fileName">Файл не выбран</div>
            </div>
            <p class="file-hint">Поддерживаются JPG, PNG, GIF до 5MB</p>
          </div>
          
          <div class="form-row">
            <div class="form-group">
              <label for="currentWeight">Вес (кг)</label>
              <input type="number" id="currentWeight" name="weight" min="0" step="0.1" placeholder="0" required>
            </div>
            <div class="form-group">
              <label for="currentHeight">Рост/Длина (см)</label>
              <input type="number" id="currentHeight" name="height" min="0" placeholder="0" required>
            </div>
          </div>
          
          <div class="form-group">
            <label for="measurementDate">Дата замера</label>
            <input type="date" id="measurementDate" name="date" required value="${this._getTodayDate()}">
          </div>
          
          <div class="form-group">
            <label for="photoDescription">Описание (необязательно)</label>
            <textarea id="photoDescription" name="description" placeholder="Например: После стрижки, летний покров и т.д." rows="2"></textarea>
          </div>
          
          <div class="form-actions">
            <button type="button" class="modal-btn modal-cancel">Отмена</button>
            <button type="submit" class="modal-btn modal-submit">Сохранить фото и замеры</button>
          </div>
        ` : ''}
      </form>
    `;
  }

  /* ---------------------- Вспомогательные методы ---------------------- */
// ModalComponent.js - убедитесь, что это свойство, а не функция
_getPets() {
  // ПРАВИЛЬНО: this._model.isApiAvailable (без скобок!)
  if (this._model && this._model.isApiAvailable && typeof this._model.getPets === 'function') {
    const pets = this._model.getPets() || [];
    
    // Гарантируем числовые ID
    return pets.map(pet => ({
      ...pet,
      id: Number(pet.id) || 0
    }));
  }
  return [];
}

  _convertToYYYYMMDD(dateStr) {
    if (!dateStr) return this._getTodayDate();
    
    if (dateStr.includes('.')) {
      const parts = dateStr.split('.');
      return `${parts[2]}-${parts[1]}-${parts[0]}`;
    }
    
    if (dateStr.includes('T')) {
      return dateStr.split('T')[0];
    }
    
    if (dateStr.includes('-') && dateStr.length === 10) {
      return dateStr;
    }
    
    return this._getTodayDate();
  }

  _extractTimeFromISO(timeStr) {
    if (!timeStr) return '';
    
    if (timeStr.includes('T')) {
      const timePart = timeStr.split('T')[1];
      return timePart.substring(0, 5);
    }
    
    if (timeStr.length >= 5 && timeStr.includes(':')) {
      return timeStr.substring(0, 5);
    }
    
    return '';
  }

  _getTodayDate() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  /* ---------------------- Setters ---------------------- */
  setOnSubmit(callback) {
    this._onSubmit = callback;
  }

  setOnConfirm(callback) {
    this._onConfirm = callback;
  }

  /* ---------------------- open/close ---------------------- */
  open() {
    this._isOpen = true;
    const overlay = this.getElement();
    overlay.style.display = 'flex';
    const content = overlay.querySelector('.modal-content');
    if (content) {
      requestAnimationFrame(() => {
        content.style.transform = 'scale(1)';
        content.style.opacity = '1';
      });
    }
  }

  close() {
    this._isOpen = false;
    const overlay = this._element;
    
    if (!overlay) return;
    
    overlay.style.opacity = '0';
    
    setTimeout(() => {
      if (overlay && overlay.parentNode) {
        overlay.parentNode.removeChild(overlay);
      }
      this._element = null;
    }, 300);
  }

  _afterCreate() {
    const element = this._element;
    if (!element) return;

    // Добавляем стили для сообщений об ошибке
    const style = document.createElement('style');
    style.textContent = `
      .error-message {
        color: var(--error-red);
        background: rgba(255, 0, 0, 0.1);
        padding: 10px;
        border-radius: 8px;
        text-align: center;
        margin: 10px 0;
        border: 1px solid var(--error-red);
      }
      .modal-btn:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
    `;
    element.appendChild(style);

    // close btn
    const closeBtn = element.querySelector('.close-modal');
    if (closeBtn) closeBtn.addEventListener('click', () => this.close());

    // overlay click closes
    element.addEventListener('click', (e) => {
      if (e.target === element) this.close();
    });

    // form submit
    const form = element.querySelector('form');
    if (form) form.addEventListener('submit', (e) => this._handleFormSubmit(e));

    // delete confirm
    const confirmBtn = element.querySelector('.confirm-delete-btn');
    if (confirmBtn) {
      confirmBtn.addEventListener('click', () => this._handleConfirmDelete());
    }

    if (this._type === 'delete') {
      const confirmBtn = element.querySelector('.confirm-delete-btn');
      const cancelBtn = element.querySelector('.modal-cancel');
      
      if (confirmBtn) {
        confirmBtn.addEventListener('click', () => {
          if (this._onConfirm) {
            this._onConfirm();
          }
          this.close();
        });
      }
      
      if (cancelBtn) {
        cancelBtn.addEventListener('click', () => this.close());
      }
    }

    // cancel buttons
    const cancelBtns = element.querySelectorAll('.modal-cancel');
    cancelBtns.forEach(btn => btn.addEventListener('click', () => this.close()));

    // pet-option buttons
    const petOptions = element.querySelectorAll('.pet-option');
    petOptions.forEach(opt => {
      opt.addEventListener('click', (e) => this._handlePetOptionClick(e));
    });

    if (this._type === 'photo') {
  const fileInput = element.querySelector('#photoFile');
  const fileNameDisplay = element.querySelector('#fileName');

  if (fileInput && fileNameDisplay) {
    fileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        fileNameDisplay.textContent = file.name;
        fileNameDisplay.style.color = 'var(--text-primary)';
        formData.fileName = file.name; // сохраняем имя файла для submit
      } else {
        fileNameDisplay.textContent = 'Файл не выбран';
        fileNameDisplay.style.color = 'var(--text-secondary)';
      }
    });
  }
}

  }

  _handleConfirmDelete() {
    if (this._onConfirm) {
      this._onConfirm();
    }
    this.close();
  }

  _handleFormSubmit(e) {
    e.preventDefault();
    if (!this._onSubmit) {
      this.close();
      return;
    }
    const form = e.target;
    const data = this._getFormData(form);
    
    // Проверяем, есть ли питомцы
    const pets = this._getPets();
    if (pets.length === 0 && form.querySelector('select[name="petId"], .pet-selection')) {
      alert('Сначала добавьте питомца');
      return;
    }
    
    try {
      this._onSubmit(data);
    } catch (err) {
      console.error('Ошибка при отправке формы:', err);
    }
    this.close();
  }

  _handlePetOptionClick(e) {
    const container = e.target.closest('.pet-selection');
    if (!container) return;
    const options = container.querySelectorAll('.pet-option');
    options.forEach(opt => opt.classList.remove('active'));
    e.target.classList.add('active');
    
    const hiddenInput = container.querySelector('input[type="hidden"]');
    if (hiddenInput) {
      hiddenInput.value = e.target.dataset.value;
    }
  }

  _getFormData(form) {
    const fd = new FormData(form);
    const out = {};

    // pet-selection (buttons)
    const petSelection = form.querySelector('.pet-selection');
    if (petSelection) {
      const active = petSelection.querySelector('.pet-option.active');
      if (active) out[petSelection.dataset.name] = active.dataset.value;
    }

    for (let [k, v] of fd.entries()) {
      if (v === '') {
        out[k] = null;
        continue;
      }
      if (['amount','duration','distance','weight','height','age'].includes(k)) {
        out[k] = v ? parseFloat(v) : null;
      } else {
        out[k] = v;
      }
    }

    return out;
  }
  // В каждом компоненте:
update() {
  // Просто вызываем методы отрисовки заново
  this._render();
}
}