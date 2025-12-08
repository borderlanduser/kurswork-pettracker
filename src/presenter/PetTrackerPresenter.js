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
      const reminders = this._model.getReminders() || [];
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

  const activities = this._model.getActivities ? this._model.getActivities() : [];
  
  // Фильтруем только type="procedure" и даты на ближайшую неделю
  const upcoming = activities.filter(act => 
    act.type === 'procedure' && this._isWithinNextWeek(act.date)
  );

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
      
      // Создаем объект активности С ID
      const newActivity = {
        // НЕ добавляем id здесь - модель сама его сгенерирует или получит от API
        type: 'feeding',
        petId: petId,
        date: dateNormalized,
        time: formData.time || '',
        foodType: formData.foodType,
        amount: formData.amount ? parseFloat(formData.amount) : null,
        description: formData.description || '',
        // Добавляем статус для API
        status: 'completed'
      };
      
      console.log('📝 Создаем новое кормление:', newActivity);
      
      try {
        // ЖДЕМ результат с ID!
        const addedActivity = await this._model.addActivity(newActivity);
        console.log('✅ Кормление добавлено (с ID):', addedActivity);
        
        if (!addedActivity || !addedActivity.id) {
          console.error('❌ Активность добавлена без ID!');
          alert('Ошибка: активность не получила ID');
          return;
        }
        
        // Обновляем интерфейс
        setTimeout(() => {
          this._renderCareLogContent();
          this._updateCalendar();
          
        }, 100);
        
      } catch (error) {
        console.error('❌ Ошибка при добавлении кормления:', error);
       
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

      const petId = String(formData.petId);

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
}
_handleAddProcedure() {
  try {
    const modal = new ModalComponent('procedure', null, this._model);

    modal.setOnSubmit(async (formData) => {
      if (!formData.petId) {
        alert("Выберите питомца");
        return;
      }

      const petId = String(formData.petId);

      const newActivity = {
        type: "procedure",
        petId,
        title: formData.title,
        description: formData.description || "",
        date: this._normalizeToDDMMYYYY(formData.date),
        time: formData.time || "",
        status: "completed"
      };

      const added = await this._model.addActivity(newActivity);

      this._renderCareLogContent();
      this._updateCalendar();
    });

    modal.render(document.body);
    modal.open();
  } catch (e) {
    console.error(e);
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

      const petId = String(formData.petId);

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
    
    // ДОБАВЛЯЕМ ОБНОВЛЕНИЕ ДРУГИХ КОМПОНЕНТОВ:
    this._renderCareLogContent();  // Журнал ухода
    this._renderReminders();       // Напоминания
    
    // Если есть календарь, обновляем его
    const calendarSection = this._container.querySelector('#calendar');
    if (calendarSection) {
      this._reRenderCalendarSection();
    }
  });

  this._model.addObserver('petDeleted', () => { 
    this._renderPets(); 
    if (this._photoGrowthComponent) this._photoGrowthComponent.refreshWithoutResetting();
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
  this._container.addEventListener('click', (e) => {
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
}
_handleEditActivity(activityId) {
  try {
    const activities = this._model.getActivities();
    const activity = activities.find(a => String(a.id) === String(activityId));

    if (!activity) {
      alert("Активность не найдена!");
      return;
    }

    let modalType = "";
    switch (activity.type) {
      case "walking": modalType = "walk"; break;
      case "feeding": modalType = "feeding"; break;
      case "procedure": modalType = "procedure"; break;
      case "hygiene": modalType = "hygiene"; break;
      case "vaccination": modalType = "vaccination"; break;
      default: modalType = "activity";
    }

    const modal = new ModalComponent(modalType, { ...activity }, this._model);

    modal.setOnSubmit(async (formData) => {
      const updated = {
        ...activity,
        ...formData,
        petId: String(formData.petId || activity.petId),
        date: this._normalizeToDDMMYYYY(formData.date),
        time: formData.time || activity.time
      };

      await this._model.updateActivity(activity.id, updated);
      modal.close();

      // Удаляем закрытую модалку из массива
      const index = this._modals.indexOf(modal);
      if (index !== -1) this._modals.splice(index, 1);
      const updatedActivity = this._model.getActivities().find(a => a.id === activity.id);

      this._renderCareLogContent();
      this._updateCalendar(true);
    });

    modal.render(document.body);
    modal.open();
    this._modals.push(modal);

  } catch (e) {
    console.error(e);
  }
}


_handleEditReminder(reminderId) {
  try {
    const reminders = this._model.getReminders() || [];
    const reminder = reminders.find(r => r.id === parseInt(reminderId));

    if (!reminder) return;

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

        if (this._model.updateReminder) {
          const success = this._model.updateReminder(reminder.id, updatedData);
          if (success) {
            modal.close();
            const index = this._modals.indexOf(modal);
            if (index !== -1) this._modals.splice(index, 1);

            const updatedReminder = this._model.getReminders().find(r => r.id === reminder.id);

            this._renderCareLogContent();
            this._updateCalendar(true);
            this._renderReminders();
          }
        } else {
          const index = reminders.findIndex(r => r.id === reminder.id);
          if (index !== -1) {
            reminders[index] = updatedData;
            this._model._notify('reminderUpdated', updatedData);
            modal.close();
            const modalIndex = this._modals.indexOf(modal);
            if (modalIndex !== -1) this._modals.splice(modalIndex, 1);

            this._renderCareLogContent();
            this._updateCalendar(true);
            this._renderReminders();
          }
        }

      } catch (error) {
        console.error(error);
      }
    });

    modal.render(document.body);
    modal.open();
    this._modals.push(modal);

  } catch (error) {
    console.error(error);
  }
}

