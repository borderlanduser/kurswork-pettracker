import { PetCardComponent } from '../view/PetCardComponent.js';
import { ModalComponent } from '../view/ModalComponent.js';
import { StatsComponent } from '../view/StatsComponent.js';
import { CalendarComponent } from '../view/CalendarComponent.js';
import { PhotoGrowthComponent } from '../view/PhotoGrowthComponent.js';





const ActivityTypes = {
  FEEDING: 'feeding',
  WALKING: 'walking',
  PROCEDURE: 'procedure',
  
  
};

export class PetTrackerPresenter {
  constructor(model, container) {
    this._model = model;
    this._container = container;
    this._petCards = [];
    this._modals = [];
    this._components = [];

    this._init();
  }

  _init() {
    try {
      // Если нет напоминаний — добавляем демо
      const reminders = (this._model.getReminders && this._model.getReminders()) || [];
      if (!reminders || reminders.length === 0) {
        this._addDemoEvents();
      } else {
        // очистим старые ветвизиты и подсеем нужные демо-ветвизиты, если их нет
        this._cleanupAndSeedVetReminders();
      }
    } catch (err) {
      // в крайнем случае всё же подсеем демонстрационные
      this._addDemoEvents();
    }

    this._renderHeader();
    this._renderPetsSection();
    this._renderRemindersSection();
    this._renderStats();
    this._renderCareLog();
    this._renderPhotoGrowth();
    this._renderCalendar();
    this._renderFooter();

    this._bindModelEvents();
    this._bindGlobalEvents();
  }

  /* ===================== DEMO / SEED ===================== */

_addDemoEvents() {
  try {
    // Проверяем, есть ли уже активности
    const existingActivities = this._model.getActivities ? this._model.getActivities() : [];
    const existingReminders = this._model.getReminders ? this._model.getReminders() : [];
    
    
    
    // Если данных мало, добавляем демо
    if (existingActivities.length < 5) {
      // Импортируем демо-данные
      // В реальном коде нужно импортировать из pets.js
      // Для примера создадим простые демо-данные
      
      const today = this._formatDate(new Date());
      const tomorrow = this._formatDate(this._getDateOffset(1));
      const dayAfterTomorrow = this._formatDate(this._getDateOffset(2));
      
      const demoActivities = [
        {
          id: Date.now() + 1,
          petId: 1,
          type: 'feeding',
          date: today,
          time: '08:00',
          foodType: 'dry',
          amount: 200,
          description: 'Завтрак - сухой корм'
        },
        {
          id: Date.now() + 2,
          petId: 1,
          type: 'walking',
          date: today,
          time: '09:00',
          duration: 30,
          distance: 2,
          description: 'Утренняя прогулка',
          title: 'Утренняя прогулка'
        },
        {
          id: Date.now() + 3,
          petId: 2,
          type: 'feeding',
          date: today,
          time: '10:00',
          foodType: 'wet',
          amount: 100,
          description: 'Влажный корм'
        },
        {
          id: Date.now() + 4,
          petId: 1,
          type: 'walking',
          date: tomorrow,
          time: '17:00',
          duration: 45,
          distance: 3,
          description: 'Вечерняя прогулка',
          title: 'Вечерняя прогулка'
        },
        {
          id: Date.now() + 5,
          petId: 3,
          type: 'feeding',
          date: tomorrow,
          time: '18:00',
          foodType: 'natural',
          amount: 50,
          description: 'Свежие овощи'
        },
        {
          id: Date.now() + 6,
          petId: 2,
          type: 'walking',
          date: dayAfterTomorrow,
          time: '11:00',
          duration: 20,
          distance: 1,
          description: 'Игра в квартире',
          title: 'Игра в квартире'
        }
      ];
      
      demoActivities.forEach(activity => {
        if (this._model.addActivity) {
          this._model.addActivity(activity);
        }
      });
      
    }
    
    if (existingReminders.length < 3) {
      const demoReminders = [
        {
          id: Date.now() + 100,
          petId: 1,
          type: 'vet',
          title: 'Визит к ветеринару',
          date: '07.12.2025',
          time: '10:00'
        },
        {
          id: Date.now() + 101,
          petId: 2,
          type: 'vet',
          title: 'Визит к ветеринару',
          date: '22.12.2025',
          time: '12:00'
        },
        {
          id: Date.now() + 102,
          petId: 1,
          type: 'vaccination',
          title: 'Плановая вакцинация',
          date: '05.01.2026'
        }
      ];
      
      demoReminders.forEach(reminder => {
        if (this._model.addReminder) {
          this._model.addReminder(reminder);
        }
      });
      
    }
  } catch (e) {
  }
}

// Вспомогательный метод для получения даты со смещением
_getDateOffset(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
}

  _cleanupAndSeedVetReminders() {
    try {
      const today = new Date();
      today.setHours(0,0,0,0);
      const reminders = this._model.getReminders() || [];
      // удаляем старые ветвизиты (до сегодня)
      const filtered = reminders.filter(r => {
        if (!r.type) return true;
        if (!['vet','vaccination','hygiene','procedure'].includes(r.type)) return true;
        const d = this._ddmmyyyyToDate(r.date);
        if (!d) return true;
        return d >= today;
      });
      // перезапишем (модель в демо-стеке позволяет это; если нет, пропустим)
      try { this._model.reminders = filtered; } catch (e) { /* noop */ }

      // если нет ветвизитов — подсеем несколько дат в конце декабря/январе
      if (!filtered.some(r => r.type === 'vet' || r.type === 'vaccination')) {
        if (typeof this._model.addReminder === 'function') {
          this._model.addReminder({ petId: 1, type: 'vet', title: 'Визит к ветеринару', date: '20.12.2025' });
          this._model.addReminder({ petId: 2, type: 'vet', title: 'Визит к ветеринарю', date: '22.12.2025' });
          this._model.addReminder({ petId: 1, type: 'vaccination', title: 'Плановая вакцинация', date: '05.01.2026' });
          this._model.addReminder({ petId: 3, type: 'hygiene', title: 'Гигиенический осмотр', date: '07.01.2026' });
        }
      }
    } catch (e) {
      // noop
    }
  }

  /* ===================== HELPERS: DATES / PARSE ===================== */

