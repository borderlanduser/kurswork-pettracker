
import { AbstractComponent } from '../framework/view/abstract-component.js';

export class CalendarComponent extends AbstractComponent {
  constructor(model) {
    super();
    this._model = model;
    this._currentDate = new Date();
    this._events = [];
    this._isRendered = false;
  }

  getTemplate() {
  return `
    <div class="calendar-wrapper">
      <div class="calendar-header">
        <button class="calendar-nav-btn prev-month"><i class="fas fa-chevron-left"></i></button>
        <h3 class="calendar-title" id="calendar-month-year"></h3>
        <button class="calendar-nav-btn next-month"><i class="fas fa-chevron-right"></i></button>
      </div>
      <div id="calendar-container"></div>
      <div class="calendar-events" id="calendar-events"></div>
    </div>
  `;
}

  render(container) {
    super.render(container);
    this._renderCalendar();
    this._renderEvents();
    this._isRendered = true;
    this._bindEvents();
  }

  update() {
    if (this._isRendered) {
      this._renderEvents();
    } else {
    }
  }

  forceUpdate() {
    if (this._element) {
      this._renderCalendar();
      this._renderEvents();
    }
  }

 _renderCalendar() {
  const monthYearElement = this._element.querySelector('#calendar-month-year');
  const calendarContainer = this._element.querySelector('#calendar-container');
  
  if (monthYearElement) {
    const monthNames = [
      'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
      'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
    ];
    const monthName = monthNames[this._currentDate.getMonth()];
    const year = this._currentDate.getFullYear();
    monthYearElement.textContent = `${monthName} ${year}`;
  }
  
  if (calendarContainer) {
    // Рендерим дни месяца
    calendarContainer.innerHTML = this._generateCalendarDays();
  }
}_renderEvents() {
  const eventsContainer = this._element.querySelector('#calendar-events');
  if (!eventsContainer) return;
  
  // Получаем список существующих питомцев
  const existingPetIds = new Set();
  try {
    const pets = this._model.getPets ? this._model.getPets() : [];
    pets.forEach(pet => {
      if (pet && pet.id) {
        existingPetIds.add(String(pet.id));
      }
    });
  } catch (e) {
  }
  
  // Получаем все события и фильтруем по существующим питомцам
  const allEvents = this._getAllEventsForCurrentMonth();
  const filteredEvents = allEvents.filter(event => {
    if (!event.petId) return false;
    return existingPetIds.has(String(event.petId));
  });
  
  if (filteredEvents.length === 0) {
    // Удаляем все индикаторы событий, если нет событий для существующих питомцев
    const dayElements = this._element.querySelectorAll('.calendar-day');
    dayElements.forEach(dayElement => {
      const existingIndicators = dayElement.querySelectorAll('.day-events-indicator, .event-icons, .event-count');
      existingIndicators.forEach(indicator => indicator.remove());
    });
    return;
  }
  
  // Группируем отфильтрованные события по дням
  const eventsByDay = {};
  filteredEvents.forEach(event => {
    const dateStr = event.date || '';
    if (!dateStr) return;
    
    // Парсим дату в формате DD.MM.YYYY
    const match = dateStr.match(/^(\d{2})\.(\d{2})\.(\d{4})$/);
    if (!match) return;
    
    const day = parseInt(match[1], 10);
    if (!eventsByDay[day]) {
      eventsByDay[day] = [];
    }
    eventsByDay[day].push(event);
  });
  
  // Обновляем отображение дней с событиями
  const dayElements = this._element.querySelectorAll('.calendar-day');
  dayElements.forEach(dayElement => {
    const dayNumber = parseInt(dayElement.dataset.day, 10);
    const dayEvents = eventsByDay[dayNumber];
    
    // Очищаем предыдущие индикаторы событий
    const existingIndicators = dayElement.querySelectorAll('.day-events-indicator, .event-icons, .event-count');
    existingIndicators.forEach(indicator => indicator.remove());
    
    if (dayEvents && dayEvents.length > 0) {
      // Создаем контейнер для иконок событий
      const iconsContainer = document.createElement('div');
      iconsContainer.className = 'event-icons';
      
      // Получаем уникальные типы событий для дня
      const uniqueEventTypes = [...new Set(dayEvents.map(e => e.type))];
      
      // Ограничиваем количество отображаемых иконок (максимум 3)
      const maxIcons = 3;
      uniqueEventTypes.slice(0, maxIcons).forEach(eventType => {
        const icon = document.createElement('i');
        icon.className = this._getEventIconClass(eventType);
        
        iconsContainer.appendChild(icon);
      });
      
      // Если типов событий больше maxIcons, добавляем индикатор "еще"
      if (uniqueEventTypes.length > maxIcons) {
        const moreIcon = document.createElement('div');
        moreIcon.className = 'more-events-indicator';
        moreIcon.textContent = `+${uniqueEventTypes.length - maxIcons}`;
        
        iconsContainer.appendChild(moreIcon);
      }
      
      dayElement.appendChild(iconsContainer);
      
      // Добавляем общее количество событий (опционально)
      const eventCount = document.createElement('div');
      eventCount.className = 'event-count';
      eventCount.textContent = dayEvents.length;
      eventCount.title = `Всего событий: ${dayEvents.length}`;
      dayElement.appendChild(eventCount);
      
      // Добавляем обработчик клика для показа всех событий дня
      dayElement.addEventListener('click', () => {
        this._showDayEvents(dayNumber, dayEvents);
      });
    }
  });
}

_getEventIconClass(eventType) {
  switch(eventType) {
    case 'walking': return 'fas fa-walking event-icon walking';
    case 'feeding': return 'fas fa-utensils event-icon feeding';
    case 'procedure': return 'fas fa-notes-medical event-icon procedure';
    case 'vet': return 'fas fa-user-md event-icon vet';
    case 'vaccination': return 'fas fa-syringe event-icon vaccination';
    case 'hygiene': return 'fas fa-cut event-icon hygiene';
    default: return 'fas fa-calendar-alt event-icon default';
  }
}
_getEventTypeText(eventType) {
  switch(eventType) {
    case 'walking': return 'Прогулки';
    case 'feeding': return 'Кормление';
    case 'procedure': return 'Процедуры';
    case 'vet': return 'Ветеринар';
    case 'vaccination': return 'Вакцинация';
    case 'hygiene': return 'Гигиена';
    default: return 'События';
  }
}

_createEventElement(event) {
  const eventDiv = document.createElement('div');
  eventDiv.className = `calendar-event event-${event.type}`;
  
  // Определяем иконку по типу события
  let iconClass = 'fa-calendar-alt';
  let eventTitle = event.title || 'Событие';
  
  if (event.type === 'walking') {
    iconClass = 'fa-walking';
    eventTitle = event.title || 'Прогулка';
  } else if (event.type === 'feeding') {
    iconClass = 'fa-utensils';
    eventTitle = this._getFoodTypeInRussian(event.foodType) || 'Кормление';
  } else if (event.type === 'procedure') {
    iconClass = 'fa-notes-medical';
  } else if (event.type === 'vet') {
    iconClass = 'fa-user-md';
  } else if (event.type === 'vaccination') {
    iconClass = 'fa-syringe';
    eventTitle = 'Вакцинация';
  } else if (event.type === 'hygiene') {
    iconClass = 'fa-cut';
  }
  
  // Обрезаем текст если он слишком длинный
  const displayTitle = eventTitle.length > 15 ? eventTitle.substring(0, 12) + '...' : eventTitle;
  
  eventDiv.innerHTML = `
    <i class="fas ${iconClass}"></i>
    <span class="event-title">${displayTitle}</span>
  `;
  
  // Добавляем время, если есть
  if (event.time) {
    const timeSpan = document.createElement('span');
    timeSpan.className = 'event-time';
    timeSpan.textContent = event.time.substring(0, 5);
    eventDiv.appendChild(timeSpan);
  }
  
  eventDiv.addEventListener('click', (e) => {
    e.stopPropagation();
    
  });
  
  return eventDiv;
}

_getFoodTypeInRussian(foodType) {
  const foodTypes = { 'dry':'Сухой корм', 'wet':'Влажный корм', 'natural':'Натуральная пища' };
  return foodTypes[foodType] || foodType || 'Кормление';
}_getAllEventsForCurrentMonth() {
  const currentMonth = this._currentDate.getMonth() + 1;
  const currentYear = this._currentDate.getFullYear();
  
  
  // Получаем активности и напоминания из модели
  const activities = this._model.getActivities ? this._model.getActivities() : [];
  const reminders = this._model.getReminders ? this._model.getReminders() : [];
  
 
  
  // Объединяем все события
  const allEvents = [...activities, ...reminders];
  
  // Фильтруем события по текущему месяцу
  const filteredEvents = allEvents.filter(event => {
    if (!event.date) return false;
    
    let dateStr = event.date.toString();
    
    
    
    // Если дата в формате ISO (2024-12-31 или 2024-12-31T10:00:00)
    if (dateStr.includes('-')) {
      try {
        const datePart = dateStr.split('T')[0];
        const [year, month, day] = datePart.split('-');
        dateStr = `${day.padStart(2, '0')}.${month.padStart(2, '0')}.${year}`;
      } catch (e) {
        return false;
      }
    }
    
    // Парсим дату в формате DD.MM.YYYY
    const match = dateStr.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
    if (!match) {
      return false;
    }
    
    const day = parseInt(match[1], 10);
    const month = parseInt(match[2], 10);
    const year = parseInt(match[3], 10);
    
    const matches = month === currentMonth && year === currentYear;
    
    return matches;
  });
  
  return filteredEvents;
}
// Добавьте этот метод в класс CalendarComponent
_getPetName(petId) {
  try {
    // Пробуем получить питомца через модель
    if (this._model.getPetById) {
      const pet = this._model.getPetById(petId);
      if (pet && pet.name) return pet.name;
    }
    
    // Fallback: маппинг по ID (если в демо-данных)
    const petNames = {
      1: 'Бадди',
      2: 'Лулу',
      3: 'Карамелька'
    };
    
    const id = typeof petId === 'string' ? parseInt(petId) : petId;
    return petNames[id] || 'Питомец';
  } catch (e) {
    return 'Питомец';
  }
}


