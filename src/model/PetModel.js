// src/model/PetModel.js
import { Observable } from '../framework/observable.js';
import { apiService } from '../services/ApiService.js';

export class PetModel extends Observable {
  constructor() {
    super();
    this.pets = [];
    this.activities = [];
    this.reminders = [];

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

      if (this.pets.length < initialCount) {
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
    const body = {
      petId: String(activity.petId),
      date: this._fixDate(activity.date),
      time: this._fixTime(activity.time),
      type: activity.type,
      duration: activity.duration,
      distance: activity.distance,
      foodType: activity.foodType,
      amount: activity.amount,
      title: activity.title,
      description: activity.description,
      status: activity.status || "completed"
    };

    let newActivity;
    if (this._apiAvailable) {
      try {
        newActivity = await apiService.createActivity(body);
      } catch (e) {
        newActivity = this._createLocalActivity(body);
      }
    } else {
      newActivity = this._createLocalActivity(body);
    }

    // fallback id если сервер не вернул id
newActivity.id = String(newActivity.id ?? Date.now());

    newActivity.petId = String(newActivity.petId);
    this.activities.push(newActivity);
    this._notify("activityAdded", newActivity);
    return newActivity;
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

    if (this._apiAvailable) {
      try {
        await apiService.deleteActivity(id);
      } catch (e) {
        console.warn("API deleteActivity error — deleting locally only", e);
      }
    }

    const removed = this.activities.splice(index, 1)[0];
    this._notify("activityDeleted", removed);
    return true;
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
