import { PetCardComponent } from '../view/PetCardComponent.js';
import { ModalComponent } from '../view/ModalComponent.js';
import { StatsComponent } from '../view/StatsComponent.js';
import { CalendarComponent } from '../view/CalendarComponent.js';
import { PhotoGrowthComponent } from '../view/PhotoGrowthComponent.js';
import { apiService } from '../services/ApiService.js'; 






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
  

    // Работа с напоминаниями
    const getRemindersMethod = this._model.getReminders && typeof this._model.getReminders === 'function';
    if (getRemindersMethod) {
     const reminders = this._model.getUpcomingProcedures(7);
      if (!reminders || reminders.length === 0) {
        this._addDemoEvents();
      } else {
        this._cleanupAndSeedVetReminders();
      }
    } else {
      console.warn('⚠ Метод getReminders не найден, добавляем демо-данные');
      this._addDemoEvents();
    }

          /// 1. СНАЧАЛА подписываемся на события
      this._bindModelEvents();

      // 2. Теперь рендер общего UI
      this._renderHeader();
      this._renderPetsSection();
      this._renderRemindersSection();
      this._renderStats();
      this._renderCareLog();

      // 3. Создаём PhotoGrowthComponent после подписок
      this._photoGrowthComponent = new PhotoGrowthComponent(this._model);
      this._container.appendChild(this._photoGrowthComponent.getElement());
      if (typeof this._photoGrowthComponent._afterRender === 'function') {
        this._photoGrowthComponent._afterRender();
      }

      // 4. Остальные части
      this._renderCalendar();
      this._renderFooter();

      // 5. Глобальные события в конце
      this._bindGlobalEvents();
    

}


_showError(message) {
  const errorHtml = `
    <div style="text-align:center; padding:40px; color:var(--error-red);">
      <h2>${message}</h2>
      <p>Проверьте подключение к интернету</p>
      <button onclick="location.reload()" style="padding:10px 20px; margin-top:20px;">
        Обновить страницу
      </button>
    </div>
  `;
  this._container.innerHTML = errorHtml;
}

  /* ===================== DEMO / SEED ===================== */

