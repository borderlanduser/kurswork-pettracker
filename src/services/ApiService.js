// ApiService.js
export class ApiService {
  constructor() {
    this.BASE_URL = 'https://6931974711a8738467cfa5ac.mockapi.io';
    this.DEBUG = true;
  }

  async request(endpoint, options = {}) {
    try {
      const url = `${this.BASE_URL}${endpoint}`;

      const defaultHeaders = {
        'Content-Type': 'application/json',
      };

      const fetchOptions = {
        headers: defaultHeaders,
        ...options,
      };

      // Если нет тела у запроса, убираем header Content-Type (чтобы не мешать)
      if (!fetchOptions.body) {
        delete fetchOptions.headers['Content-Type'];
      }

      if (this.DEBUG) {
        console.log('ApiService.request', url, fetchOptions);
      }

      const response = await fetch(url, fetchOptions);

      if (!response.ok) {
        const text = await response.text().catch(() => '');
        throw new Error(`HTTP error ${response.status} ${response.statusText} ${text}`);
      }

      // Если тело ответа пустое (204) — возвращаем null
      const contentType = response.headers.get('Content-Type') || '';
      if (!contentType.includes('application/json')) {
        return null;
      }

      const data = await response.json();

      if (this.DEBUG) {
        console.log(`✅ API Response from ${endpoint}:`, data);
      }

      return data;
    } catch (error) {
      console.error(`❌ API Request failed (${endpoint}):`, error);
      throw error;
    }
  }

  // ========== ПИТОМЦЫ ==========
  async getPets() {
    return this.request('/pets');
  }

  async getPetById(id) {
    return this.request(`/pets/${String(id)}`);
  }

  async createPet(petData) {
    return this.request('/pets', {
      method: 'POST',
      body: JSON.stringify(petData),
    });
  }

  async updatePet(id, petData) {
    return this.request(`/pets/${String(id)}`, {
      method: 'PUT',
      body: JSON.stringify(petData),
    });
  }

  async deletePet(id) {
    return this.request(`/pets/${String(id)}`, {
      method: 'DELETE',
    });
  }
// ========== АКТИВНОСТИ ==========

async getActivities() {
  return this.request('/activities');
}

async getActivityById(id) {
  return this.request(`/activities/${String(id)}`);
}

async createActivity(activityData) {
  return this.request('/activities', {
    method: 'POST',
    body: JSON.stringify(activityData),
  });
}

async updateActivity(id, data) {
  return this.request(`/activities/${String(id)}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

async deleteActivity(id) {
  return this.request(`/activities/${String(id)}`, {
    method: 'DELETE',
  });
}


  // ========== НАПОМИНАНИЯ (локальные) ==========
  async getReminders() {
    return Promise.resolve([]);
  }

  async createReminder(reminderData) {
    return Promise.resolve({
      id: Date.now(),
      ...reminderData,
      createdAt: new Date().toISOString()
    });
  }

  async updateReminder(id, reminderData) {
    return Promise.resolve({
      id,
      ...reminderData,
      updatedAt: new Date().toISOString()
    });
  }

  async deleteReminder(id) {
    return Promise.resolve({ id, deleted: true });
  }

  // ========== ФОТО (локальные) ==========
  // ========== ФОТО ==========
async getPhotos() {
  return this.request('/photos');
}

async getPetPhotos(petId) {
  const allPhotos = await this.getPhotos();
  return allPhotos.filter(photo => String(photo.petId) === String(petId));
}

async getPhotoById(id) {
  return this.request(`/photos/${String(id)}`);
}

async createPhoto(photoData) {
  console.log('Отправляем на сервер:', JSON.stringify(newPhoto, null, 2));

  return this.request('/photos', {
    method: 'POST',
    body: JSON.stringify(photoData),
  });
}

async updatePhoto(id, photoData) {
  return this.request(`/photos/${String(id)}`, {
    method: 'PUT',
    body: JSON.stringify(photoData),
  });
}

async deletePhoto(id) {
  return this.request(`/photos/${String(id)}`, {
    method: 'DELETE',
  });
}
}

export const apiService = new ApiService();
