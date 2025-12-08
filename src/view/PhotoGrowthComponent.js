import { AbstractComponent } from '../framework/view/abstract-component.js';

export class PhotoGrowthComponent extends AbstractComponent {
  constructor(model) {
    super();
    this._model = model; 
    this._pets = this._model.getPets() || [];
    
    // Пытаемся восстановить из sessionStorage
    const savedActivePet = sessionStorage.getItem('photoActivePetId');
    if (savedActivePet && this._pets.some(p => String(p.id) === savedActivePet)) {
      this._activePetId = savedActivePet;
    } else {
      this._activePetId = this._pets.length ? String(this._pets[0].id) : null;
    }
  }

  getTemplate() {
    return `
      <section id="photos" class="container section">
        <div class="section-header">
          <h2>Фото и рост</h2>
          <p>Отслеживайте рост и развитие ваших питомцев</p>
        </div>

        <div class="pet-selector-container">
          <div class="pet-selector" id="pet-selector"></div>

          <div class="add-photo-section">
            <button class="add-pet-btn" id="add-photo-btn">
              <i class="fas fa-camera"></i> Добавить фото и замеры
            </button>
          </div>

          <div id="photo-contents"></div>
        </div>
      </section>
    `;
  }

  _afterRender() {
    // ПОВТОРНО ОБНОВЛЯЕМ СПИСОК ПИТОМЦЕВ после загрузки модели
    this._pets = this._model.getPets() || [];
    
    // ВОССТАНАВЛИВАЕМ активного питомца из sessionStorage
    const savedActivePet = sessionStorage.getItem('photoActivePetId');
    if (savedActivePet && this._pets.some(p => String(p.id) === savedActivePet)) {
      this._activePetId = savedActivePet;
    } else if (this._pets.length) {
      this._activePetId = String(this._pets[0].id);
    } else {
      this._activePetId = null;
    }

    this._renderPetSelector();
    this._bindAddPhotoButton();
  }

  _renderPetSelector() {
  const selectorContainer = this.getElement().querySelector('#pet-selector');
  const contentsContainer = this.getElement().querySelector('#photo-contents');

  // Всегда берем свежие данные из модели
  const availablePets = this._model.getPets() || [];
  this._pets = availablePets;

  if (!availablePets.length) {
    selectorContainer.innerHTML = '<p>Нет питомцев</p>';
    contentsContainer.innerHTML = '';
    return;
  }

  // Убедимся, что активный питомец всегда существует
  if (!this._activePetId || !availablePets.some(p => String(p.id) === String(this._activePetId))) {
    this._activePetId = String(availablePets[0].id);
  }

  // РЕНДЕР СЕЛЕКТОРА С ОБНОВЛЕННЫМИ КЛИЧКАМИ
  selectorContainer.innerHTML = availablePets.map(pet => `
    <input type="radio" 
           name="pet-select" 
           id="pet-${pet.id}" 
           class="pet-select"
           ${String(pet.id) === this._activePetId ? 'checked' : ''}>
    <label for="pet-${pet.id}" class="pet-label">${pet.name}</label>
  `).join('');

  // РЕНДЕР КОНТЕНТА с обновленными кличками
  contentsContainer.innerHTML = availablePets.map(pet => `
    <div class="pet-content" id="content-${pet.id}" 
         style="display:${String(pet.id) === this._activePetId ? 'block' : 'none'}">

      <div class="current-pet">
        <div class="current-pet-info">
          <h3>${pet.name}</h3>  <!-- Здесь используем актуальное имя -->
          <p>${pet.breed || 'Порода не указана'} • ${pet.age || '?'} лет</p>
        </div>
      </div>

      <div class="photos-growth-container">
        <div class="photos-grid" id="photos-${pet.id}"></div>
      </div>

    </div>
  `).join('');

  // 🔥 НЕМЕДЛЕННАЯ загрузка фото для активного питомца
  this._renderPetPhotos(this._activePetId);

  // Подключаем обработчики выбора питомца
  const rootElement = this.getElement();
  rootElement.querySelectorAll('.pet-select').forEach(radio => {
    radio.addEventListener('change', () => {
      const newActiveId = String(radio.id.replace('pet-', ''));
      
      // СОХРАНЯЕМ В sessionStorage
      sessionStorage.setItem('photoActivePetId', newActiveId);
      
      // Скрываем все контенты
      contentsContainer.querySelectorAll('.pet-content').forEach(c => {
        c.style.display = 'none';
      });
      
      // Показываем выбранный
      const activeBlock = contentsContainer.querySelector(`#content-${newActiveId}`);
      if (activeBlock) {
        activeBlock.style.display = 'block';
        this._activePetId = newActiveId;
        
        // Загружаем фото для выбранного питомца
        this._renderPetPhotos(newActiveId);
      }
    });
  });
}