 _generateCalendarDays() {
  const firstDay = new Date(this._currentDate.getFullYear(), this._currentDate.getMonth(), 1);
  const lastDay = new Date(this._currentDate.getFullYear(), this._currentDate.getMonth() + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startDay = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1;
  
  let html = '';
  
  // Заголовки дней недели
  const dayNames = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
  html += `<div class="calendar-days-header">`;
  dayNames.forEach(dayName => {
    html += `<div class="day-header">${dayName}</div>`;
  });
  html += `</div>`;
  
  html += `<div class="calendar-grid">`;
  
  // Пустые ячейки до первого дня
  for (let i = 0; i < startDay; i++) {
    html += '<div class="calendar-day empty"></div>';
  }
  
  // Дни месяца
  const today = new Date();
  for (let day = 1; day <= daysInMonth; day++) {
    const isToday = day === today.getDate() && 
                   this._currentDate.getMonth() === today.getMonth() && 
                   this._currentDate.getFullYear() === today.getFullYear();
    
    html += `
      <div class="calendar-day ${isToday ? 'today' : ''}" data-day="${day}">
        <span class="day-number">${day}</span>
      </div>
    `;
  }
  
  // Добавляем пустые ячейки только до конца текущей недели
  const totalCells = startDay + daysInMonth;
  const cellsInLastWeek = totalCells % 7;
  if (cellsInLastWeek > 0) {
    for (let i = 0; i < (7 - cellsInLastWeek); i++) {
      html += '<div class="calendar-day empty"></div>';
    }
  }
  
  html += `</div>`;
  
  return html;
}


_bindEvents() {
  // Навигация по месяцам
  const prevBtn = this._element.querySelector('.prev-month');
  const nextBtn = this._element.querySelector('.next-month');
  
  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      this._currentDate.setMonth(this._currentDate.getMonth() - 1);
      this._renderCalendar();
      this._renderEvents();
    });
  }
  
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      this._currentDate.setMonth(this._currentDate.getMonth() + 1);
      this._renderCalendar();
      this._renderEvents();
    });
  }
  
  // Добавляем обработчик для дней календаря
  this._element.addEventListener('click', (e) => {
    const dayElement = e.target.closest('.calendar-day:not(.empty)');
    if (dayElement && dayElement.dataset.day) {
      const dayNumber = parseInt(dayElement.dataset.day, 10);
      
      // Получаем события для этого дня
      const dayEvents = this._getEventsForDay(dayNumber);
      if (dayEvents.length > 0) {
        this._showDayEvents(dayNumber, dayEvents);
      }
    }
  });
}
_getEventsForDay(dayNumber) {
  const allEvents = this._getAllEventsForCurrentMonth();
  
  return allEvents.filter(event => {
    if (!event.date) return false;
    
    let dateStr = event.date.toString();
    
    // Если дата в формате ISO
    if (dateStr.includes('-')) {
      try {
        const datePart = dateStr.split('T')[0];
        const [year, month, day] = datePart.split('-');
        dateStr = `${day.padStart(2, '0')}.${month.padStart(2, '0')}.${year}`;
      } catch (e) {
        return false;
      }
    }
    
    // Парсим дату в формате DD.MM.YYYY
    const match = dateStr.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
    if (!match) return false;
    
    const eventDay = parseInt(match[1], 10); // 🔴 Изменил переменную с day на eventDay
    return eventDay === dayNumber;
  });
}
_showDayEvents(dayNumber, events) {
  if (!events || events.length === 0) return;
  
  // Получаем список существующих питомцев
  const existingPetIds = new Set();
  try {
    const pets = this._model.getPets ? this._model.getPets() : [];
    pets.forEach(pet => {
      if (pet && pet.id) {
        existingPetIds.add(String(pet.id));
      }
    });
  } catch (e) {
  }
  
  // 🔴 ФИЛЬТРУЕМ события только для существующих питомцев
  const filteredEvents = events.filter(event => {
    if (!event.petId) return false;
    return existingPetIds.has(String(event.petId));
  });
  
  if (filteredEvents.length === 0) {
    // Не показываем модальное окно, если нет событий для текущих питомцев
    return;
  }
  
  // Удаляем старое модальное окно если есть
  const oldModal = document.querySelector('.day-events-modal');
  if (oldModal) {
    oldModal.remove();
  }
  
  // Создаем модальное окно
  const modal = document.createElement('div');
  modal.className = 'day-events-modal';
  modal.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0,0,0,0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10000;
  `;
  
  const month = this._currentDate.getMonth() + 1;
  const year = this._currentDate.getFullYear();
  
  modal.innerHTML = `
    <div class="day-events-modal-content" style="
      background: white;
      border-radius: 16px;
      width: 90%;
      max-width: 500px;
      max-height: 80vh;
      overflow-y: auto;
      padding: 24px;
      box-shadow: 0 20px 40px rgba(0,0,0,0.25);
      position: relative;
    ">
      <div class="modal-header" style="
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 20px;
        padding-bottom: 16px;
        border-bottom: 2px solid var(--caramel-pink);
      ">
        <h3 style="margin: 0; color: var(--dark-text); font-size: 1.4rem;">
          События ${dayNumber}.${month.toString().padStart(2, '0')}.${year}
        </h3>
        <button class="modal-close-btn" style="
          background: none;
          border: none;
          cursor: pointer;
          font-size: 28px;
          color: #777;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
        ">&times;</button>
      </div>
      <div class="events-list">
        ${this._createEventsListHTML(filteredEvents)} <!-- 🔴 Используем отфильтрованные события -->
      </div>
    </div>
  `;
  
  document.body.appendChild(modal);
  
  // Простые обработчики закрытия
  const closeBtn = modal.querySelector('.modal-close-btn');
  closeBtn.addEventListener('click', () => {
    modal.remove();
  });
  
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.remove();
    }
  });
  
  // Закрытие по Escape
  const handleEscape = (e) => {
    if (e.key === 'Escape') {
      modal.remove();
      document.removeEventListener('keydown', handleEscape);
    }
  };
  
  document.addEventListener('keydown', handleEscape);
  
  // Удаляем обработчик при закрытии
  modal.addEventListener('click', () => {
    document.removeEventListener('keydown', handleEscape);
  }, { once: true });
}

_createEventsListHTML(events) {
  if (!events || events.length === 0) {
    return '<div class="no-events-message">Нет событий на этот день</div>';
  }
  
  // Группируем события по питомцам
  const eventsByPet = {};
  events.forEach(event => {
    const petName = this._getPetName(event.petId);
    if (!eventsByPet[petName]) {
      eventsByPet[petName] = [];
    }
    eventsByPet[petName].push(event);
  });
  
  let html = '';
  
  Object.entries(eventsByPet).forEach(([petName, petEvents]) => {
    html += `
      <div class="pet-events-section">
        <div class="pet-header">
          <div class="pet-name">${petName}</div>
        </div>
        <div class="pet-events">
          ${petEvents.map(event => this._createEventCardHTML(event)).join('')}
        </div>
      </div>
    `;
  });
  
  return html;
}
_createEventCardHTML(event) {
  const time = event.time ? `<div class="event-time">${event.time.substring(0, 5)}</div>` : '';
  
  // Не показываем описание для событий типа "walking"
  const showDescription = event.description && event.type !== 'walking';
  const description = showDescription ? `<div class="event-description">${event.description}</div>` : '';

  // Корректное отображение названия события
  let displayTitle = event.title || this._getEventTypeText(event.type);

  // Если кормление, подставляем тип корма на русском
  if (event.type === 'feeding') {
    displayTitle = this._getFoodTypeInRussian(event.foodType);
  }

  return `
    <div class="event-card">
      <div class="event-icon ${event.type}">
        <i class="${this._getEventIconClass(event.type)}"></i>
      </div>
      <div class="event-content">
        <div class="event-title">${displayTitle}</div>
        ${time}
        ${description}
      </div>
    </div>
  `;
}

}
