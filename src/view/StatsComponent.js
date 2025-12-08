import { AbstractComponent } from '../framework/view/abstract-component.js';

export class StatsComponent extends AbstractComponent {
  constructor(model) {
    super();
    this._model = model;
    this._selectedPetId = null;
    this._pets = [];
    this._lastActivitiesCount = 0;
    this._isRendered = false;
    
    setTimeout(() => this._afterCreate(), 500);
  }

  getTemplate() {
    return `
      <section id="stats" class="container section">
        <div class="section-header">
          <h2>Статистика здоровья</h2>
          <p>Отслеживайте показатели здоровья ваших питомцев</p>
        </div>

        <div class="stats-container">
          <div class="stats-header">
            <div class="stats-title">Обзор здоровья</div>
            <div class="pet-selector-container">
              <div class="pet-selector-label"></div>
              <div class="pet-selector-small" id="stats-pet-selector">
                <!-- Кнопки будут добавляться динамически -->
              </div>
            </div>
          </div>

          <div class="charts-grid" id="stats-charts">
            <!-- Графики будут обновляться динамически -->
          </div>

          <div class="health-metrics" id="stats-metrics">
            <!-- Метрики будут обновляться динамически -->
          </div>
        </div>
      </section>
      
      <style>
        .pet-selector-container {
          display: flex;
          align-items: center;
          gap: 15px;
        }
        
        .pet-selector-label {
          color: var(--text-secondary);
          font-size: 14px;
          font-weight: 500;
        }
        
        .pet-selector-small {
          display: flex;
          gap: 8px;
          background: var(--light-gray);
          padding: 4px;
          border-radius: 12px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.05);
        }
        
        .pet-option-small {
          padding: 8px 16px;
          border: none;
          border-radius: 8px;
          background: transparent;
          color: var(--text-secondary);
          font-weight: 500;
          cursor: pointer;
          transition: all 0.3s ease;
          position: relative;
          overflow: hidden;
        }
        
        .pet-option-small:hover {
          background: rgba(232, 167, 152, 0.1);
          color: var(--caramel-pink);
          transform: translateY(-1px);
        }
        
        .pet-option-small.active {
          background: var(--caramel-pink);
          color: white;
          box-shadow: 0 4px 8px rgba(232, 167, 152, 0.3);
        }
        
        .pet-option-small.active:hover {
          background: var(--caramel-pink-dark);
          transform: translateY(-1px);
        }
        
        .pet-option-small.active::after {
          content: '';
          position: absolute;
          bottom: 2px;
          left: 50%;
          transform: translateX(-50%);
          width: 20px;
          height: 3px;
          background: white;
          border-radius: 2px;
          animation: pulse 2s infinite;
        }
        
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        
        .chart-footer {
          margin-top: 10px;
          font-size: 12px;
          color: var(--text-secondary);
          text-align: center;
        }
        
        .metric-subtext {
          font-size: 12px;
          color: var(--text-secondary);
          margin-top: 4px;
        }
        
        .single-chart-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 20px;
        }
        
        .single-chart-container {
          grid-column: 1 / -1;
        }
        

      </style>
    `;
  }

  _afterCreate() {
    console.log('=== StatsComponent: afterCreate ===');
    
    this._loadPets();
    
    if (this._pets.length === 0) {
      console.warn('Нет данных о питомцах для статистики');
      this._showEmptyState();
      return;
    }
    
    const firstPet = this._pets[0];
    this._selectedPetId = firstPet.id || 1;
    
    console.log('Питомец по умолчанию:', firstPet.name, 'ID:', this._selectedPetId);
    
    this._renderPetSelector();
    this._renderCharts();
    this._renderMetrics();
    
    this._isRendered = true;
    this._lastActivitiesCount = this._getActivitiesCount();
    
    setTimeout(() => this._bindEvents(), 100);
    this._setupAutoUpdate();
  }

  _setupAutoUpdate() {
    setInterval(() => {
      if (!this._isRendered) return;
      
      const currentActivitiesCount = this._getActivitiesCount();
      if (currentActivitiesCount !== this._lastActivitiesCount) {
        console.log('Обнаружено изменение в активностях! Обновляем статистику...');
        this._lastActivitiesCount = currentActivitiesCount;
        this._renderCharts();
        this._renderMetrics();
      }
    }, 2000);
  }

