// src/model/PetModel.js
import { Observable } from '../framework/observable.js';
import { apiService } from '../services/ApiService.js';

export class PetModel extends Observable {
  constructor() {
    super();
    this.pets = [];
    this.activities = [];
    this.reminders = [];
    this._selectedPetId = null;
    this._isLoading = false;
    this._apiAvailable = false;
  }

  async initialize() {
    console.log("🔄 PetModel: загрузка данных...");

    this._isLoading = true;
    this._notify("loadingStarted");

    try {
      const [apiPets, apiActivities] = await Promise.all([
        apiService.getPets(),
        apiService.getActivities()
      ]);

      this._apiAvailable = Array.isArray(apiPets) && Array.isArray(apiActivities);
      console.log("🌐 API доступен:", this._apiAvailable);

      if (this._apiAvailable) {
        this.pets = apiPets.map(p => ({ ...p, id: String(p.id) }));
        if (this.pets.length > 0 && !this._selectedPetId) this._selectedPetId = this.pets[0].id;
        this.activities = apiActivities.map(a => ({
          ...a,
          id: String(a.id),
          petId: String(a.petId)
        }));
        console.log("✅ Данные загружены из MockAPI");
      }
    } catch (error) {
      console.warn("⚠ MockAPI недоступно — используем локальные данные", error);
      this._apiAvailable = false;

      const mocks = await import('../mock/pets.js');

      this.pets = mocks.mockPets.map(p => ({ ...p, id: String(p.id) }));
      this.activities = mocks.mockActivities.map(a => ({ ...a, id: String(a.id), petId: String(a.petId) }));
      this.reminders = mocks.mockReminders.map(r => ({ ...r, id: String(r.id) }));
    }

    this._isLoading = false;
    this._notify("dataLoaded");
  }

  // ========== Питомцы ==========
  getPets() {
    return this.pets;
  }

setSelectedPetId(id) {
  this._selectedPetId = String(id);
}

getSelectedPetId() {
  // Если еще ничего не выбрано, берем первого питомца
  if (!this._selectedPetId && this.pets.length > 0) {
    this._selectedPetId = String(this.pets[0].id);
  }
  return this._selectedPetId;
}
getUpcomingProcedures(days = 7) {
  // 1. Пытаемся найти ID. Проверяем все возможные варианты, где он может лежать
  let petId = this.selectedPetId || this._selectedPetId;

  // Если переменная пуста, берем ID первого питомца из списка (как запасной вариант)
  if (!petId && this.pets && this.pets.length > 0) {
    petId = this.pets[0].id;
  }

  if (!petId) {
    console.error('❌ Ошибка: Не удалось определить ID выбранного питомца');
    return [];
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0); 
  
  const end = new Date();
  end.setDate(today.getDate() + days);
  end.setHours(23, 59, 59, 999);

  return this.activities.filter(a => {
    if (!a) return false;
    
    // Сверяем ID питомца
    if (String(a.petId) !== String(petId)) return false;

    // Разрешаем все типы, чтобы ничего не пропало (включая feeding и walking)
    const type = a.type ? a.type.toLowerCase() : '';
    const validTypes = ['procedure', 'vaccination', 'hygiene', 'vet', 'medical', 'feeding', 'walking'];
    
    if (!validTypes.includes(type)) return false;

    try {
      let activityDate;
      // Используем твой способ парсинга из PetModel
      if (typeof a.date === 'string' && a.date.includes('.')) {
        const [d, m, y] = a.date.split('.');
        activityDate = new Date(y, m - 1, d);
      } else {
        activityDate = new Date(a.date);
      }
      
      if (isNaN(activityDate.getTime())) return false;
      
      activityDate.setHours(0, 0, 0, 0);
      return activityDate >= today && activityDate <= end;
    } catch (e) {
      return false;
    }
  }).sort((a, b) => {
    const parse = (d) => d.includes('.') ? new Date(d.split('.').reverse().join('-')) : new Date(d);
    return parse(a.date) - parse(b.date);
  });
}

  getPetById(id) {
    return this.pets.find(p => String(p.id) === String(id));
  }

  async addPet(data) {
    const petData = {
      name: data.name,
      type: data.type,
      breed: data.breed || "",
      age: data.age || 0,
      weight: data.weight || 0,
      height: data.height || 0,
      photos: []
    };

    let newPet;
    if (this._apiAvailable) {
      try {
        newPet = await apiService.createPet(petData);
      } catch (e) {
        newPet = this._createLocalPet(petData);
      }
    } else {
      newPet = this._createLocalPet(petData);
    }

    newPet.id = String(newPet.id || Date.now());
    this.pets.push(newPet);
    this._notify("petAdded", newPet);
    return newPet;
  }