 _renderPetPhotos(petId) {
  petId = String(petId);

  const root = this.getElement();
  const container = root.querySelector(`#photos-${petId}`);
  if (!container) return;

  const pet = this._model.getPetById(petId);
  if (!pet || !pet.photos || !pet.photos.length) {
    container.innerHTML = '<div class="no-photos">Нет добавленных фото</div>';
    return;
  }

  container.innerHTML = '';
  
  // 🔥 ДОБАВЛЯЕМ СОРТИРОВКУ ОТ НОВЕЙШЕЙ К СТАРОЙ
  const sortedPhotos = [...pet.photos].sort((a, b) => {
    // Преобразуем даты в формат DD.MM.YYYY для сравнения
    const parseDate = (dateStr) => {
      if (!dateStr) return new Date(0);
      
      // Если дата уже в формате ISO (2025-12-08)
      if (dateStr.includes('-')) {
        return new Date(dateStr);
      }
      
      // Если дата в формате DD.MM.YYYY
      if (dateStr.includes('.')) {
        const [day, month, year] = dateStr.split('.').map(Number);
        return new Date(year, month - 1, day);
      }
      
      return new Date(dateStr);
    };
    
    const dateA = parseDate(a.date);
    const dateB = parseDate(b.date);
    
    // Сортируем от новейшей к старой (по убыванию)
    return dateB - dateA;
  });

  sortedPhotos.forEach(photo => {
    const card = document.createElement('div');
    card.className = 'photo-card';

    card.innerHTML = `
      <div class="photo-image">
        ${photo.src
          ? `<img src="${photo.src}" alt="${pet.name}" loading="lazy">`
          : '<div class="photo-placeholder"><i class="fas fa-paw"></i></div>'}
      </div>

      <div class="photo-info">
        <div class="photo-date">${photo.date || 'Дата не указана'}</div>
        <div class="photo-stats">
          <div>Вес: ${photo.weight || 0} кг</div>
          <div>Рост: ${photo.height || 0} см</div>
        </div>
        ${photo.description ? `<div class="photo-description">${photo.description}</div>` : ''}
      </div>
    `;

    container.appendChild(card);
  });
}

  _bindAddPhotoButton() {
    const root = this.getElement();
    const btn = root.querySelector('#add-photo-btn');
    if (!btn) return;

    btn.addEventListener('click', () => this._handleAddPhoto());
  }

  async _handleAddPhoto() {
    if (!this._activePetId) return;

    const pet = this._model.getPetById(this._activePetId);
    if (!pet) return;
  }

  handlePhotoAdded(photoData) {
    // Если фото добавлено для активного питомца - обновляем его галерею
    if (photoData && photoData.petId && 
        String(photoData.petId) === this._activePetId) {
      this._renderPetPhotos(this._activePetId);
      this._showPhotoAddedNotification();
    }
    // Иначе просто обновляем список питомцев, но сохраняем активного
    else {
      this._afterRender(); // Используем _afterRender вместо updatePets
    }
  }

  // 🔴 ЗАМЕНИТЕ ЭТОТ МЕТОД В ПРЕЗЕНТЕРЕ!
  // Вместо вызова _afterRender() вызывайте этот метод
  refreshWithoutResetting() {
    const savedActivePet = sessionStorage.getItem('photoActivePetId');
    const availablePets = this._model.getPets() || [];
    
    // Восстанавливаем активного питомца
    if (savedActivePet && availablePets.some(p => String(p.id) === savedActivePet)) {
      this._activePetId = savedActivePet;
    } else if (availablePets.length) {
      this._activePetId = String(availablePets[0].id);
    }
    
    // Обновляем только фото активного питомца
    if (this._activePetId) {
      this._renderPetPhotos(this._activePetId);
    }
  }

  updatePets() {
    // Полная перерисовка - используется только при загрузке данных
    const root = this.getElement();
    root.innerHTML = this.getTemplate();
    this._afterRender();
  }