  _getActivitiesCount() {
    try {
      const activities = this._model.getActivities ? this._model.getActivities() : [];
      return activities.length;
    } catch (error) {
      console.error('Ошибка получения количества активностей:', error);
      return 0;
    }
  }

  _loadPets() {
    try {
      if (typeof this._model.getPets === 'function') {
        this._pets = this._model.getPets();
      } else {
        this._pets = [];
      }
      
      this._pets = this._pets.map((pet, index) => ({
        ...pet,
        id: pet.id || index + 1
      }));
      
      console.log('Загружены питомцы:', this._pets.map(p => ({
        name: p.name,
        id: p.id,
        type: p.type,
        weight: p.weight
      })));
      
    } catch (error) {
      console.error('Ошибка загрузки питомцев:', error);
      this._pets = [];
    }
  }

  _showEmptyState() {
    const chartsContainer = this.getElement().querySelector('#stats-charts');
    const metricsContainer = this.getElement().querySelector('#stats-metrics');
    
    if (chartsContainer) {
      chartsContainer.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 40px; color: var(--text-secondary);">
          <i class="fas fa-chart-line" style="font-size: 48px; margin-bottom: 16px; opacity: 0.5;"></i>
          <p>Нет данных для отображения статистики</p>
        </div>
      `;
    }
    
    if (metricsContainer) {
      metricsContainer.innerHTML = '';
    }
  }

  _renderPetSelector() {
    const selectorContainer = this.getElement().querySelector('#stats-pet-selector');
    
    if (!selectorContainer) {
      console.error('Не найден контейнер для селектора питомцев');
      return;
    }

    if (this._pets.length === 0) {
      selectorContainer.innerHTML = '<span style="color: var(--text-secondary);">Нет питомцев</span>';
      return;
    }

    selectorContainer.innerHTML = this._pets.map(pet => {
      const isActive = this._compareIds(pet.id, this._selectedPetId);
      
      let icon = '';
      switch(pet.type) {
        case 'dog': icon = '<i class="fas fa-dog" style="margin-right: 5px;"></i>'; break;
        case 'cat': icon = '<i class="fas fa-cat" style="margin-right: 5px;"></i>'; break;
        case 'rabbit': icon = '<i class="fas fa-paw" style="margin-right: 5px;"></i>'; break;
        default: icon = '<i class="fas fa-paw" style="margin-right: 5px;"></i>';
      }
      
      return `
        <button class="pet-option-small ${isActive ? 'active' : ''}" 
                data-pet-id="${pet.id}">
          ${icon}${pet.name}
        </button>
      `;
    }).join('');
  }

  _compareIds(id1, id2) {
    return String(id1) === String(id2);
  }

  _getSelectedPet() {
    const pet = this._pets.find(pet => this._compareIds(pet.id, this._selectedPetId));
    
    if (!pet && this._pets.length > 0) {
      this._selectedPetId = this._pets[0].id;
      return this._pets[0];
    }
    
    return pet;
  }

  _renderCharts() {
  const chartsContainer = this.getElement().querySelector('#stats-charts');
  const selectedPet = this._getSelectedPet();
  
  if (!chartsContainer || !selectedPet) {
    console.log('Не найден контейнер или питомец для графиков');
    return;
  }
  
  console.log('=== ОТРИСОВКА ГРАФИКОВ ДЛЯ:', selectedPet.name, '===');
  
  const weightData = this._getWeightChartData(selectedPet);
  const activityData = this._getActivityChartData(selectedPet);
  const activities = this._model.getActivities ? this._model.getActivities() : [];
  const petWalks = activities.filter(activity => 
    activity.type === 'walking' && 
    String(activity.petId) === String(selectedPet.id)
  );
  
  const hasWeightData = weightData && weightData.length > 0;
  const hasWalkData = activityData && activityData.history && 
                    activityData.history.some(day => day.value > 0);
  
  // Если нет никаких данных
  if (!hasWeightData && !hasWalkData) {
    chartsContainer.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 40px; color: var(--text-secondary);">
        <i class="fas fa-chart-line" style="font-size: 48px; margin-bottom: 16px; opacity: 0.5;"></i>
        <p>Нет данных для отображения статистики</p>
        <p style="font-size: 14px; margin-top: 10px;">Добавьте данные о весе или прогулках</p>
      </div>
    `;
    return;
  }
  
  let chartsHTML = '';
  
  // Если есть данные о весе, показываем график веса
  if (hasWeightData) {
    chartsHTML += `
      <div class="chart-container">
        <div class="chart-header">
          <div class="chart-title">Вес (кг)</div>
          <div class="chart-value">${selectedPet.weight || '0'} кг</div>
        </div>
        <div class="chart" style="height: 150px; padding: 0 10px;">
          ${weightData.map((item, index) => `
            <div class="bar" style="height: ${item.height}%;" title="${item.label}: ${item.value}кг">
              <div class="bar-value">${item.value}</div>
              <div class="bar-label">${item.label}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }
  
  // Если есть данные о прогулках, показываем график прогулок
  if (hasWalkData) {
    const activityLabel = selectedPet.type === 'dog' ? 'Прогулки' : 'Активность';
    
    chartsHTML += `
      <div class="chart-container">
        <div class="chart-header">
          <div class="chart-title">${activityLabel} (минут)</div>
          <div class="chart-value">${activityData.current || '0'} мин</div>
        </div>
        <div class="chart" style="height: 150px; padding: 0 10px;">
          ${activityData.history.map((item, index) => `
            <div class="bar" style="
              height: ${item.height}%; 
              background: ${item.value > 0 ? 'var(--green-yellow)' : '#e0e0e0'};
            " title="${item.label}: ${item.value} минут">
              <div class="bar-value">${item.value}</div>
              <div class="bar-label">${item.label}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }
  
  // Если только один график, делаем его на всю ширину
  if ((hasWeightData && !hasWalkData) || (!hasWeightData && hasWalkData)) {
    chartsContainer.innerHTML = `
      <div class="single-chart-grid">
        <div class="chart-container single-chart-container">
          ${chartsHTML}
        </div>
      </div>
    `;
  } else {
    // Если два графика, показываем в две колонки
    chartsContainer.innerHTML = chartsHTML;
  }
}

_renderMetrics() {
  const metricsContainer = this.getElement().querySelector('#stats-metrics');
  const selectedPet = this._getSelectedPet();
  
  if (!metricsContainer || !selectedPet) return;

  const healthScore = this._calculateHealthScore(selectedPet);
  const activityData = this._getActivityChartData(selectedPet);
  const totalWeeklyWalks = activityData.history.reduce((sum, day) => sum + day.value, 0);
  const activityScore = this._calculateActivityScore(selectedPet);
  
  // Стиль для горизонтального расположения метрик
  metricsContainer.style.display = 'flex';
  metricsContainer.style.justifyContent = 'space-between';
  metricsContainer.style.gap = '20px';
  metricsContainer.style.marginTop = '30px';
  metricsContainer.style.flexWrap = 'wrap';
  
  let metricsHTML = '';
  
  // Метрика здоровья
  metricsHTML += `
    <div class="metric-card" style="flex: 1; min-width: 250px;">
      <div class="metric-value" style="font-size: 2.5rem;">${healthScore}%</div>
      <div class="metric-label" style="font-size: 1.2rem; margin-top: 10px;">Состояние здоровья</div>
      <div class="metric-subtext" style="font-size: 1rem; margin-top: 8px;">${this._getHealthStatus(healthScore)}</div>
      <div class="metric-subtext" style="font-size: 1rem; margin-top: 4px;">Вес: ${selectedPet.weight || '?'} кг</div>
    </div>
  `;
  
  // Метрика активности (если есть прогулки)
  if (totalWeeklyWalks > 0) {
    if (selectedPet.type === 'dog') {
      metricsHTML += `
        <div class="metric-card" style="flex: 1; min-width: 250px;">
          <div class="metric-value" style="font-size: 2.5rem;">${activityScore}%</div>
          <div class="metric-label" style="font-size: 1.2rem; margin-top: 10px;">Активность на прогулках</div>
          <div class="metric-subtext" style="font-size: 1rem; margin-top: 8px;">${this._getActivityStatus(activityScore)}</div>
          <div class="metric-subtext" style="font-size: 1rem; margin-top: 4px;">Всего: ${totalWeeklyWalks} мин/неделя</div>
        </div>
      `;
    } else {
      const activityLabel = selectedPet.type === 'cat' ? 'Активность кошки' : 
                           selectedPet.type === 'rabbit' ? 'Активность кролика' : 'Активность';
      
      metricsHTML += `
        <div class="metric-card" style="flex: 1; min-width: 250px;">
          <div class="metric-value" style="font-size: 2.5rem;">${totalWeeklyWalks} мин</div>
          <div class="metric-label" style="font-size: 1.2rem; margin-top: 10px;">${activityLabel}</div>
          <div class="metric-subtext" style="font-size: 1rem; margin-top: 8px;">Среднее: ${activityData.current} мин/день</div>
        </div>
      `;
    }
  }
  
  metricsContainer.innerHTML = metricsHTML;
}