  _normalizeToDDMMYYYY(input) {
    if (!input) return null;
    if (typeof input === 'string' && /^\d{2}\.\d{2}\.\d{4}$/.test(input)) return input;
    if (typeof input === 'string' && /^\d{4}-\d{2}-\d{2}/.test(input)) {
      const parts = input.split('T')[0].split('-');
      return `${parts[2].padStart(2,'0')}.${parts[1].padStart(2,'0')}.${parts[0]}`;
    }
    if (typeof input === 'string' && /^\d{1,2}\.\d{1,2}\.\d{4}$/.test(input)) {
      const [d,m,y] = input.split('.');
      return `${d.padStart(2,'0')}.${m.padStart(2,'0')}.${y}`;
    }
    if (input instanceof Date && !isNaN(input.getTime())) return this._formatDate(input);
    const parsed = new Date(input);
    if (!isNaN(parsed.getTime())) return this._formatDate(parsed);
    return input;
  }

  _ddmmyyyyToDate(str) {
    if (!str || typeof str !== 'string') return null;
    const m = String(str).match(/^(\d{2})\.(\d{2})\.(\d{4})$/);
    if (!m) {
      const parsed = new Date(str);
      return isNaN(parsed.getTime()) ? null : parsed;
    }
    const day = parseInt(m[1], 10);
    const month = parseInt(m[2], 10) - 1;
    const year = parseInt(m[3], 10);
    return new Date(year, month, day);
  }

  _formatDate(date) {
    if (!(date instanceof Date)) date = new Date(date);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}.${month}.${year}`;
  }

  _isFutureDate(dateStr) {
    const d = this._ddmmyyyyToDate(this._normalizeToDDMMYYYY(dateStr));
    if (!d) return false;
    const today = new Date();
    today.setHours(0,0,0,0);
    d.setHours(0,0,0,0);
    return d > today;
  }

  /* ===================== RENDER: HEADER / NAV / SECTIONS ===================== */

  _renderHeader() {
  const headerHTML = `
    <header class="header">
      <div class="header-top">
        <div class="user-account">
          <div class="user-avatar"><i class="fas fa-user"></i></div>
          <span class="user-name">Сафия</span>
          <!-- УБРАЛИ ЭТИ СТРОКИ:
          <div class="dropdown-menu">
            <a href="#" class="dropdown-item"><i class="fas fa-paw"></i>Мои питомцы</a>
            <a href="#" class="dropdown-item"><i class="fas fa-sign-out-alt"></i>Выйти</a>
          </div>
          -->
        </div>
      </div>
      <h1>PetTracker</h1>
      <p>Умный трекер для заботы о ваших питомцах. Отслеживайте здоровье, питание и рост в одном месте.</p>
    </header>

    <nav class="main-nav">
      <div class="nav-container">
        <a class="nav-item" href="#profiles">Мои питомцы</a>
        <a class="nav-item" href="#reminders">Напоминания</a>
        <a class="nav-item" href="#stats">Статистика</a>
        <a class="nav-item" href="#care-log">Журнал ухода</a>
        <a class="nav-item" href="#photos">Фото и рост</a>
        <a class="nav-item" href="#calendar">Календарь</a>
      </div>
    </nav>
  `;
  const headerElement = document.createElement('div');
  headerElement.innerHTML = headerHTML;
  this._container.appendChild(headerElement);
}

  _renderPetsSection() {
    const petsSectionHTML = `
      <section id="profiles" class="container section">
        <div class="section-header">
          <h2>Мои питомцы</h2>
          <p>Вся информация о ваших любимцах в одном месте</p>
        </div>
        <div class="profiles-grid" id="pets-grid"></div>
        <div style="text-align:center;"><button class="add-pet-btn" id="add-pet-button"><i class="fas fa-plus"></i> Добавить питомца</button></div>
      </section>
    `;
    const sectionElement = document.createElement('div');
    sectionElement.innerHTML = petsSectionHTML;
    this._container.appendChild(sectionElement.firstElementChild);
    this._renderPets();
  }

  _renderRemindersSection() {
    const remindersHTML = `
      <section id="reminders" class="container section">
        <div class="section-header">
          <h2>Напоминания о визитах к ветеринару</h2>
          <p>Ближайшие запланированные визиты и процедуры</p>
        </div>
        <div class="reminders-grid" id="reminders-grid"></div>
      </section>
    `;
    const sectionElement = document.createElement('div');
    sectionElement.innerHTML = remindersHTML;
    this._container.appendChild(sectionElement.firstElementChild);
    this._renderReminders();
  }

  _renderStats() {
    const stats = new StatsComponent(this._model);
    stats.render(this._container);
    this._components.push(stats);
  }

  _renderCareLog() {
    const careLogHTML = `
      <section id="care-log" class="container section">
        <div class="section-header">
          <h2>Журнал ухода</h2>
          <p>Отслеживайте все процедуры по уходу за питомцами</p>
        </div>

        <div class="tabs-container">
          <input type="radio" id="tab-feeding" name="care-tabs" checked class="tab">
          <input type="radio" id="tab-walking" name="care-tabs" class="tab">
          <input type="radio" id="tab-procedures" name="care-tabs" class="tab">
          <div class="tabs">
            <label for="tab-feeding" class="tab-label">Кормление</label>
            <label for="tab-walking" class="tab-label">Прогулки</label>
            <label for="tab-procedures" class="tab-label">Процедуры</label>
          </div>

          <div id="content-feeding" class="tab-content">
            <div class="week-header">Текущая неделя</div>
            <div class="action-buttons">
              <button class="add-pet-btn" data-action="feeding"><i class="fas fa-utensils"></i> Отметить кормление</button>
            </div>
            <div class="care-days" id="feeding-activities"></div>
          </div>

          <div id="content-walking" class="tab-content">
            <div class="week-header">Текущая неделя</div>
            <div class="action-buttons">
              <button class="add-pet-btn walk-btn" data-action="walk"><i class="fas fa-walking"></i> Отметить прогулку</button>
            </div>
            <div class="care-days" id="walking-activities"></div>
          </div>

          <div id="content-procedures" class="tab-content">
            <div class="week-header">Текущая неделя</div>
            <div class="action-buttons">
              <button class="add-pet-btn" data-action="procedure" style="background: var(--medical-blue);"><i class="fas fa-plus"></i> Добавить процедуру</button>
            </div>
            <div class="procedures-list" id="procedures-list"></div>
          </div>
        </div>
      </section>
    `;
    const sectionElement = document.createElement('div');
    sectionElement.innerHTML = careLogHTML;
    this._container.appendChild(sectionElement.firstElementChild);
    this._renderCareLogContent();
  }

  _renderPhotoGrowth() {
    const photoGrowthHTML = `
      <section id="photos" class="container section">
        <div class="section-header">
          <h2>Фото и рост</h2>
          <p>Отслеживайте рост и развитие ваших питомцев</p>
        </div>