  _showPhotoAddedNotification() {
    const notification = document.createElement('div');
    notification.className = 'photo-added-notification';
    notification.innerHTML = `
      <i class="fas fa-check-circle"></i>
      <span>Фото успешно добавлено!</span>
    `;
    
    const container = this.getElement();
    container.appendChild(notification);
    
    setTimeout(() => {
      if (notification.parentNode) {
        notification.remove();
      }
    }, 2000);
  }
  // Добавьте этот метод для обновления имен питомцев при редактировании
updatePetName(petId, newName) {
  const selectorContainer = this.getElement().querySelector('#pet-selector');
  const contentsContainer = this.getElement().querySelector('#photo-contents');
  
  if (!selectorContainer || !contentsContainer) return;
  
  // Обновляем имя в селекторе
  const petLabel = selectorContainer.querySelector(`label[for="pet-${petId}"]`);
  if (petLabel) {
    petLabel.textContent = newName;
  }
  
  // Обновляем имя в контенте
  const petContent = contentsContainer.querySelector(`#content-${petId} h3`);
  if (petContent) {
    petContent.textContent = newName;
  }
}

// Добавьте этот метод для полного обновления при изменении питомца
updatePetData(updatedPet) {
  // Обновляем в массиве питомцев
  const index = this._pets.findIndex(p => String(p.id) === String(updatedPet.id));
  if (index !== -1) {
    this._pets[index] = updatedPet;
  }
  
  // Обновляем интерфейс
  const petId = String(updatedPet.id);
  
  // Обновляем селектор
  const petLabel = this.getElement().querySelector(`label[for="pet-${petId}"]`);
  if (petLabel) {
    petLabel.textContent = updatedPet.name;
  }
  
  // Обновляем контент
  const petContent = this.getElement().querySelector(`#content-${petId} h3`);
  if (petContent) {
    petContent.textContent = updatedPet.name;
  }
  
  // Обновляем информацию о породе/возрасте если они изменились
  const breedInfo = this.getElement().querySelector(`#content-${petId} p`);
  if (breedInfo) {
    breedInfo.textContent = `${updatedPet.breed || 'Порода не указана'} • ${updatedPet.age || '?'} лет`;
  }
}

// Добавьте этот метод для принудительного обновления всех имен
refreshAllPetNames() {
  const availablePets = this._model.getPets() || [];
  this._pets = availablePets;
  
  // Обновляем все имена в селекторе
  const selectorContainer = this.getElement().querySelector('#pet-selector');
  if (selectorContainer) {
    availablePets.forEach(pet => {
      const petLabel = selectorContainer.querySelector(`label[for="pet-${pet.id}"]`);
      if (petLabel) {
        petLabel.textContent = pet.name;
      }
    });
  }
  
  // Обновляем все имена в контенте
  const contentsContainer = this.getElement().querySelector('#photo-contents');
  if (contentsContainer) {
    availablePets.forEach(pet => {
      // Обновляем имя
      const nameElement = contentsContainer.querySelector(`#content-${pet.id} h3`);
      if (nameElement) {
        nameElement.textContent = pet.name;
      }
      
      // Обновляем информацию о породе/возрасте
      const infoElement = contentsContainer.querySelector(`#content-${pet.id} p`);
      if (infoElement) {
        infoElement.textContent = `${pet.breed || 'Порода не указана'} • ${pet.age || '?'} лет`;
      }
    });
  }
}
updatePetData(updatedPet) {
  if (!updatedPet || !this._activePetId) return;
  
  // Обновляем в массиве питомцев
  const index = this._pets.findIndex(p => String(p.id) === String(updatedPet.id));
  if (index !== -1) {
    this._pets[index] = updatedPet;
  }
  
  // Обновляем интерфейс
  const petId = String(updatedPet.id);
  
  // Обновляем селектор
  const petLabel = this.getElement().querySelector(`label[for="pet-${petId}"]`);
  if (petLabel) {
    petLabel.textContent = updatedPet.name;
  }
  
  // Обновляем контент
  const petContent = this.getElement().querySelector(`#content-${petId} h3`);
  if (petContent) {
    petContent.textContent = updatedPet.name;
  }
  
  // Обновляем информацию о породе/возрасте если они изменились
  const breedInfo = this.getElement().querySelector(`#content-${petId} p`);
  if (breedInfo) {
    breedInfo.textContent = `${updatedPet.breed || 'Порода не указана'} • ${updatedPet.age || '?'} лет`;
  }
  
  // Обновляем все фотографии (чтобы имя в alt обновилось)
  this._renderPetPhotos(petId);
}

// Также добавьте этот простой метод
refreshAllPetNames() {
  this._renderPetSelector(); // Просто перерисовываем селектор
}
 


}