  _getWeightChartData(pet) {
    if (!pet.photos || pet.photos.length === 0) {
      return [];
    }

    const sorted = [...pet.photos].sort((a, b) => {
      const [d1, m1, y1] = a.date.split('.').map(Number);
      const [d2, m2, y2] = b.date.split('.').map(Number);
      return new Date(y1, m1 - 1, d1) - new Date(y2, m2 - 1, d2);
    });

    const maxWeight = Math.max(...sorted.map(p => p.weight));

    return sorted.map(entry => {
      const [day, month, year] = entry.date.split('.');

      return {
        label: `${month}.${year}`,
        value: entry.weight,
        height: Math.max(20, (entry.weight / maxWeight) * 100 * 0.8)
      };
    });
  }

  _getActivityChartData(pet) {
    const activities = this._model.getActivities ? this._model.getActivities() : [];
    
    const petWalks = activities.filter(activity => 
      activity.type === 'walking' && 
      String(activity.petId) === String(pet.id)
    );
    
    console.log(`Прогулки для ${pet.name}:`, petWalks.length);
    
    // Создаем объект для хранения суммы по дням недели
    const daysOfWeek = {
      'Пн': 0,
      'Вт': 0,
      'Ср': 0,
      'Чт': 0,
      'Пт': 0,
      'Сб': 0,
      'Вс': 0
    };
    
    // Обрабатываем каждую прогулку
    petWalks.forEach(walk => {
      const walkDate = this._parseActivityDate(walk.date);
      if (!walkDate) {
        console.log('Не удалось распарсить дату:', walk.date);
        return;
      }
      
      const dayIndex = walkDate.getDay();
      
      const dayMap = {
        0: 'Вс',
        1: 'Пн', 
        2: 'Вт',
        3: 'Ср',
        4: 'Чт',
        5: 'Пт',
        6: 'Сб'
      };
      
      const dayName = dayMap[dayIndex] || 'Пн';
      const duration = parseInt(walk.duration) || 0;
      
      daysOfWeek[dayName] += duration;
    });
    
    // Для графика используем все 7 дней
    const allDays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
    const historyData = allDays.map(dayName => {
      const value = daysOfWeek[dayName] || 0;
      return { dayName, value };
    });
    
    // Находим максимальное значение для масштабирования
    const nonZeroValues = historyData.filter(d => d.value > 0).map(d => d.value);
    const maxValue = nonZeroValues.length > 0 ? Math.max(...nonZeroValues) : 60;
    
    const history = historyData.map(item => {
      let height = 20;
      if (item.value > 0 && maxValue > 0) {
        height = Math.max(20, (item.value / maxValue) * 80);
      }
      
      return {
        label: item.dayName,
        value: Math.round(item.value),
        height: height
      };
    });
    
    // Считаем среднюю длительность
    const daysWithWalks = history.filter(d => d.value > 0);
    const totalDuration = daysWithWalks.reduce((sum, d) => sum + d.value, 0);
    const current = daysWithWalks.length > 0 ? Math.round(totalDuration / daysWithWalks.length) : 0;
    
    return {
      current: current,
      history: history
    };
  }