_addDemoEvents() {
  try {

    const existingActivities = this._model.getActivities ? this._model.getActivities() : [];
    const existingReminders = this._model.getReminders ? this._model.getReminders() : [];
    
    
    

    if (existingActivities.length < 5) {

      
      const today = this._formatDate(new Date());
      const tomorrow = this._formatDate(this._getDateOffset(1));
      const dayAfterTomorrow = this._formatDate(this._getDateOffset(2));
      
      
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
      const reminders = this._model.getUpcomingProcedures(7);

      // удаляем старые ветвизиты (до сегодня)
      const filtered = reminders.filter(r => {
        if (!r.type) return true;
        if (!['vet','vaccination','hygiene','procedure'].includes(r.type)) return true;
        const d = this._ddmmyyyyToDate(r.date);
        if (!d) return true;
        return d >= today;
      });
      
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
  _isWithinNextWeek(dateStr) {
  if (!dateStr) return false;

  const [day, month, year] = dateStr.split('.').map(Number);
  const reminderDate = new Date(year, month - 1, day);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const weekLater = new Date();
  weekLater.setDate(today.getDate() + 7);
  weekLater.setHours(23, 59, 59, 999);

  return reminderDate >= today && reminderDate <= weekLater;
}

_renderReminders() {
  const remindersGrid = this._container.querySelector('#reminders-grid');
  if (!remindersGrid) return;

  // Получаем ВСЕ процедуры и напоминания
  const allActivities = this._model.getActivities ? this._model.getActivities() : [];
  const allReminders = this._model.getReminders ? this._model.getReminders() : [];
  
  // Объединяем и фильтруем по дате
  const allProcedures = [
    ...allActivities.filter(a => a.type === 'procedure' || a.type === 'vaccination'),
    ...allReminders.filter(r => 
      ['vet', 'vaccination', 'hygiene', 'procedure', 'medical', 'health', 'grooming']
      .includes(r.type)
    )
  ];
  
  // Фильтруем по дате (ближайшие 7 дней)
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const weekLater = new Date();
  weekLater.setDate(today.getDate() + 7);
  weekLater.setHours(23, 59, 59, 999);
  
  const upcoming = allProcedures.filter(item => {
    const date = item.date || item.scheduledDate;
    const normalizedDate = this._normalizeToDDMMYYYY(date);
    const itemDate = this._ddmmyyyyToDate(normalizedDate);
    
    if (!itemDate) return false;
    
    return itemDate >= today && itemDate <= weekLater;
  });
  if (upcoming.length === 0) {
    remindersGrid.innerHTML = `<div style="text-align:center;padding:20px"><p>Нет активных напоминаний на ближайшую неделю</p></div>`;
    return;
  }

  // Сортируем по дате
  const sorted = upcoming.slice().sort((a, b) => {
    const da = this._ddmmyyyyToDate(this._normalizeToDDMMYYYY(a.date)) || new Date(0);
    const db = this._ddmmyyyyToDate(this._normalizeToDDMMYYYY(b.date)) || new Date(0);
    return da - db;
  });

  remindersGrid.innerHTML = sorted.map(reminder => {
    const petName = this._getPetName(reminder.petId);

    return `
      <div class="reminder-card">
        <div class="reminder-icon">
          <i class="fas fa-notes-medical"></i>
        </div>
        <div class="reminder-content">
          <h3>${reminder.title}</h3>
          <p>${petName}</p>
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
  
  // Получаем ВСЕХ существующих питомцев
  const existingPetIds = new Set(this._model.getPets().map(p => String(p.id)));
  
  // Фильтруем активности: только feeding, текущая неделя и существующие питомцы
  const feedingActivities = (this._model.getActivities() || []).filter(a => 
    a.type === ActivityTypes.FEEDING && 
    this._isInCurrentWeek(a.date) &&
    existingPetIds.has(String(a.petId)) // ВАЖНО: только существующие питомцы
  );
  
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
  
  // Получаем ВСЕХ существующих питомцев
  const existingPetIds = new Set(this._model.getPets().map(p => String(p.id)));
  
  const walkingActivities = (this._model.getActivities() || []).filter(a => 
    a.type === ActivityTypes.WALKING && 
    this._isInCurrentWeek(a.date) &&
    existingPetIds.has(String(a.petId)) // ВАЖНО: только существующие питомцы
  );
  
  if (walkingActivities.length === 0) {
    container.innerHTML = `<div class="empty-day"><p>Нет записей о прогулках за текущую неделю</p></div>`;
    return;
  }
  
  const activitiesByDay = this._groupActivitiesByDay(walkingActivities);
  
  // СОРТИРУЕМ дни недели в правильном порядке (понедельник-воскресенье)
  const sortedDays = this._sortDaysByWeekOrder(Object.entries(activitiesByDay));
  
  container.innerHTML = sortedDays.map(([date, activities]) => `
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
_cleanupAfterPetDeletion(petId) {
  try {
    // Удаляем все активности этого питомца из журнала ухода
    const activitiesToRemove = this._model.getActivities(petId);
    
    if (activitiesToRemove && activitiesToRemove.length > 0) {
      // Удаляем каждую активность через модель
      activitiesToRemove.forEach(activity => {
        this._model.activities = this._model.activities.filter(
          a => String(a.petId) !== String(petId)
        );
      });
    }
    
    // Также удаляем все напоминания этого питомца
    if (this._model.getReminders) {
      const reminders = this._model.getReminders() || [];
      const petReminders = reminders.filter(r => String(r.petId) === String(petId));
      
      petReminders.forEach(reminder => {
        if (this._model.deleteReminder) {
          this._model.deleteReminder(reminder.id);
        }
      });
    }
    
    console.log(`🧹 Очищены все записи питомца ${petId} из UI`);
  } catch (error) {
    console.error('Ошибка при очистке данных питомца:', error);
  }
}
// Добавьте этот вспомогательный метод для сортировки дней
_sortDaysByWeekOrder(daysArray) {
  // Дни недели в правильном порядке (0=воскресенье, 1=понедельник, ...)
  // Но нам нужен понедельник-воскресенье
  const dayOrder = [1, 2, 3, 4, 5, 6, 0]; // Пн, Вт, Ср, Чт, Пт, Сб, Вс
  
  return daysArray.sort((a, b) => {
    const dateA = this._ddmmyyyyToDate(a[0]);
    const dateB = this._ddmmyyyyToDate(b[0]);
    
    if (!dateA || !dateB) return 0;
    
    const dayOfWeekA = dateA.getDay(); // 0=воскресенье, 1=понедельник, ...
    const dayOfWeekB = dateB.getDay();
    
    // Сортируем по порядку дней недели
    return dayOrder.indexOf(dayOfWeekA) - dayOrder.indexOf(dayOfWeekB);
  });
}
_renderProceduresList() {
  const container = this._container.querySelector('#procedures-list');
  if (!container) return;
  
  const allProcedures = [
    ...(this._model.getActivities() || []).filter(a => a.type === ActivityTypes.PROCEDURE),
    ...(this._model.getReminders() || []).filter(r =>
      ['vet', 'vaccination', 'hygiene', 'procedure', 'medical', 'health', 'grooming'].includes(r.type)
    )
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
          const isReminder = item.id && item.id >= 200;
          const itemId = item.id;
          const itemType = isReminder ? 'reminder' : 'activity';

          return `
              <div class="care-activity" data-${itemType}-id="${itemId}">
                <div class="activity-icon">${this._getProcedureIcon(item.type)}</div>
                <div class="activity-content">
                  
                  <div class="activity-title">${item.title || 'Процедура'}</div>
                  
                  <div class="activity-details">
                    ${item.description || ''}
                  </div>

                  ${item.time ? `<div class="activity-time"> ${item.time}</div>` : ''}

                  <span class="activity-pet">${this._getPetName(item.petId)}</span>

                  <div class="activity-actions">
                    <button class="edit-activity-btn" 
                            data-action="${isReminder ? 'edit-reminder' : 'edit-activity'}" 
                            data-id="${itemId}">
                      <i class="fas fa-edit"></i>
                    </button>
                    <button class="delete-activity-btn" 
                            data-action="${isReminder ? 'delete-reminder' : 'delete-activity'}" 
                            data-id="${itemId}">
                      <i class="fas fa-trash"></i>
                    </button>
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
_handleAddFeeding() {
  try {
    const modal = new ModalComponent('feeding', null, this._model);
    
    modal.setOnSubmit(async (formData) => {
      if (!formData.petId) {
        alert('Выберите питомца');
        return;
      }
      
      const petId = parseInt(formData.petId);
      const dateNormalized = this._normalizeToDDMMYYYY(formData.date || new Date());
      
      const newActivity = {
        type: 'feeding',
        petId: petId,
        date: dateNormalized,
        time: formData.time || '',
        foodType: formData.foodType,
        amount: formData.amount ? parseFloat(formData.amount) : null,
        description: formData.description || '',
        status: 'completed'
      };
      
      console.log('📝 Создаем новое кормление:', newActivity);
      
      try {
        const addedActivity = await this._model.addActivity(newActivity);
        
        
        if (!addedActivity || !addedActivity.id) {
          console.error('❌ Активность добавлена без ID!');
          alert('Ошибка: активность не получила ID');
          return;
        }
        
        // 🔴 ВАЖНОЕ ИСПРАВЛЕНИЕ: вызываем принудительное обновление всех компонентов
        setTimeout(() => {
          this._renderCareLogContent();  // Обновляем журнал
          this._renderReminders();        // Обновляем напоминания (даже если это не процедура!)
          this._updateCalendar();         // Обновляем календарь
          this._updateStats();            // Обновляем статистику
          
          
        }, 100);
        
        modal.close();
        
      } catch (error) {
        console.error('❌ Ошибка при добавлении кормления:', error);
        this._showNotification('Ошибка при добавлении кормления', 'error');
      }
    });
    
    modal.render(document.body);
    modal.open();
    this._modals.push(modal);
  } catch (e) {
    console.error('❌ Ошибка при открытии формы кормления:', e);
  }
}
_handleAddWalk() {
  try {
    const modal = new ModalComponent('walk', null, this._model);

    modal.setOnSubmit(async (formData) => {
     
      
      if (!formData.petId) {
        alert("Выберите питомца");
        return;
      }

      const petId = parseInt(formData.petId);


      const newActivity = {
        type: "walking",
        petId,
        date: this._normalizeToDDMMYYYY(formData.date),
        time: formData.time || "",
        duration: formData.duration ? Number(formData.duration) : null,
        distance: formData.distance ? Number(formData.distance) : null,
        title: formData.title || "Прогулка", // Добавляем title
        description: formData.description || "",
        status: "completed"
      };

      console.log('📦 Создаем активность:', newActivity); // И ЭТУ СТРОКУ

      const added = await this._model.addActivity(newActivity);

      if (!added || !added.id) {
        alert("Ошибка: активность не получила ID!");
        return;
      }

      this._renderCareLogContent();
      this._updateCalendar();
      
     
    });

    modal.render(document.body);
    modal.open();
  } catch (e) {
    console.error(e);
  }
}_handleAddProcedure() {
  try {
    const modal = new ModalComponent('procedure', null, this._model);

    modal.setOnSubmit(async (formData) => {
      if (!formData.petId) {
        alert("Выберите питомца");
        return;
      }

      const newActivity = {
        type: "procedure",
        petId: String(formData.petId),
        title: formData.title,
        description: formData.description || "",
        date: this._normalizeToDDMMYYYY(formData.date),
        time: formData.time || "",
        status: "completed"
      };

      // Добавляем активность
      const added = await this._model.addActivity(newActivity);

      if (added) {
        modal.close();
        
        // 🔥 ОБНОВЛЯЕМ НАПОМИНАНИЯ СРАЗУ
        this._forceUpdateReminders();
        
        // Обновляем остальное
        this._renderCareLogContent();
        this._updateCalendar();
        this._updateStats();
      }
    });

    modal.render(document.body);
    modal.open();
  } catch (e) {
    console.error(e);
  }
}
_forceUpdateReminders() {
  try {
    console.log('🔁 Принудительное обновление напоминаний...');
    
    // 1. Обновляем раздел напоминаний
    this._renderReminders();
    
    // 2. Также обновляем журнал ухода (вкладка процедур)
    const proceduresContainer = this._container.querySelector('#procedures-list');
    if (proceduresContainer) {
      this._renderProceduresList();
    }
    
    console.log('✅ Напоминания обновлены');
  } catch (error) {
    console.error('❌ Ошибка при обновлении напоминаний:', error);
  }
}
_handleAddPhoto() {
  try {
    const modal = new ModalComponent('photo', null, this._model);

    modal.setOnSubmit(async (formData) => {
      try {
        const petId = parseInt(formData.petId);
        const pet = await this._model.getPetById(petId);
        if (!pet) return;
        const formatDateDDMMYYYY = (isoDate) => {
          const d = new Date(isoDate);
          const day = String(d.getDate()).padStart(2, '0');
          const month = String(d.getMonth() + 1).padStart(2, '0');
          const year = d.getFullYear();
          return `${day}.${month}.${year}`;
        };
        // Формируем объект фото с локальным путем
        const newPhoto = {
          id: Date.now(), // уникальный id
          fileName: formData.photoFile.name,
          src: `styles/images/${formData.photoFile.name}`, // локальный путь для отображения
          date: formatDateDDMMYYYY(formData.date), // форматируем дату
          weight: formData.weight,
          height: formData.height,
          description: formData.description || ''
        };

        // Добавляем фото к массиву питомца
        if (!pet.photos) pet.photos = [];
        pet.photos.push(newPhoto);

        // Обновляем питомца на сервере
        await this._model.updatePet(petId, pet);



       


        
      } catch (error) {
        console.error('Ошибка при добавлении фото:', error);
       
      }
    });

    modal.render(document.body);
    modal.open();
    this._modals.push(modal);
  } catch (error) {
    console.error('Ошибка при открытии формы фото:', error);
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
    const modal = new ModalComponent('vaccination', null, this._model);

    modal.setOnSubmit(async (formData) => {
      if (!formData.petId) {
        alert("Выберите питомца");
        return;
      }

      const petId = parseInt(formData.petId);


      const newActivity = {
        type: "vaccination",
        petId,
        title: formData.title || "Вакцинация",
        description: formData.description || "",
        date: this._normalizeToDDMMYYYY(formData.date),
        time: formData.time || "",
        status: "completed"
      };

      await this._model.addActivity(newActivity);

      this._renderCareLogContent();
      this._updateCalendar();
    });

    modal.render(document.body);
    modal.open();
  } catch (e) {
    console.error(e);
  }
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
_updateAllComponents() {
  try {
    // Обновляем все компоненты, которые зависят от данных питомцев:
    this._renderPets();             // Карточки питомцев
    this._renderCareLogContent();   // Журнал ухода
    this._renderReminders();        // Напоминания
    this._reRenderCalendarSection(); // Календарь
    this._updateStats();            // Статистика
    
    // Обновляем компонент фотографий
    if (this._photoGrowthComponent && this._photoGrowthComponent.updatePets) {
      this._photoGrowthComponent.updatePets();
    }
    
  } catch (error) {
    console.error('Ошибка при обновлении компонентов:', error);
  }
}


 _bindModelEvents() {
  this._model.addObserver('petAdded', () => { 
    this._renderPets(); 
    if (this._photoGrowthComponent) this._photoGrowthComponent.refreshWithoutResetting();
    this._updateStats(); 
  });

  this._model.addObserver('petUpdated', (updatedPet) => { 
    this._renderPets(); 
    if (this._photoGrowthComponent) this._photoGrowthComponent.refreshWithoutResetting();
    this._updateStats();
 
    this._renderCareLogContent();  // Журнал ухода
    this._renderReminders();       // Напоминания
    
    // Если есть календарь, обновляем его
    const calendarSection = this._container.querySelector('#calendar');
    if (calendarSection) {
      this._reRenderCalendarSection();
    }
  });

  this._model.addObserver('petDeleted', (deletedPetId) => { 
  console.log(`🔄 Обновляем UI после удаления питомца ${deletedPetId}`);
  this._renderPets(); 
  this._renderCareLogContent(); // Это обновит журнал ухода
  this._renderReminders(); // Это обновит напоминания
  this._updateStats(); 
  
  // Принудительно обновляем календарь
  setTimeout(() => {
    this._reRenderCalendarSection();
  }, 50);
  
  if (this._photoGrowthComponent) {
    this._photoGrowthComponent.refreshWithoutResetting();
  }
});

    
    this._model.addObserver('activityAdded', (newActivity) => { 
    this._renderCareLogContent(); 
    
    // ОСОБО ВАЖНО: если это процедура, обновляем напоминания
    if (newActivity.type === 'procedure' || newActivity.type === 'vaccination') {
      
        this._renderReminders(); 
     
    }
    
    this._updateCalendar(); 
  });
    
    this._model.addObserver('activityUpdated', () => { 
      this._renderCareLogContent(); 
      if (updatedActivity.type === 'procedure' || updatedActivity.type === 'vaccination') {
      this._renderReminders(); // 🔥 УБИРАЕМ setTimeout - обновляем СРАЗУ
    }
      this._updateCalendar(); 
    });
    
    this._model.addObserver('activityDeleted', () => { 
      this._renderCareLogContent(); 
    
    // Если удалена процедура, обновляем напоминания СРАЗУ
    if (deletedActivity.type === 'procedure' || deletedActivity.type === 'vaccination') {
      this._renderReminders(); // 🔥 УБИРАЕМ setTimeout - обновляем СРАЗУ
    }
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
      this._model.addObserver("dataLoaded", () => {
        if (this._photoGrowthComponent) {
            this._photoGrowthComponent.updatePets();
        }
    });


    
    
    this._model.addObserver('photoAdded', (photoData) => { 
      if (this._photoGrowthComponent) {
        // Передаем информацию о том, для какого питомца добавлено фото
        this._photoGrowthComponent.handlePhotoAdded(photoData);
      }
    });

  }_bindGlobalEvents() {
  // 1. Обработчик для кнопки добавления питомца
  const addPetButton = this._container.querySelector('#add-pet-button');
  if (addPetButton) {
    addPetButton.addEventListener('click', (e) => {
      e.preventDefault();
      this._handleAddPet();
    });
  }


  // 2. ОДИН обработчик для ВСЕХ действий
  document.addEventListener('click', (e) => {

    const target = e.target;
    
    // Ищем элемент с data-action
    const actionElement = target.closest('[data-action]');
    if (!actionElement) {
      // Если нет data-action, проверяем специальные классы
      if (target.classList.contains('add-pet-btn') || 
          target.closest('.add-pet-btn')) {
        const btn = target.classList.contains('add-pet-btn') ? target : target.closest('.add-pet-btn');
        let action = btn.dataset.action;
        
        // Если нет data-action, определяем по тексту
        if (!action) {
          if (btn.textContent.includes('кормление')) action = 'feeding';
          else if (btn.textContent.includes('прогулку')) action = 'walk';
          else if (btn.textContent.includes('процедуру')) action = 'procedure';
          else if (btn.textContent.includes('фото')) action = 'photo';
          else return; // Неизвестная кнопка
        }
        
        e.preventDefault();
        e.stopPropagation();
        
        switch (action) {
          case 'feeding': this._handleAddFeeding(); break;
          case 'walk': this._handleAddWalk(); break;
          case 'procedure': this._handleAddProcedure(); break;
          case 'photo': this._handleAddPhoto(); break;
        }
        return;
      }
      return; // Не нашли элемент для обработки
    }
    
    // Если нашли элемент с data-action
    const action = actionElement.dataset.action;
    const id = actionElement.dataset.id;
    
    if (!action) return;
    
    e.preventDefault();
    e.stopPropagation();
    
    // Обработка действий
    switch (action) {
      case 'feeding':
        this._handleAddFeeding();
        break;
      case 'walk':
        this._handleAddWalk();
        break;
      case 'procedure':
        this._handleAddProcedure();
        break;
      case 'vaccination':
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
        console.warn(`Неизвестное действие: ${action}`);
        break;
    }
  });

  // 3. Обработка переключения табов
  this._container.addEventListener('change', (e) => {
    if (e.target.name === 'care-tabs' || e.target.classList.contains('tab')) {
      setTimeout(() => {
        this._renderCareLogContent();
      }, 50);
    }
  });

  // 4. Обработка навигации
  this._bindNavigation();
}_handleEditActivity(activityId) {
  try {
    const activities = this._model.getActivities();
    const activity = activities.find(a => String(a.id) === String(activityId));

    if (!activity) return;

    let modalType = activity.type; 
    if (activity.type === 'walking') modalType = 'walk'; 

    const modal = new ModalComponent(modalType, activity, this._model);

    modal.setOnSubmit(async (formData) => {
      const updated = {
        ...activity,
        ...formData,
        date: this._normalizeToDDMMYYYY(formData.date)
      };

      console.log('✏️ Редактируем активность:', { old: activity, updated: updated });

      await this._model.updateActivity(activity.id, updated);

      modal.close();
      
      // 🔴 ОБНОВЛЯЕМ ВСЁ НЕМЕДЛЕННО
      setTimeout(() => {
        console.log('🔄 Обновляем UI после редактирования активности');
        
        this._renderCareLogContent();  // Журнал ухода
        
        // 🔴 ВАЖНО: обновляем напоминания для ЛЮБОЙ активности
        this._renderReminders(); 
        
        // Обновляем календарь
        if (typeof this._updateCalendar === 'function') {
          try {
            this._updateCalendar(true);
          } catch(e) {
            console.error('Ошибка обновления календаря:', e);
          }
        }
        
        // Обновляем статистику
        this._updateStats();
        
        // Показываем уведомление
        this._showNotification('Активность обновлена!', 'success');
      }, 100);
    });

    modal.render(document.body);
    modal.open();
  } catch (e) {
    console.error('Ошибка при редактировании активности:', e);
    this._showNotification('Ошибка при редактировании', 'error');
  }
}



_refreshUI() {
  // Этот метод вызывает перерисовку всех ключевых блоков
  this._renderCareLogContent(); // Лог заботы
  this._updateCalendar(true);    // Календарь
  this._renderReminders();       // Напоминания (ВАЖНО!)
  this._updateStats();           // Статистика
  
  if (this._photoGrowthComponent) {
    this._photoGrowthComponent.refreshWithoutResetting();
  }
}

_fullUpdate() {
  this._renderCareLogContent();
  this._renderReminders(); // Это обновит блок "Ближайшие визиты"
  this._updateCalendar(true);
  this._updateStats();
  
  if (this._photoGrowthComponent) {
    this._photoGrowthComponent.refreshWithoutResetting();
  }
}

_handleEditReminder(reminderId) {
  try {
    const reminders = this._model.getReminders() || [];
    const reminder = reminders.find(r => r.id === parseInt(reminderId));

    if (!reminder) {
      this._showNotification('Напоминание не найдено', 'error');
      return;
    }

    let modalType = 'procedure';
    if (reminder.type === 'vaccination') modalType = 'vaccination';
    if (reminder.type === 'hygiene') modalType = 'hygiene';

    const modalData = { ...reminder };
    if (modalData.date && modalData.date.includes('.')) {
      const parts = modalData.date.split('.');
      modalData.date = `${parts[2]}-${parts[1]}-${parts[0]}`;
    }

    const modal = new ModalComponent(modalType, modalData, this._model);

    modal.setOnSubmit((formData) => {
      try {
        const updatedData = {
          ...reminder,
          ...formData,
          petId: parseInt(formData.petId || reminder.petId)
        };

        if (formData.date) {
          if (formData.date.includes('-')) {
            const parts = formData.date.split('-');
            updatedData.date = `${parts[2]}.${parts[1]}.${parts[0]}`;
          } else {
            updatedData.date = this._normalizeToDDMMYYYY(formData.date);
          }
        }

        console.log('✏️ Редактируем напоминание:', { old: reminder, updated: updatedData });

        let success = false;
        
        if (this._model.updateReminder) {
          success = this._model.updateReminder(reminder.id, updatedData);
        } else {
          // Fallback
          const index = reminders.findIndex(r => r.id === reminder.id);
          if (index !== -1) {
            reminders[index] = updatedData;
            this._model._notify('reminderUpdated', updatedData);
            success = true;
          }
        }

        if (success) {
          modal.close();
          
          // 🔥 УБИРАЕМ setTimeout - обновляем СРАЗУ
          console.log('🔄 Обновляем UI после редактирования напоминания');
          
          // 1. ОБНОВЛЯЕМ НАПОМИНАНИЯ ПЕРВЫМ ДЕЛОМ
          this._renderReminders();
          
          // 2. Обновляем журнал ухода
          this._renderCareLogContent();
          
          // 3. Обновляем календарь
          if (typeof this._updateCalendar === 'function') {
            try {
              this._updateCalendar(true);
            } catch(e) {
              console.error('Ошибка обновления календаря:', e);
            }
          }
          
          // 4. Показываем уведомление
          this._showNotification('Напоминание обновлено!', 'success');
        } else {
          this._showNotification('Не удалось обновить напоминание', 'error');
        }
      } catch (error) {
        console.error('Ошибка при редактировании напоминания:', error);
        this._showNotification('Ошибка при редактировании', 'error');
      }
    });

    modal.render(document.body);
    modal.open();
    this._modals.push(modal);

  } catch (error) {
    console.error('Ошибка при открытии формы редактирования напоминания:', error);
    this._showNotification('Ошибка при открытии формы', 'error');
  }
}async _handleDeleteActivity(activityIdNum) {
  if (!confirm('Вы уверены, что хотите удалить эту активность?')) return;

  try {
    const activityId = String(activityIdNum);
    
    // Получаем активность перед удалением, чтобы знать её тип
    const activities = this._model.getActivities();
    const activity = activities.find(a => String(a.id) === activityId);
    
    if (!activity) {
      console.log('❌ Активность не найдена');
      return;
    }
    
    const wasProcedure = activity.type === 'procedure' || activity.type === 'vaccination';
    console.log('🗑️ Удаляем активность:', { id: activityId, type: activity.type, title: activity.title });

    const success = await this._model.deleteActivity(activityId);
    
    if (success) {
      // ОБНОВЛЯЕМ UI НЕМЕДЛЕННО, без setTimeout
      console.log('🔄 Обновляем UI после удаления активности');
      
      // 1. Обновляем журнал ухода
      this._renderCareLogContent();
      
      // 2. ОСОБО ВАЖНО: если это была процедура - обновляем напоминания
      if (wasProcedure) {
        console.log('📋 Удалена процедура - обновляем напоминания НЕМЕДЛЕННО');
        this._renderReminders(); // 🔥 ВАЖНО: обновляем СРАЗУ!
      }
      
      // 3. Обновляем календарь
      if (typeof this._updateCalendar === 'function') {
        try {
          this._updateCalendar(true);
        } catch(e) {
          console.error('Ошибка обновления календаря:', e);
        }
      }
      
      // 4. Обновляем статистику
      this._updateStats();
      
      // 5. Показываем уведомление
      
    } else {
      
      
    }
  } catch (error) {
    
    
  }
}
_handleDeleteReminder(reminderId) {
  const reminderIdNum = parseInt(reminderId);
  
  if (!confirm('Вы уверены, что хотите удалить это напоминание?')) {
    return;
  }
  
  console.log('🗑️ Удаляем напоминание ID:', reminderIdNum);
  
  try {
    let success = false;
    
    if (this._model.deleteReminder) {
      success = this._model.deleteReminder(reminderIdNum);
    } else {
      // Fallback
      const reminders = this._model.getReminders() || [];
      const index = reminders.findIndex(r => r.id === reminderIdNum);
      if (index !== -1) {
        const deleted = reminders.splice(index, 1)[0];
        this._model._notify('reminderDeleted', deleted);
        success = true;
      }
    }
    
    if (success) {
      console.log('✅ Напоминание удалено');
      
      // 🔥 УБИРАЕМ setTimeout - обновляем СРАЗУ
      console.log('🔄 Обновляем UI после удаления напоминания');
      
      // 1. ОБНОВЛЯЕМ НАПОМИНАНИЯ ПЕРВЫМ ДЕЛОМ
      this._renderReminders();
      
      // 2. Обновляем журнал ухода
      this._renderCareLogContent();
      
      // 3. Обновляем календарь
      if (typeof this._updateCalendar === 'function') {
        try {
          this._updateCalendar(true);
        } catch(e) {
          console.error('Ошибка обновления календаря:', e);
        }
      }
      
      // 4. Показываем уведомление
      this._showNotification('Напоминание удалено!', 'success');
    } else {
      console.error('❌ Не удалось удалить напоминание');
      this._showNotification('Не удалось удалить напоминание', 'error');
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

 // В PetTrackerPresenter добавьте:
_updatePhotoComponentWithNewPetName(petId) {
  if (!this._photoGrowthComponent) return;
  
  const updatedPet = this._model.getPetById(petId);
  if (!updatedPet) return;
  

  this._photoGrowthComponent.updatePetData(updatedPet);
  this._photoGrowthComponent.refreshAllPetNames();
  this._photoGrowthComponent.refreshWithoutResetting();
}
// Замените метод _handleEditPet на этот:

_handleEditPet(pet) {
  try {
    const modal = new ModalComponent('edit', pet, this._model);
    modal.setOnSubmit(async (formData) => {
      const success = await this._model.updatePet(pet.id, formData);
      if (success) {
        this._renderPets();
        
        // ОБНОВЛЯЕМ КОМПОНЕНТ ФОТО И РОСТА
        if (this._photoGrowthComponent) {
          // Получаем обновленного питомца
          const updatedPet = this._model.getPetById(pet.id);
          if (updatedPet) {
            // Просто перерисовываем селектор - это самый надежный способ
            this._photoGrowthComponent._renderPetSelector();
          }
          this._photoGrowthComponent.refreshWithoutResetting();
        }
        
        this._updateStats();
        this._renderCareLogContent();
        this._renderReminders();
        this._reRenderCalendarSection();
        
        
      }
    });
    modal.render(document.body);
    modal.open();
    this._modals.push(modal);
  } catch (e) { 
    console.error('Ошибка при редактировании питомца:', e);
  }
}
_handleDeletePet(pet) {
  try {
    const modal = new ModalComponent('delete', pet, this._model);
    modal.setOnConfirm(async () => {
      const petId = String(pet.id);
      const success = await this._model.deletePet(petId);
      
      if (success) { 
        // ДОПОЛНИТЕЛЬНО: Очищаем все связанные данные
        this._cleanupAfterPetDeletion(petId);
        
        // СРАЗУ перерисовываем всё
        this._renderPets(); 
        this._updateStats();
        this._renderCareLogContent();
        this._renderReminders();
        
        if (this._photoGrowthComponent) {
          this._photoGrowthComponent.refreshWithoutResetting();
        }
        
        // Убеждаемся, что календарь обновлен
        setTimeout(() => {
          this._reRenderCalendarSection();
        }, 100);
      }
    });
    modal.render(document.body);
    modal.open();
  } catch (e) {
    console.error(e);
  }
}
_handleAddPet() {
  try {
    const modal = new ModalComponent('add', null, this._model);
    modal.setOnSubmit((formData) => {
      if (!formData.name || !formData.type) {
        
        return;
      }
      const newPet = this._model.addPet(formData);
      if (newPet) { 
        this._renderPets(); 
        if (this._photoGrowthComponent) this._photoGrowthComponent.refreshWithoutResetting();
        this._updateStats(); 
      }
    });
    modal.render(document.body);
    modal.open();
    this._modals.push(modal);
  } catch (e) { }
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
  if (!petId) return 'Питомец';
  
  // Преобразуем ID к строке для сравнения
  const idStr = String(petId);
  
  // Проверяем, существует ли питомец с таким ID
  const allPets = this._model.getPets();
  const petExists = allPets.some(pet => String(pet.id) === idStr);
  
  if (!petExists) {
    console.warn(`⚠️ Питомец с ID ${idStr} не найден в модели!`);
    return 'Удаленный питомец'; // Или возвращаем null
  }
  
  // Получаем питомца из модели
  const pet = this._model.getPetById(idStr);
  
  // Возвращаем имя или "Неизвестный питомец"
  return pet ? pet.name : 'Неизвестный питомец';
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
  _updateCalendar(force = false) {
  try {
    // Просто вызываем перерисовку календаря
    this._reRenderCalendarSection();
  } catch (error) {
    console.error('Ошибка обновления календаря:', error);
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

updatePet(petId, updatedData) {
  this._model.updatePet(petId, updatedData);
  
  // Обновляем все компоненты, которые зависят от данных питомца
  this._photoGrowthComponent?.update();
  this._journalComponent?.update();
  this._remindersComponent?.update();
  this._calendarComponent?.update();
  this._statsComponent?.update();
  this._profilesComponent?.update();
}
  
}
  


export default PetTrackerPresenter;