        <div class="pet-selector-container">
          <input type="radio" id="pet-buddy" name="pet-select" class="pet-select">
          <input type="radio" id="pet-lulu" name="pet-select" checked class="pet-select">
          <input type="radio" id="pet-caramel" name="pet-select" class="pet-select">

          <div class="pet-selector">
            <label for="pet-buddy" class="pet-label">Бадди</label>
            <label for="pet-lulu" class="pet-label">Лулу</label>
            <label for="pet-caramel" class="pet-label">Карамелька</label>
          </div>

          <div class="add-photo-section">
            <button class="add-pet-btn" data-action="photo"><i class="fas fa-camera"></i> Добавить фото и замеры</button>
          </div>

          <div id="content-buddy" class="pet-content">
            <div class="current-pet"><div class="current-pet-info"><h3>Бадди</h3><p>Лабрадор • 3 года</p></div></div>
            <div class="photos-growth-container"><div class="photos-grid" id="buddy-photos"></div></div>
          </div>

          <div id="content-lulu" class="pet-content">
            <div class="current-pet"><div class="current-pet-info"><h3>Лулу</h3><p>Беспородная кошка • 2 года</p></div></div>
            <div class="photos-growth-container"><div class="photos-grid" id="lulu-photos"></div></div>
          </div>