  _parseActivityDate(dateStr) {
    if (!dateStr) return null;
    
    try {
      if (dateStr.includes('.')) {
        const parts = dateStr.split('.');
        if (parts.length === 3) {
          const day = parseInt(parts[0], 10);
          const month = parseInt(parts[1], 10) - 1;
          const year = parseInt(parts[2], 10);
          
          if (year < 100) {
            year += 2000;
          }
          
          return new Date(year, month, day);
        }
      }
      
      if (dateStr.includes('-')) {
        return new Date(dateStr);
      }
      
      const result = new Date(dateStr);
      
      if (isNaN(result.getTime())) {
        return null;
      }
      
      return result;
      
    } catch (error) {
      return null;
    }
  }


  _calculateHealthScore(pet) {
    const weight = parseFloat(pet.weight) || 0;
    
    let baseScore;
    let idealWeight;
    
    switch(pet.type) {
      case 'dog':
        baseScore = 75;
        idealWeight = 25;
        break;
      case 'cat':
        baseScore = 70;
        idealWeight = 4.5;
        break;
      case 'rabbit':
        baseScore = 65;
        idealWeight = 1.5;
        break;
      default:
        baseScore = 70;
        idealWeight = weight;
    }
    
    const weightDiff = Math.abs(weight - idealWeight);
    const weightPenalty = Math.min(30, weightDiff * 10);
    
    return Math.max(0, Math.min(100, baseScore - weightPenalty));
  }

