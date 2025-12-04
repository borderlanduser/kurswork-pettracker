import { PetModel } from './model/PetModel.js';
import { PetTrackerPresenter } from './presenter/PetTrackerPresenter.js';

class PetTrackerApp {
  constructor() {
    this._model = new PetModel();
    this._presenter = null;
  }

  init() {
    document.addEventListener('DOMContentLoaded', () => {
      const appContainer = document.getElementById('app');
      
      if (!appContainer) {
        console.error('❌ App container not found!');
        return;
      }
      
      
      this._presenter = new PetTrackerPresenter(this._model, appContainer);
      
    });
  }
}

// Инициализация приложения
const app = new PetTrackerApp();
app.init();

// Экспорт для доступа из консоли (для отладки)
window.petTrackerApp = app;