          <div id="content-caramel" class="pet-content">
            <div class="current-pet"><div class="current-pet-info"><h3>Карамелька</h3><p>Карликовый кролик • 1 год</p></div></div>
            <div class="photos-growth-container"><div class="photos-grid" id="caramel-photos"></div></div>
          </div>
        </div>
      </section>
    `;
    const sectionElement = document.createElement('div');
    sectionElement.innerHTML = photoGrowthHTML;
    this._container.appendChild(sectionElement.firstElementChild);
    this._renderPhotoGrowthContent();
  }

  _renderCalendar() {
  try {
    // Защищаем от двойного рендера
    const existing = this._container.querySelector('#calendar');
    if (existing) return;

    const calendarSectionHTML = `
      <section id="calendar" class="container section">
        <div class="section-header">
          <h2>Календарь событий</h2>
          <p>Прогулки, кормления, процедуры — все по дням недели</p>
        </div>
        <div id="calendar-container"></div>
      </section>
    `;
    const sec = document.createElement('div');
    sec.innerHTML = calendarSectionHTML;
    this._container.appendChild(sec.firstElementChild);

    const calendar = new CalendarComponent(this._model);
    calendar.render(this._container.querySelector('#calendar-container'));
    this._components.push(calendar);
  } catch (err) {
  }
}

  _renderFooter() {
    const footerHTML = `
      <footer class="footer">
        <div class="footer-content">
          <div class="footer-logo">PetTracker</div>
          <div class="footer-links">
            <a href="#profiles" class="footer-link">Мои питомцы</a>
            <a href="#care-log" class="footer-link">Журнал ухода</a>
            <a href="#reminders" class="footer-link">Напоминания</a>
            <a href="#stats" class="footer-link">Статистика</a>
            <a href="#photos" class="footer-link">Фото и рост</a>
            <a href="#calendar" class="footer-link">Календарь</a>
          </div>
          <div class="footer-copyright">&copy; 2025 PetTracker. Все права защищены.</div>
        </div>
      </footer>
    `;
    const footerElement = document.createElement('div');
    footerElement.innerHTML = footerHTML;
    this._container.appendChild(footerElement.firstElementChild);
  }

  /* ===================== RENDER: PETS / REMINDERS / CARE LOG ===================== */

  _renderPets() {
    const petsGrid = this._container.querySelector('#pets-grid');
    if (!petsGrid) return;
    this._petCards.forEach(card => card.removeElement());
    this._petCards = [];
    const pets = this._model.getPets();
    if (!pets || pets.length === 0) {
      petsGrid.innerHTML = `<div style="text-align:center;padding:40px"><p>Питомцы не найдены. Добавьте первого питомца!</p></div>`;
      return;
    }
    pets.forEach(pet => {
      const petCard = new PetCardComponent(pet);
      petCard.setEditClickHandler((p) => this._handleEditPet(p));
      petCard.setDeleteClickHandler((p) => this._handleDeletePet(p));
      petCard.render(petsGrid);
      this._petCards.push(petCard);
    });
  }

  _renderReminders() {
  const remindersGrid = this._container.querySelector('#reminders-grid');
  if (!remindersGrid) return;
  
  const reminders = this._model.getReminders() || [];
  
  if (reminders.length === 0) {
    remindersGrid.innerHTML = `<div style="text-align:center;padding:20px"><p>Нет активных напоминаний</p></div>`;
    return;
  }
  
  const sorted = reminders.slice().sort((a,b) => {
    const da = this._ddmmyyyyToDate(this._normalizeToDDMMYYYY(a.date)) || new Date(0);
    const db = this._ddmmyyyyToDate(this._normalizeToDDMMYYYY(b.date)) || new Date(0);
    return da - db;
  });
  
  // ИСПРАВЛЕННЫЙ КОД - получаем имя питомца по ID
  remindersGrid.innerHTML = sorted.map(reminder => {
    const petName = this._getPetName(reminder.petId);
    
    return `
      <div class="reminder-card">
        <div class="reminder-icon">
          <i class="fas ${reminder.type === 'vaccination' ? 'fa-syringe' : 
                          reminder.type === 'vet' ? 'fa-user-md' : 
                          reminder.type === 'hygiene' ? 'fa-scissors' :
                          reminder.type === 'procedure' ? 'fa-notes-medical' : 
                          'fa-calendar-alt'}"></i>
        </div>
        <div class="reminder-content">
          <h3>${reminder.title}</h3>
          <p>${petName}</p> <!-- Вместо "Питомец" показываем имя -->
          <div class="reminder-date">
            <i class="fas fa-calendar-alt"></i>
            ${this._normalizeToDDMMYYYY(reminder.date) || reminder.date}${reminder.time ? `, ${reminder.time}` : ''}
          </div>
        </div>
      </div>
    `;
  }).join('');
}

  _renderCareLogContent() {
    this._renderFeedingActivities();
    this._renderWalkingActivities();
    this._renderProceduresList();
  }

  _renderFeedingActivities() {
    const container = this._container.querySelector('#feeding-activities');
    if (!container) return;
    const feedingActivities = (this._model.getActivities() || []).filter(a => a.type === ActivityTypes.FEEDING && this._isInCurrentWeek(a.date));
    
    if (feedingActivities.length === 0) {
      container.innerHTML = `<div class="empty-day"><p>Нет записей о кормлениях за текущую неделю</p></div>`;
      return;
    }
    
    const activitiesByDay = this._groupActivitiesByDay(feedingActivities);
    container.innerHTML = Object.entries(activitiesByDay).map(([date, activities]) => `
      <div class="care-day">
        <div class="day-header">
          <div class="day-title">${this._getDayOfWeek(date)}</div>
          <div class="day-date">${date}</div>
        </div>
        <div class="care-activities">
          ${activities.map(activity => {
            // Форматируем время для отображения
            let displayTime = '';
            if (activity.time) {
              if (activity.time.includes('T')) {
                const dateObj = new Date(activity.time);
                if (!isNaN(dateObj.getTime())) {
                  displayTime = dateObj.toLocaleTimeString('ru-RU', {hour:'2-digit',minute:'2-digit'});
                } else {
                  displayTime = activity.time;
                }
              } else {
                displayTime = activity.time;
              }
            }
            
            return `
              <div class="care-activity" data-activity-id="${activity.id}">
                <div class="activity-icon"><i class="fas fa-utensils"></i></div>
                <div class="activity-content">
                  <div class="activity-title">${this._getFoodTypeInRussian(activity.foodType)}</div>
                  <div class="activity-details">
                    ${displayTime ? `<span class="activity-time">${displayTime}</span>` : ''}
                    ${activity.amount ? `${activity.amount}г` : ''}
                  </div>
                  <span class="activity-pet">${this._getPetName(activity.petId)}</span>
                  <div class="activity-actions">
                    <button class="edit-activity-btn" data-action="edit-activity" data-id="${activity.id}"><i class="fas fa-edit"></i></button>
                    <button class="delete-activity-btn" data-action="delete-activity" data-id="${activity.id}"><i class="fas fa-trash"></i></button>
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `).join('');
  }


  _renderWalkingActivities() {
    const container = this._container.querySelector('#walking-activities');
    if (!container) return;
    
    const walkingActivities = (this._model.getActivities() || []).filter(a => a.type === ActivityTypes.WALKING && this._isInCurrentWeek(a.date));
    
    if (walkingActivities.length === 0) {
      container.innerHTML = `<div class="empty-day"><p>Нет записей о прогулках за текущую неделю</p></div>`;
      return;
    }
    
    const activitiesByDay = this._groupActivitiesByDay(walkingActivities);
    
    container.innerHTML = Object.entries(activitiesByDay).map(([date, activities]) => `
      <div class="care-day">
        <div class="day-header">
          <div class="day-title">${this._getDayOfWeek(date)}</div>
          <div class="day-date">${date}</div>
        </div>
        <div class="care-activities">
          ${activities.map(activity => {
            let time = '';
            if (activity.time && activity.time.includes('T')) {
              const dateObj = new Date(activity.time);
              if (!isNaN(dateObj.getTime())) {
                time = dateObj.toLocaleTimeString('ru-RU', {hour:'2-digit',minute:'2-digit'});
              } else {
                time = activity.time;
              }
            } else if (activity.time) {
              time = activity.time;
            }

            const details = [
              activity.duration ? `${activity.duration} минут` : '',
              activity.distance ? `${activity.distance} км` : ''
            ].filter(Boolean).join(' • ');
            
            const title = activity.title || 'Прогулка';

            return `
              <div class="care-activity" data-activity-id="${activity.id}">
                <div class="activity-icon" style="background: var(--green-yellow);">
                  <i class="fas fa-walking"></i>
                </div>
                <div class="activity-content">
                  <div class="activity-title">${title}</div>
                  <div class="activity-details">${time ? `${time} • ` : ''}${details}</div>
                  <span class="activity-pet">${this._getPetName(activity.petId)}</span>
                  <div class="activity-actions">
                    <button class="edit-activity-btn" data-action="edit-activity" data-id="${activity.id}"><i class="fas fa-edit"></i></button>
                    <button class="delete-activity-btn" data-action="delete-activity" data-id="${activity.id}"><i class="fas fa-trash"></i></button>
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `).join('');
  }

  _renderProceduresList() {
    const container = this._container.querySelector('#procedures-list');
    if (!container) return;
    
    // Получаем и процедуры, и напоминания (ветеринарные события)
    const allProcedures = [
      ...(this._model.getActivities() || []).filter(a => a.type === ActivityTypes.PROCEDURE),
      ...(this._model.getReminders() || []).filter(r => ['vet', 'vaccination', 'hygiene', 'procedure', 'medical', 'health', 'grooming'].includes(r.type))
    ];
    
    const currentWeekProcedures = allProcedures.filter(item => {
      const date = item.date || item.scheduledDate;
      return this._isInCurrentWeek(this._normalizeToDDMMYYYY(date));
    });
    
    if (currentWeekProcedures.length === 0) {
      container.innerHTML = '<p class="no-data">Нет записей о процедурах за текущую неделю</p>';
      return;
    }
    
    const grouped = this._groupActivitiesByDay(currentWeekProcedures);
    container.innerHTML = Object.entries(grouped).map(([date, items]) => `
      <div class="care-day">
        <div class="day-header">
          <div class="day-title">${this._getDayOfWeek(date)}</div>
          <div class="day-date">${date}</div>
        </div>
        <div class="care-activities">
          ${items.map(item => {
            const isReminder = item.id && item.id >= 200; // напоминания имеют ID >= 200
            const itemId = item.id;
            const itemType = isReminder ? 'reminder' : 'activity';
            
            return `
              <div class="care-activity" data-${itemType}-id="${itemId}">
                <div class="activity-icon">${this._getProcedureIcon(item.type)}</div>
                <div class="activity-content">
                  <div class="activity-title">${item.title || 'Процедура'}</div>
                  <div class="activity-details">${item.description || ''}</div>
                  <span class="activity-pet">${this._getPetName(item.petId)}</span>
                  <div class="activity-actions">
                    <button class="edit-activity-btn" data-action="edit-${itemType}" data-id="${itemId}"><i class="fas fa-edit"></i></button>
                    <button class="delete-activity-btn" data-action="delete-${itemType}" data-id="${itemId}"><i class="fas fa-trash"></i></button>
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `).join('');
  }

  _getProcedureIcon(type) {
    switch(type) {
      case 'vaccination': return '<i class="fas fa-syringe"></i>';
      case 'hygiene': return '<i class="fas fa-cut"></i>';
      case 'vet': return '<i class="fas fa-user-md"></i>';
      default: return '<i class="fas fa-notes-medical"></i>';
    }
  }

  /* ===================== PHOTO: gallery + upload support ===================== */
_renderPhotoGrowthContent() {
  
  // Сначала полностью очищаем ВСЕ контейнеры
  const containers = ['buddy-photos', 'lulu-photos', 'caramel-photos'];
  containers.forEach(containerId => {
    const container = this._container.querySelector(`#${containerId}`);
    if (container) {
      container.innerHTML = '';
    }
  });
  
  // Получаем всех питомцев
  const pets = this._model.getPets() || [];
  
  // Для каждого питомца рендерим фотографии
  pets.forEach(pet => {
    this._renderPetPhotos(pet.id);
  });
  
}

_renderPetPhotos(petId) {

  const slug = this._getPetSlug(petId);
  const containerId = `${slug}-photos`;
  const container = this._container.querySelector(`#${containerId}`);

  if (!container) {
    return;
  }

  const pet = this._model.getPetById ? this._model.getPetById(petId) : null;

  if (!pet) {
    container.innerHTML = '<div class="no-photos">Питомец не найден</div>';
    return;
  }

  if (!pet.photos || pet.photos.length === 0) {
    container.innerHTML = '<div class="no-photos">Нет добавленных фото</div>';
    return;
  }


  // Очищаем контейнер перед рендером
  container.innerHTML = '';

  // Сортируем фото по дате (новые первыми)
  const sortedPhotos = [...pet.photos].sort((a, b) => {
    const dateA = this._ddmmyyyyToDate(a.date) || new Date(0);
    const dateB = this._ddmmyyyyToDate(b.date) || new Date(0);
    return dateB - dateA;
  });

  sortedPhotos.forEach((photo, index) => {
    const photoCard = document.createElement('div');
    photoCard.className = 'photo-card';
    photoCard.id = `photo-${petId}-${index}`;

    const petType = pet.type || 'cat';
    let petIcon = 'cat';
    if (petType.includes('dog')) petIcon = 'dog';
    if (petType.includes('rabbit')) petIcon = 'rabbit';

    let imageSrc = photo.src; // новые фото через Data URL
    if (!imageSrc && photo.fileName) {
      imageSrc = `styles/images/${photo.fileName}`; // старые фото
    }



    photoCard.innerHTML = `
            <div class="photo-image">
        ${
          imageSrc
            ? `<img src="${imageSrc}" 
                    alt="Фото ${pet.name}" 
                    loading="lazy"
                    onerror="this.onerror=null; this.src='styles/images/no-photo.png';">`
            : `<div class="photo-placeholder"><i class="fas fa-${petIcon}"></i></div>`
        }
      </div>

      <div class="photo-info">
        <div class="photo-date">${this._normalizeToDDMMYYYY(photo.date) || 'Дата не указана'}</div>
        <div class="photo-stats">
          <div>Вес: ${photo.weight || '0'} кг</div>
          <div>${pet.type === 'dog' ? 'Рост' : 'Длина'}: ${photo.height || '0'} см</div>
        </div>
        ${photo.description ? `<div class="photo-description">${photo.description}</div>` : ''}
      </div>
    `;

    container.appendChild(photoCard);
  });
}




_clearAllPhotos() {
  
  // Список всех контейнеров фотографий
  const photoContainers = [
    'buddy-photos',
    'lulu-photos', 
    'caramel-photos'
  ];
  
  photoContainers.forEach(containerId => {
    const container = this._container.querySelector(`#${containerId}`);
    if (container) {
      container.innerHTML = '';
    }
  });
}
_handleAddPhoto() {
  try {
    const modal = new ModalComponent('photo');
    
    modal.setOnSubmit(async (formData) => {
      try {
        const petId = parseInt(formData.petId);
        
        // Проверяем, что выбран файл
        const fileInput = document.querySelector('#photoFile');
        let photoData = null;
        
        if (fileInput && fileInput.files.length > 0) {
          const file = fileInput.files[0];
          
          // Читаем файл как Data URL (base64)
          photoData = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
          });
        }
        
        // Создаем объект фото
        const newPhoto = {
          date: this._normalizeToDDMMYYYY(formData.date),
          weight: parseFloat(formData.weight) || 0,
          height: parseInt(formData.height) || 0,
          description: formData.description || '',
          src: photoData || ''
        };
        
        // Добавляем фото через модель
        if (this._model.addPetPhoto) {
          const result = this._model.addPetPhoto(petId, newPhoto);
          
          if (result) {
            // Обновляем отображение
            this._renderPhotoGrowthContent();
            
            // УБРАЛИ УВЕДОМЛЕНИЕ:
            // this._showNotification('Фото успешно добавлено!', 'success');
            
          }
        } else {
        }
      } catch (error) {
        // this._showNotification('Ошибка при добавлении фото', 'error');
      }
    });
    
    modal.render(document.body);
    modal.open();
    this._modals.push(modal);
  } catch (error) {
    // this._showNotification('Не удалось открыть форму добавления фото', 'error');
  }
}
_getPhotoFileName(petId, index) {
  const petNames = {
    1: 'buddy',
    2: 'lulu', 
    3: 'caramel'
  };
  
  const petName = petNames[petId] || 'default';
  
  // Варианты имен файлов (попробуйте разные паттерны)
  const possibleNames = [
    `${petName}-${index + 1}.jpg`,
    `${petName}${index + 1}.jpg`,
    `${petName}.jpg`,
    `${petName}-photo.jpg`,
    'default-pet.jpg'
  ];
  
  // Проверяем, какие файлы существуют (в реальном приложении можно сделать запрос)
  return possibleNames[0]; // Начнем с первого варианта
}

  _readFileAsDataURL(file) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => resolve('');
      reader.readAsDataURL(file);
    });
  }

  /* ===================== ACTION HANDLERS (add feeding/walk/procedure/etc) ===================== */

  _handleAddFeeding() {
    try {
      const modal = new ModalComponent('feeding');
      modal.setOnSubmit((formData) => {
        const petId = parseInt(formData.petId);
        const dateNormalized = this._normalizeToDDMMYYYY(formData.date || formData.time);
        const newActivity = this._model.addActivity({
          ...formData,
          type: 'feeding',
          petId,
          date: dateNormalized,
          description: `${this._getFoodTypeInRussian(formData.foodType)}${formData.amount ? `, ${formData.amount}г` : ''}`
        });
        if (newActivity) {
          this._renderCareLogContent();
          this._updateCalendar();
        }
      });
      modal.render(document.body);
      modal.open();
      this._modals.push(modal);
    } catch (e) {
    }
  }

  _handleAddWalk() {
    try {
      const modal = new ModalComponent('walk');
      modal.setOnSubmit((formData) => {
        const petId = parseInt(formData.petId);
        let formattedTime = '';
        if (formData.time) {
          const date = new Date(formData.time);
          if (!isNaN(date.getTime())) formattedTime = date.toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'});
          else formattedTime = formData.time;
        }
        const dateNormalized = this._normalizeToDDMMYYYY(formData.date || formData.time);
        const newActivity = this._model.addActivity({
          ...formData,
          type: 'walking',
          petId,
          time: formattedTime,
          date: dateNormalized,
          description: `Прогулка: ${formData.duration || ''} мин, ${formData.distance || ''} км`
        });
        if (newActivity) {
          this._showNotification && this._showNotification('Прогулка отмечена!', 'success');
          this._renderCareLogContent();
          this._updateCalendar();
        }
      });
      modal.render(document.body);
      modal.open();
      this._modals.push(modal);
    } catch (e) {
      this._showNotification && this._showNotification('Ошибка при открытии формы прогулки', 'error');
    }
  }

  _handleAddProcedure() {
  try {
    const modal = new ModalComponent('procedure');
    modal.setOnSubmit((formData) => {
      const petId = Number(formData.petId);

      const newReminder = this._model.addReminder({
        petId,
        type: 'procedure',
        title: formData.title,
        description: formData.description,
        date: this._normalizeToDDMMYYYY(formData.date),
        time: formData.time || ''
      });

      if (newReminder) {
        this._renderProceduresList();
        this._updateCalendar();
        this._renderReminders();
      }
    });

    modal.render(document.body);
    modal.open();
    this._modals.push(modal);
  } catch (error) {}
}
 _updateCalendar(forceUpdate = false) {
    try {
      
      // Находим контейнер календаря
      const calendarContainer = this._container.querySelector('#calendar-container');
      if (!calendarContainer) {
        this._renderCalendar();
        return;
      }
      
      // Находим компонент календаря среди компонентов
      const calendarComponent = this._components.find(c => 
        c && c.constructor && c.constructor.name === 'CalendarComponent'
      );
      
      if (calendarComponent) {
        // Если у компонента есть метод update, вызываем его
        if (typeof calendarComponent.update === 'function') {
          calendarComponent.update();
        } 
        // Если есть метод forceUpdate (более агрессивный)
        else if (typeof calendarComponent.forceUpdate === 'function') {
          calendarComponent.forceUpdate();
        }
        // Если нет метода update, полностью перерисовываем
        else {
          calendarContainer.innerHTML = '';
          calendarComponent.render(calendarContainer);
        }
      } else {
        // Если компонент не найден, создаем новый
        this._renderCalendar();
      }
    } catch (error) {
      // В случае ошибки полностью перерисовываем секцию календаря
      this._reRenderCalendarSection();
    }
  }
  _reRenderCalendarSection() {
    try {
      
      // Находим секцию календаря
      const calendarSection = this._container.querySelector('#calendar');
      if (!calendarSection) return;
      
      // Сохраняем контейнер
      const calendarContainer = calendarSection.querySelector('#calendar-container');
      if (!calendarContainer) return;
      
      // Полностью очищаем и перерисовываем
      calendarContainer.innerHTML = '';
      
      // Удаляем старый компонент из массива
      const oldIndex = this._components.findIndex(c => 
        c && c.constructor && c.constructor.name === 'CalendarComponent'
      );
      if (oldIndex !== -1) {
        this._components.splice(oldIndex, 1);
      }
      
      // Создаем новый компонент календаря
      const calendar = new CalendarComponent(this._model);
      calendar.render(calendarContainer);
      this._components.push(calendar);
      
    } catch (error) {
    }
  }



  

  _handleAddVaccination() {
    try {
      const modal = new ModalComponent('vaccination');
      modal.setOnSubmit((formData) => {
        const petId = parseInt(formData.petId);
        const newReminder = this._model.addReminder({
          petId,
          type: 'vaccination',
          title: formData.title || `Вакцинация ${this._getPetName(petId)}`,
          description: formData.description,
          date: this._normalizeToDDMMYYYY(formData.date),
          time: formData.time || ''
        });
        if (newReminder) {
          this._renderReminders();
          this._renderProceduresList();
          this._updateCalendar();
        }
      });
      modal.render(document.body);
      modal.open();
      this._modals.push(modal);
    } catch (e) { console.error(e); }
  }

  _handleAddHygiene() {
    try {
      const modal = new ModalComponent('hygiene');
      modal.setOnSubmit((formData) => {
        const petId = parseInt(formData.petId);
        const newReminder = this._model.addReminder({
          petId,
          type: 'hygiene',
          title: formData.title || `Гигиена ${this._getPetName(petId)}`,
          description: formData.description,
          date: this._normalizeToDDMMYYYY(formData.date),
          time: formData.time || ''
        });
        if (newReminder) {
          this._renderReminders();
          this._renderProceduresList();
          this._updateCalendar();
        }
      });
      modal.render(document.body);
      modal.open();
      this._modals.push(modal);
    } catch (e) { console.error(e); }
  }