  _calculateActivityScore(pet) {
    const activityData = this._getActivityChartData(pet);
    const totalMinutes = activityData.history.reduce((sum, day) => sum + day.value, 0);
    
    // Разные нормы для разных животных
    let weeklyNorm;
    switch(pet.type) {
      case 'dog':
        weeklyNorm = 300; // 60 мин * 5 дней
        break;
      case 'cat':
        weeklyNorm = 120; // 20-30 мин в день
        break;
      case 'rabbit':
        weeklyNorm = 180; // 30 мин * 6 дней
        break;
      default:
        weeklyNorm = 150;
    }
    
    const weeklyActivity = totalMinutes;
    let score = Math.min(100, Math.round((weeklyActivity / weeklyNorm) * 100));
    
    return Math.max(20, score);
  }

  _getHealthStatus(score) {
    if (score >= 85) return 'Отличное';
    if (score >= 70) return 'Хорошее';
    if (score >= 55) return 'Нормальное';
    return 'Требует внимания';
  }

  _getActivityStatus(score) {
    if (score >= 85) return 'Очень активен';
    if (score >= 70) return 'Активен';
    if (score >= 55) return 'Умеренно';
    return 'Мало активности';
  }

  _getActivityStatusForOther(score) {
    if (score >= 85) return 'Очень активный';
    if (score >= 70) return 'Активный';
    if (score >= 55) return 'Умеренная активность';
    return 'Низкая активность';
  }

  _bindEvents() {
    const selectorContainer = this.getElement().querySelector('#stats-pet-selector');
    
    if (selectorContainer) {
      selectorContainer.addEventListener('click', (e) => {
        const button = e.target.closest('.pet-option-small');
        if (button) {
          const petId = button.dataset.petId;
          this._selectPet(petId);
        }
      });
    }
  }

  _selectPet(petId) {
    if (this._compareIds(petId, this._selectedPetId)) {
      return;
    }
    
    this._selectedPetId = petId;
    
    const buttons = this.getElement().querySelectorAll('.pet-option-small');
    buttons.forEach(btn => {
      const isActive = this._compareIds(btn.dataset.petId, petId);
      btn.classList.toggle('active', isActive);
    });
    
    this._renderCharts();
    this._renderMetrics();
  }

  update() {
    console.log('StatsComponent: принудительное обновление');
    this._loadPets();
    this._lastActivitiesCount = this._getActivitiesCount();
    this._renderPetSelector();
    this._renderCharts();
    this._renderMetrics();
    this._bindEvents();
  }
}