async _handleDeleteActivity(activityIdNum) {
      activityIdNum = String(activityIdNum); // или Number(...)

  
  if (!confirm('Вы уверены, что хотите удалить эту активность?')) {
    return;
  }
  
  console.log('Удаляем активность ID:', activityIdNum);
  
  // Получаем активность для информации
  const activities = this._model.getActivities() || [];
  const activity = activities.find(a => a.id === activityIdNum);
  
  if (!activity) {
    alert('Активность не найдена');
    return;
  }
  
  const petName = this._getPetName(activity.petId);
  
  try {
    // Используем метод модели для удаления
    let success = false;
    
    if (this._model.deleteActivity) {
      success = await this._model.deleteActivity(String(activityIdNum));

    } else {
      // Fallback: удаляем локально
      const index = activities.findIndex(a => a.id === activityIdNum);
      if (index !== -1) {
        activities.splice(index, 1);
        this._model._notify('activityDeleted', activity);
        success = true;
      }
    }
    
    if (success) {
      console.log('Активность удалена');
      
      // Обновляем интерфейс
      setTimeout(() => {
        this._renderCareLogContent();
        this._updateCalendar(true);
       
      }, 100);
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
  
  console.log('Удаляем напоминание ID:', reminderIdNum);
  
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
      console.log('Напоминание удалено');
      
      setTimeout(() => {
        this._renderCareLogContent();
        this._updateCalendar(true);
        this._renderReminders();
       
      }, 100);
    } else {
      alert('Не удалось удалить напоминание');
    }
    
  } catch (error) {
    console.error('Ошибка при удалении напоминания:', error);
    alert('Произошла ошибка при удалении');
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

    modal.setOnConfirm(() => {
      // Явно преобразуем ID в строку (или число, в зависимости от того, что ожидает модель)
      const petId = String(pet.id); // или Number(pet.id) если модель ожидает числа
      
      const success = this._model.deletePet(petId);
      if (success) { 
        this._renderPets(); 
        this._updateStats(); 
      } else {
        console.error('Не удалось удалить питомца с ID:', petId);
      }
    });
    
    modal.render(document.body);
    modal.open();
    this._modals.push(modal);
  } catch (e) { 
    console.error('Ошибка при удалении питомца:', e);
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