_clearPhotoGalleries() {
  
  // Очищаем все контейнеры фотографий
  const containers = ['buddy-photos', 'lulu-photos', 'caramel-photos'];
  containers.forEach(containerId => {
    const container = this._container.querySelector(`#${containerId}`);
    if (container) {
      // Полностью очищаем контейнер
      container.innerHTML = '';
    }
  });
}


 _bindModelEvents() {
    this._model.addObserver('petAdded', () => { 
      this._renderPets(); 
      this._clearPhotoGalleries();
      this._renderPhotoGrowthContent(); 
      this._updateStats(); 
    });
    
    this._model.addObserver('petUpdated', () => { 
      this._renderPets(); 
      this._clearPhotoGalleries();
      this._renderPhotoGrowthContent(); 
      this._updateStats(); 
    });
    
    this._model.addObserver('petDeleted', () => { 
      this._renderPets(); 
      this._clearPhotoGalleries();
      this._updateStats(); 
    });
    
    this._model.addObserver('activityAdded', () => { 
      this._renderCareLogContent(); 
      this._updateCalendar(); 
    });
    
    this._model.addObserver('activityUpdated', () => { 
      this._renderCareLogContent(); 
      this._updateCalendar(); 
    });
    
    this._model.addObserver('activityDeleted', () => { 
      this._renderCareLogContent(); 
      this._updateCalendar(); 
    });
    
    this._model.addObserver('reminderAdded', () => { 
      this._renderCareLogContent(); 
      this._updateCalendar(); 
      this._renderReminders(); 
    });
    
    this._model.addObserver('reminderUpdated', () => { 
      this._renderCareLogContent(); 
      this._updateCalendar(); 
      this._renderReminders(); 
    });
    
    this._model.addObserver('reminderDeleted', () => { 
      this._renderCareLogContent(); 
      this._updateCalendar(); 
      this._renderReminders(); 
    });
    
    this._model.addObserver('photoAdded', () => { 
      this._clearPhotoGalleries();
      this._renderPhotoGrowthContent(); 
    });
  }