  _createLocalPet(data) {
    return { id: String(Date.now()), ...data };
  }

  async updatePet(id, data) {
    id = String(id);
    const index = this.pets.findIndex(p => String(p.id) === id);
    if (index === -1) return false;

    let updatedPet;
    if (this._apiAvailable) {
      try {
        updatedPet = await apiService.updatePet(id, data);
      } catch (e) {
        updatedPet = { ...this.pets[index], ...data };
      }
    } else {
      updatedPet = { ...this.pets[index], ...data };
    }

    updatedPet.id = String(updatedPet.id || id);
    this.pets[index] = updatedPet;
    this._notify("petUpdated", updatedPet);
    return true;
  }
  
getSelectedPetId() {
  
  return this._selectedPetId || (this.pets.length > 0 ? this.pets[0].id : null);
}

async deletePet(id) {
    try {
      const idToDelete = String(id);
      const petExists = this.pets.some(pet => String(pet.id) === idToDelete);
      if (!petExists) return false;

      if (this._apiAvailable) {
        try {
          await apiService.deletePet(idToDelete);
        } catch (apiError) {
          console.warn('API deletePet error — continue local delete', apiError);
        }
      }

      const initialCount = this.pets.length;
      

      this.pets = this.pets.filter(pet => String(pet.id) !== idToDelete);

    
      this.activities = this.activities.filter(activity => String(activity.petId) !== idToDelete);

      if (this.pets.length < initialCount) {
        console.log(`🧹 Все записи питомца ${idToDelete} удалены из модели`);
        
       
        this._notify('activitiesUpdated'); 
        
        this._notify('petDeleted', idToDelete);
        
        return true;
      }
      return false;
    } catch (err) {
      console.error('deletePet error', err);
      return false;
    }
  }

  // ========== Активности ==========
  getActivities(petId = null) {
    if (petId) return this.activities.filter(a => String(a.petId) === String(petId));
    return this.activities;
  }

async addActivity(activity) {
  const newActivity = await apiService.createActivity(activity);
  if (newActivity) {
    this.activities.push(newActivity); // ВАЖНО: Новая запись должна попасть в массив ДО рендера
    this._notify('activityAdded', newActivity);
    return newActivity;
  }
  return null;
}

  _createLocalActivity(data) {
    return { id: String(Date.now()), ...data };
  }

  async updateActivity(id, data) {
    id = String(id);
    const index = this.activities.findIndex(a => String(a.id) === id);
    if (index === -1) {
      console.warn("⚠ Activity not found in model (update):", id);
      return false;
    }

    const fixed = {
      ...this.activities[index],
      ...data,
      date: this._fixDate(data.date),
      time: this._fixTime(data.time),
      petId: String(data.petId ?? this.activities[index].petId)
    };

    let updated;
    if (this._apiAvailable) {
      try {
        updated = await apiService.updateActivity(id, fixed);
      } catch (e) {
        updated = fixed;
      }
    } else {
      updated = fixed;
    }

    updated.id = String(updated.id || id);
    updated.petId = String(updated.petId);
    this.activities[index] = updated;
    this._notify("activityUpdated", updated);
    return true;
  }

  async deleteActivity(id) {
    id = String(id);
  const index = this.activities.findIndex(a => String(a.id) === id);
  if (index === -1) {
    console.warn("⚠ Activity not found:", id);
    return false;
  }

  const activityToDelete = this.activities[index];
  
  console.log("🗑️ Deleting activity:", {
    id: id,
    type: activityToDelete.type,
    title: activityToDelete.title,
    date: activityToDelete.date
  });

  try {
    // 1. Сначала удаляем на сервере (если API доступно)
    if (this._apiAvailable && apiService && apiService.deleteActivity) {
      await apiService.deleteActivity(id);
    }
    
    // 2. Затем удаляем локально
    this.activities.splice(index, 1);
    
    // 3. Уведомляем о удалении (ВАЖНО: после успешного удаления)
    this._notify("activityDeleted", activityToDelete);
    
    console.log("✅ Activity deleted successfully:", id);
    return true;
    
  } catch (e) {
    console.error("❌ Error deleting activity:", e);
    
    // Если API недоступно или ошибка - все равно удаляем локально
    if (!this._apiAvailable || e.message.includes("offline") || e.message.includes("network")) {
      this.activities.splice(index, 1);
      this._notify("activityDeleted", activityToDelete);
      console.log("⚠ Deleted locally (offline mode)");
      return true;
    }
    
    return false;
  }
}

