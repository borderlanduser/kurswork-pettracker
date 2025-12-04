import { Observable } from '../framework/observable.js';
import { mockPets, mockActivities, mockReminders } from '../mock/pets.js';

export class PetModel extends Observable {
  constructor() {
    super();
    this.pets = [...mockPets];
    this.activities = [...mockActivities];
    this.reminders = [...mockReminders];
  }

  getPets() {
    return this.pets;
  }

  getPetById(id) {
    return this.pets.find(pet => pet.id === id);
  }

  addPet(petData) {
    
    
    // Валидация данных
    if (!petData.name || !petData.type) {
      
      return null;
    }

    const newPet = {
      id: Date.now(),
      photos: [],
      activities: [],
      lastVetVisit: '-',
      nextEvent: '-',
      ...petData,
      weight: petData.weight ? parseFloat(petData.weight) : 0,
      height: petData.height ? parseInt(petData.height) : 0,
      age: petData.age ? parseFloat(petData.age) : 0
    };
    
    this.pets.push(newPet);
    this._notify('petAdded', newPet);
    
    return newPet;
  }

  updatePet(id, petData) {
    
    const index = this.pets.findIndex(pet => pet.id === id);
    
    if (index !== -1) {
      this.pets[index] = { 
        ...this.pets[index], 
        ...petData,
        weight: petData.weight ? parseFloat(petData.weight) : this.pets[index].weight,
        height: petData.height ? parseInt(petData.height) : this.pets[index].height,
        age: petData.age ? parseFloat(petData.age) : this.pets[index].age
      };
      
      this._notify('petUpdated', this.pets[index]);
      
      return true;
    }
    
    
    return false;
  }

  deletePet(id) {
    
    const index = this.pets.findIndex(pet => pet.id === id);
    
    if (index !== -1) {
      const deletedPet = this.pets.splice(index, 1)[0];
      this._notify('petDeleted', deletedPet);
      
      return true;
    }
    
    
    return false;
  }

  getActivities(petId = null) {
    if (petId) {
      return this.activities.filter(activity => activity.petId === petId);
    }
    return this.activities;
  }
  _formatToDMY(dateObj) {
    const d = String(dateObj.getDate()).padStart(2, '0');
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const y = dateObj.getFullYear();
    return `${d}.${m}.${y}`;
  }

  addActivity(activityData) {
  

  let date = null;
  let time = activityData.time || null;

  if (time && time.includes('T')) {
    const [dPart, tPart] = time.split('T');
    const parts = dPart.split('-');
    date = `${parts[2]}.${parts[1]}.${parts[0]}`;
    time = tPart.slice(0, 5);
  } else if (activityData.date) {
    if (activityData.date.includes('-')) {
      const parts = activityData.date.split('-');
      date = `${parts[2]}.${parts[1]}.${parts[0]}`;
    } else {
      date = activityData.date;
    }
  } else {
    date = this._formatToDMY(new Date());
  }

  if (time && time.length > 5) time = time.slice(0, 5);

  const newActivity = {
    id: Date.now(),
    petId: activityData.petId ? Number(activityData.petId) : null,
    date,
    time,
    ...activityData
  };

  this.activities.push(newActivity);
  this._notify('activityAdded', newActivity);
  return newActivity;
}


  getReminders() {
    return this.reminders;
  }

  addReminder(reminderData) {
    // Приведём дату к dd.mm.yyyy если пришла YYYY-MM-DD
    let date = reminderData.date || null;
    if (date && date.includes('-')) {
      const parts = date.split('-');
      date = `${parts[2]}.${parts[1]}.${parts[0]}`;
    }
    if (!date) {
      date = this._formatToDMY(new Date());
    }

    const newReminder = {
      id: Date.now(),
      ...reminderData,
      date
    };
    this.reminders.push(newReminder);
    this._notify('reminderAdded', newReminder);
    return newReminder;
  }

  getPetPhotos(petId) {
    const pet = this.getPetById(petId);
    return pet ? pet.photos : [];
  }

  addPetPhoto(petId, photoData) {
    const pet = this.getPetById(petId);
    if (pet) {
      const newPhoto = {
        id: Date.now(),
        ...photoData
      };
      pet.photos.push(newPhoto);
      this._notify('photoAdded', { petId, photo: newPhoto });
      return newPhoto;
    }
    return null;
  }
  updateActivity(id, activityData) {
    const index = this.activities.findIndex(activity => activity.id === id);
    
    if (index !== -1) {
      // Форматируем дату, если нужно
      let date = activityData.date || this.activities[index].date;
      if (date && date.includes('-')) {
        const parts = date.split('-');
        date = `${parts[2]}.${parts[1]}.${parts[0]}`;
      }
      
      this.activities[index] = { 
        ...this.activities[index], 
        ...activityData,
        date: date || this.activities[index].date
      };
      
      this._notify('activityUpdated', this.activities[index]);
      return true;
    }
    
    return false;
  }

  deleteActivity(id) {
    const index = this.activities.findIndex(activity => activity.id === id);
    
    if (index !== -1) {
      const deletedActivity = this.activities.splice(index, 1)[0];
      this._notify('activityDeleted', deletedActivity);
      return true;
    }
    
    return false;
  }

  updateReminder(id, reminderData) {
    const index = this.reminders.findIndex(reminder => reminder.id === id);
    
    if (index !== -1) {
      let date = reminderData.date || this.reminders[index].date;
      if (date && date.includes('-')) {
        const parts = date.split('-');
        date = `${parts[2]}.${parts[1]}.${parts[0]}`;
      }
      
      this.reminders[index] = { 
        ...this.reminders[index], 
        ...reminderData,
        date: date || this.reminders[index].date
      };
      
      this._notify('reminderUpdated', this.reminders[index]);
      return true;
    }
    
    return false;
  }

  deleteReminder(id) {
    const index = this.reminders.findIndex(reminder => reminder.id === id);
    
    if (index !== -1) {
      const deletedReminder = this.reminders.splice(index, 1)[0];
      this._notify('reminderDeleted', deletedReminder);
      return true;
    }
    
    return false;
  }

  // ... остальной код ...

}