_bindGlobalEvents() {
    const addPetButton = this._container.querySelector('#add-pet-button');
    if (addPetButton) addPetButton.addEventListener('click', (e) => { e.preventDefault(); this._handleAddPet(); });

    // Делегированная обработка действий
    this._container.addEventListener('click', (e) => {
      const actionElement = e.target.closest('[data-action]');
      if (!actionElement) return;
      
      const action = actionElement.dataset.action;
      const id = actionElement.dataset.id;
      
      if (!action) return;
      e.preventDefault();
      
      switch(action) {
        case 'feeding':
          this._handleAddFeeding();
          break;
        case 'walk':
          this._handleAddWalk();
          break;
        case 'photo':
          this._handleAddPhoto();
          break;
        case 'procedure':
          this._handleAddProcedure();
          break;
        case 'reminder':
          this._handleAddVaccination();
          break;
        case 'edit-activity':
          this._handleEditActivity(id);
          break;
        case 'edit-reminder':
          this._handleEditReminder(id);
          break;
        case 'delete-activity':
          this._handleDeleteActivity(id);
          break;
        case 'delete-reminder':
          this._handleDeleteReminder(id);
          break;
        default:
          break;
      }
    });

    this._bindNavigation();
  }
 _handleEditActivity(activityId) {
    try {
      const activities = this._model.getActivities() || [];
      const activity = activities.find(a => a.id === parseInt(activityId));
      
      if (!activity) {
        return;
      }

      let modalType = '';
      let modalData = { ...activity };
      
      switch(activity.type) {
        case ActivityTypes.WALKING:
          modalType = 'walk';
          // Преобразуем время для формы, если оно в формате ISO
          if (modalData.time && modalData.time.includes('T')) {
            const timeStr = modalData.time;
            const datePart = timeStr.split('T')[0];
            const timePart = timeStr.split('T')[1].substring(0, 5);
            modalData.date = datePart;
            modalData.time = timePart;
          }
          break;
        case ActivityTypes.FEEDING:
          modalType = 'feeding';
          if (modalData.time && modalData.time.includes('T')) {
            const timeStr = modalData.time;
            const datePart = timeStr.split('T')[0];
            const timePart = timeStr.split('T')[1].substring(0, 5);
            modalData.date = datePart;
            modalData.time = timePart;
          }
          break;
        case ActivityTypes.PROCEDURE:
          modalType = 'procedure';
          break;
        default:
          modalType = 'activity';
      }

      // Преобразуем дату из DD.MM.YYYY в YYYY-MM-DD для input type="date"
      if (modalData.date && modalData.date.includes('.')) {
        const parts = modalData.date.split('.');
        modalData.date = `${parts[2]}-${parts[1]}-${parts[0]}`;
      }

      const modal = new ModalComponent(modalType, modalData);
      
      modal.setOnSubmit((formData) => {
        try {
          // Подготавливаем данные для обновления
          const updatedData = {
            ...activity,
            ...formData,
            petId: parseInt(formData.petId || activity.petId)
          };

          // Форматируем дату
          if (formData.date) {
            if (formData.date.includes('-')) {
              const parts = formData.date.split('-');
              updatedData.date = `${parts[2]}.${parts[1]}.${parts[0]}`;
            } else {
              updatedData.date = this._normalizeToDDMMYYYY(formData.date);
            }
          }

          // Форматируем время (объединяем с датой для ISO строки)
          if (formData.time) {
            if (formData.date) {
              const dateStr = formData.date.includes('-') ? formData.date : 
                             activity.date.includes('.') ? 
                             activity.date.split('.').reverse().join('-') : formData.date;
              updatedData.time = `${dateStr}T${formData.time.padEnd(5, ':00')}`;
            } else {
              updatedData.time = formData.time;
            }
          }

          // Обновляем через модель
          if (this._model.updateActivity) {
            const success = this._model.updateActivity(activity.id, updatedData);
            
            if (success) {
              
              // Обновляем интерфейс
              this._renderCareLogContent();
              this._updateCalendar(true); // Принудительное обновление календаря
              this._renderReminders();
            }
          } else {
            // Fallback: обновляем напрямую в массиве
            const index = activities.findIndex(a => a.id === activity.id);
            if (index !== -1) {
              activities[index] = updatedData;
              
              // Уведомляем об изменении
              this._model._notify('activityUpdated', updatedData);
              
              // Обновляем интерфейс
              this._renderCareLogContent();
              this._updateCalendar(true);
              this._renderReminders();
              
            }
          }
          
        } catch (error) {
        }
      });
      
      modal.render(document.body);
      modal.open();
      this._modals.push(modal);
      
    } catch (error) {
    }
  }

  _handleEditReminder(reminderId) {
    try {
      const reminders = this._model.getReminders() || [];
      const reminder = reminders.find(r => r.id === parseInt(reminderId));
      
      if (!reminder) {
        return;
      }

      let modalType = 'procedure';
      if (reminder.type === 'vaccination') modalType = 'vaccination';
      if (reminder.type === 'hygiene') modalType = 'hygiene';

      // Подготавливаем данные для формы
      const modalData = { ...reminder };
      
      // Преобразуем дату из DD.MM.YYYY в YYYY-MM-DD для input type="date"
      if (modalData.date && modalData.date.includes('.')) {
        const parts = modalData.date.split('.');
        modalData.date = `${parts[2]}-${parts[1]}-${parts[0]}`;
      }

      const modal = new ModalComponent(modalType, modalData);
      
      modal.setOnSubmit((formData) => {
        try {
          const updatedData = {
            ...reminder,
            ...formData,
            petId: parseInt(formData.petId || reminder.petId)
          };

          // Форматируем дату
          if (formData.date) {
            if (formData.date.includes('-')) {
              const parts = formData.date.split('-');
              updatedData.date = `${parts[2]}.${parts[1]}.${parts[0]}`;
            } else {
              updatedData.date = this._normalizeToDDMMYYYY(formData.date);
            }
          }

          // Обновляем через модель
          if (this._model.updateReminder) {
            const success = this._model.updateReminder(reminder.id, updatedData);
            
            if (success) {
              
              // Обновляем интерфейс
              this._renderCareLogContent();
              this._updateCalendar(true);
              this._renderReminders();
            }
          } else {
            // Fallback
            const index = reminders.findIndex(r => r.id === reminder.id);
            if (index !== -1) {
              reminders[index] = updatedData;
              
              // Уведомляем об изменении
              this._model._notify('reminderUpdated', updatedData);
              
              // Обновляем интерфейс
              this._renderCareLogContent();
              this._updateCalendar(true);
              this._renderReminders();
              
            }
          }
          
        } catch (error) {
        }
      });
      
      modal.render(document.body);
      modal.open();
      this._modals.push(modal);
      
    } catch (error) {
    }
  }

  _handleDeleteActivity(activityId) {
    try {
      if (!confirm('Вы уверены, что хотите удалить эту активность?')) {
        return;
      }

      const activities = this._model.getActivities() || [];
      const index = activities.findIndex(a => a.id === parseInt(activityId));
      
      if (index !== -1) {
        const deletedActivity = activities.splice(index, 1)[0];
        
        // Уведомляем об удалении
        this._model._notify('activityDeleted', deletedActivity);
        
        // Обновляем отображение
        this._renderCareLogContent();
        this._updateCalendar();
        
      }
      
    } catch (error) {
    }
  }

  _handleDeleteReminder(reminderId) {
    try {
      if (!confirm('Вы уверены, что хотите удалить это напоминание?')) {
        return;
      }

      const reminders = this._model.getReminders() || [];
      const index = reminders.findIndex(r => r.id === parseInt(reminderId));
      
      if (index !== -1) {
        const deletedReminder = reminders.splice(index, 1)[0];
        
        // Уведомляем об удалении
        this._model._notify('reminderDeleted', deletedReminder);
        
        // Обновляем отображение
        this._renderCareLogContent();
        this._updateCalendar();
        this._renderReminders();
        
      }
      
    } catch (error) {
    }
  }

  _bindNavigation() {
    const navLinks = this._container.querySelectorAll('.nav-item');
    navLinks.forEach(link => link.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = link.getAttribute('href').substring(1);
      this._scrollToSection(targetId);
    }));
    const footerLinks = this._container.querySelectorAll('.footer-link');
    footerLinks.forEach(link => link.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = link.getAttribute('href').substring(1);
      this._scrollToSection(targetId);
    }));
  }

  _scrollToSection(sectionId) {
    const section = this._container.querySelector(`#${sectionId}`);
    if (section) section.scrollIntoView({ behavior: 'smooth' });
  }

  /* ===================== SMALL HANDLERS: edit/delete/add pet ===================== */

  _handleEditPet(pet) {
    try {
      const modal = new ModalComponent('edit', pet);
      modal.setOnSubmit((formData) => {
        const success = this._model.updatePet(pet.id, formData);
        if (success) {
          this._renderPets();
          this._renderPhotoGrowthContent();
          this._updateStats();
        }
      });
      modal.render(document.body);
      modal.open();
      this._modals.push(modal);
    } catch (e) { }
  }

  _handleDeletePet(pet) {
    try {
      const modal = new ModalComponent('delete', pet);
      modal.setOnConfirm(() => {
        const success = this._model.deletePet(pet.id);
        if (success) { this._renderPets(); this._updateStats(); }
      });
      modal.render(document.body);
      modal.open();
      this._modals.push(modal);
    } catch (e) {  }
  }

  _handleAddPet() {
    try {
      const modal = new ModalComponent('add');
      modal.setOnSubmit((formData) => {
        if (!formData.name || !formData.type) {
          this._showNotification && this._showNotification('Заполните обязательные поля: имя и тип животного', 'error');
          return;
        }
        const newPet = this._model.addPet(formData);
        if (newPet) { this._renderPets(); this._renderPhotoGrowthContent(); this._updateStats(); }
      });
      modal.render(document.body);
      modal.open();
      this._modals.push(modal);
    } catch (e) {  }
  }

  /* ===================== UTILITIES: grouping / names / stats ===================== */

  _groupActivitiesByDay(activities) {
    const grouped = {};
    activities.forEach(activity => {
      const date = this._normalizeToDDMMYYYY(activity.date) || activity.date || 'Неизвестная дата';
      if (!grouped[date]) grouped[date] = [];
      grouped[date].push(activity);
    });
    return grouped;
  }

  _getDayOfWeek(dateStr) {
    const days = ['Воскресенье','Понедельник','Вторник','Среда','Четверг','Пятница','Суббота'];
    const d = this._ddmmyyyyToDate(this._normalizeToDDMMYYYY(dateStr));
    if (!d) return '';
    return days[d.getDay()];
  }

  _getPetSlug(petId) {
  const slugs = {
    1: 'buddy',
    2: 'lulu', 
    3: 'caramel'
  };
  return slugs[petId] || `pet-${petId}`;
}

  _getPetName(petId) {
  // Преобразуем ID к числу если это строка
  const id = typeof petId === 'string' ? parseInt(petId) : petId;
  
  // Получаем питомца из модели
  const pet = this._model.getPetById ? this._model.getPetById(id) : null;
  
  // Возвращаем имя или "Питомец" если не найдено
  return pet ? pet.name : 'Питомец';
}

  _getFoodTypeInRussian(foodType) {
    const foodTypes = { 'dry':'Сухой корм', 'wet':'Влажный корм', 'natural':'Натуральная пища' };
    return foodTypes[foodType] || foodType || 'Кормление';
  }

  _showNotification(message, type = 'info', timeout = 3000) {
    if (!document) return;
    try {
      const notif = document.createElement('div');
      notif.className = `notification notification-${type}`;
      notif.innerHTML = `<div class="notification-content"><div>${message}</div></div>`;
      document.body.appendChild(notif);
      setTimeout(() => { notif.remove(); }, timeout);
    } catch (e) { console.log(type.toUpperCase(), message); }
  }

  _updateStats() {
    const statsComp = this._components.find(c => c && c.constructor && c.constructor.name === 'StatsComponent');
    if (statsComp && typeof statsComp.update === 'function') {
      try { statsComp.update(); } catch (e) { /* noop */ }
    }
  }

  /* ===================== CURRENT WEEK HELPERS ===================== */

  _getCurrentWeekRange() {
    const now = new Date();
    const day = now.getDay();
    const diff = (day === 0 ? -6 : 1) - day;
    const monday = new Date(now);
    monday.setDate(now.getDate() + diff);
    monday.setHours(0,0,0,0);
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    sunday.setHours(23,59,59,999);
    return { monday, sunday };
  }

  _isInCurrentWeek(dateStr) {
    if (!dateStr) return false;
    const d = this._ddmmyyyyToDate(this._normalizeToDDMMYYYY(dateStr));
    if (!d) return false;
    const { monday, sunday } = this._getCurrentWeekRange();
    return d >= monday && d <= sunday;
  }

  /* ===================== CALENDAR WIDGET (sidebar) ===================== */

  
}
  


export default PetTrackerPresenter;