  // ========== Напоминания ==========
  getReminders() {
    return this.reminders;
  }

  addReminder(data) {
    const reminder = { id: String(Date.now()), ...data, date: this._fixDate(data.date) };
    this.reminders.push(reminder);
    this._notify("reminderAdded", reminder);
    return reminder;
  }

  updateReminder(id, data) {
    id = String(id);
    const index = this.reminders.findIndex(r => r.id === id);
    if (index === -1) return false;
    this.reminders[index] = { ...this.reminders[index], ...data, date: this._fixDate(data.date) };
    this._notify("reminderUpdated", this.reminders[index]);
    return true;
  }

  deleteReminder(id) {
    id = String(id);
    const index = this.reminders.findIndex(r => r.id === id);
    if (index === -1) return false;
    const removed = this.reminders.splice(index, 1)[0];
    this._notify("reminderDeleted", removed);
    return true;
  }

  // ========== Фото ==========
  // В PetModel.js в разделе "Фото" замените методы:

// ========== Фото ==========
// ========== Фото ==========
getPetPhotos(petId) {
  const pet = this.getPetById(String(petId));
  return pet ? pet.photos : [];
}

async addPetPhoto(petId, photoData) {
  try {
    const pet = this.getPetById(String(petId));
    if (!pet) {
      console.error('❌ Питомец не найден:', petId);
      return null;
    }

    const newPhoto = {
      id: String(Date.now()),
      petId: String(petId),
      ...photoData,
      createdAt: new Date().toISOString()
    };

    console.log('📸 Добавляем фото для питомца', petId, newPhoto);

    if (this._apiAvailable) {
      try {
        // СОЗДАЕМ ОТДЕЛЬНУЮ СУЩНОСТЬ ФОТО в MockAPI
        console.log('🌐 Отправляем фото на сервер:', newPhoto);
        const createdPhoto = await apiService.createPhoto(newPhoto);
        console.log('✅ Фото создано на сервере:', createdPhoto);

        // Обновляем локальную коллекцию фото
        // Сначала получаем все фото для питомца
        const petPhotos = await apiService.getPetPhotos(petId);
        
        // Обновляем фото в локальных данных питомца
        const petIndex = this.pets.findIndex(p => String(p.id) === String(petId));
        if (petIndex !== -1) {
          this.pets[petIndex].photos = petPhotos || [];
        }

        // Уведомляем об изменении
        this._notify("photoAdded", { petId, photo: createdPhoto });
        return createdPhoto;

      } catch (apiError) {
        console.warn('⚠ Ошибка API при добавлении фото, сохраняем локально:', apiError);
        // Fallback: сохраняем локально
        return this._addPhotoLocally(petId, newPhoto);
      }
    } else {
      // Локальное сохранение
      return this._addPhotoLocally(petId, newPhoto);
    }

  } catch (error) {
    console.error('❌ Ошибка в addPetPhoto:', error);
    return null;
  }
}

async _loadPhotos() {
  if (this._apiAvailable) {
    try {
      const allPhotos = await apiService.getPhotos();
      console.log('📸 Загружены фото с сервера:', allPhotos.length);
      
      // Группируем фото по питомцам
      allPhotos.forEach(photo => {
        const petId = String(photo.petId);
        const pet = this.getPetById(petId);
        if (pet) {
          pet.photos = pet.photos || [];
          pet.photos.push(photo);
        }
      });
    } catch (error) {
      console.warn('⚠ Не удалось загрузить фото:', error);
    }
  }
}

  // ========== Helpers ==========
  _fixDate(date) {
    if (!date) return this._formatToday();
    if (date.includes('-')) {
      const [y, m, d] = date.split('-');
      return `${d}.${m}.${y}`;
    }
    return date;
  }

  _fixTime(time) {
    if (!time) return null;
    if (time.length > 5) return time.slice(0, 5);
    return time;
  }

  _formatToday() {
    const d = new Date();
    return `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${d.getFullYear()}`;
  }

  isApiAvailable() {
    return this._apiAvailable === true;
  }
}
