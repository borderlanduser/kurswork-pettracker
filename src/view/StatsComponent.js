import { AbstractComponent } from '../framework/view/abstract-component.js';

export class StatsComponent extends AbstractComponent {
  constructor(model) {
    super();
    this._model = model;
    this._selectedPetId = 1; // По умолчанию выбран первый питомец
    this._pets = [];
    setTimeout(() => this._afterCreate(), 0);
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
            <div class="pet-selector-small" id="stats-pet-selector">
              <!-- Кнопки будут добавляться динамически -->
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
    `;
  }

  _afterCreate() {
    this._pets = this._model.getPets();
    this._renderPetSelector();
    this._renderCharts();
    this._renderMetrics();
    this._bindEvents();
  }

  _renderPetSelector() {
    const selectorContainer = this.getElement().querySelector('#stats-pet-selector');
    
    if (!selectorContainer || this._pets.length === 0) return;

    selectorContainer.innerHTML = this._pets.map(pet => `
      <button class="pet-option-small ${pet.id === this._selectedPetId ? 'active' : ''}" 
              data-pet-id="${pet.id}">
        ${pet.name}
      </button>
    `).join('');
  }

  _renderCharts() {
    const chartsContainer = this.getElement().querySelector('#stats-charts');
    const selectedPet = this._pets.find(pet => pet.id === this._selectedPetId);
    
    if (!chartsContainer || !selectedPet) return;

    // Данные для графиков (можно заменить на реальные данные из модели)
    const weightData = this._getWeightData(selectedPet);
    const activityData = this._getActivityData(selectedPet);

    chartsContainer.innerHTML = `
      <div class="chart-container">
        <div class="chart-header">
          <div class="chart-title">Вес (кг)</div>
          <div class="chart-value">${weightData.current}</div>
        </div>
        <div class="chart">
          ${weightData.history.map((item, index) => `
            <div class="bar" style="height: ${item.height}%;" title="${item.month}: ${item.value}кг">
              <div class="bar-value">${item.value}</div>
              <div class="bar-label">${item.month}</div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="chart-container">
        <div class="chart-header">
          <div class="chart-title">Активность (мин/день)</div>
          <div class="chart-value">${activityData.current}</div>
        </div>
        <div class="chart">
          ${activityData.history.map((item, index) => `
            <div class="bar" style="height: ${item.height}%; background: var(--green-yellow);" title="${item.month}: ${item.value}мин">
              <div class="bar-value">${item.value}</div>
              <div class="bar-label">${item.month}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  _renderMetrics() {
    const metricsContainer = this.getElement().querySelector('#stats-metrics');
    const selectedPet = this._pets.find(pet => pet.id === this._selectedPetId);
    
    if (!metricsContainer || !selectedPet) return;

    // Расчет метрик (можно заменить на реальные расчеты)
    const vaccinationRate = this._calculateVaccinationRate(selectedPet);
    const walkRegularity = this._calculateWalkRegularity(selectedPet);

    metricsContainer.innerHTML = `
      <div class="metric-card">
        <div class="metric-value">${vaccinationRate}%</div>
        <div class="metric-label">Вакцинация по графику</div>
      </div>
      <div class="metric-card">
        <div class="metric-value">${walkRegularity}%</div>
        <div class="metric-label">Регулярность прогулок</div>
      </div>
    `;
  }

  _bindEvents() {
    const selectorContainer = this.getElement().querySelector('#stats-pet-selector');
    
    if (selectorContainer) {
      selectorContainer.addEventListener('click', (e) => {
        if (e.target.classList.contains('pet-option-small')) {
          const petId = parseInt(e.target.dataset.petId);
          this._selectPet(petId);
        }
      });
    }
  }

  _selectPet(petId) {
    this._selectedPetId = petId;
    
    // Обновляем активную кнопку
    const buttons = this.getElement().querySelectorAll('.pet-option-small');
    buttons.forEach(btn => {
      btn.classList.toggle('active', parseInt(btn.dataset.petId) === petId);
    });
    
    // Перерисовываем графики и метрики
    this._renderCharts();
    this._renderMetrics();
    
  }

  // Вспомогательные методы для генерации данных
  _getWeightData(pet) {
    // Пример данных - можно заменить на реальные из модели
    const baseWeight = pet.type === 'dog' ? 20 : pet.type === 'cat' ? 4 : 1;
    const fluctuation = pet.type === 'dog' ? 2 : pet.type === 'cat' ? 0.5 : 0.2;
    
    const months = ['Май', 'Июнь', 'Июль', 'Авг', 'Сен'];
    const history = months.map((month, index) => {
      const value = (baseWeight + (Math.random() * fluctuation - fluctuation/2)).toFixed(1);
      const height = 40 + (index * 5); // Простая визуализация
      return { month, value, height };
    });
    
    return {
      current: history[history.length - 1].value,
      history
    };
  }

  _getActivityData(pet) {
    // Пример данных - можно заменить на реальные из модели
    const baseActivity = pet.type === 'dog' ? 45 : pet.type === 'cat' ? 20 : 5;
    const fluctuation = pet.type === 'dog' ? 15 : pet.type === 'cat' ? 10 : 3;
    
    const months = ['Май', 'Июнь', 'Июль', 'Авг', 'Сен'];
    const history = months.map((month, index) => {
      const value = Math.round(baseActivity + (Math.random() * fluctuation - fluctuation/2));
      const height = 30 + (index * 8); // Простая визуализация
      return { month, value, height };
    });
    
    return {
      current: history[history.length - 1].value,
      history
    };
  }

  _calculateVaccinationRate(pet) {
    // Простой расчет - можно заменить на реальную логику
    return pet.lastVetVisit && pet.lastVetVisit !== '-' ? 100 : 75;
  }

  _calculateWalkRegularity(pet) {
    // Простой расчет - можно заменить на реальную логику
    return pet.type === 'dog' ? 92 : pet.type === 'cat' ? 60 : 40;
  }

  // Метод для обновления данных при изменении в модели
  updateStats() {
    this._pets = this._model.getPets();
    this._renderPetSelector();
    this._renderCharts();
    this._renderMetrics();
  }
}