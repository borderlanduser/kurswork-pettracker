// src/Main.js
import { PetModel } from './model/PetModel.js';
import { PetTrackerPresenter } from './presenter/PetTrackerPresenter.js';

class PetTrackerApp {
  constructor() {
    this._model = new PetModel();
    this._presenter = null;
  }

  async init() {
    document.addEventListener('DOMContentLoaded', async () => {
      const appContainer = document.getElementById('app');
      
      // Показываем индикатор загрузки
      appContainer.innerHTML = `
        <div style="text-align:center; padding: 50px;">
          <h2>PetTracker</h2>
          <p>Загрузка данных с сервера...</p>
          <div class="spinner"></div>
          <style>
            .spinner {
              width: 40px;
              height: 40px;
              border: 4px solid #f3f3f3;
              border-top: 4px solid #E8A798;
              border-radius: 50%;
              animation: spin 1s linear infinite;
              margin: 20px auto;
            }
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          </style>
        </div>
      `;
      
      try {
        // ЗАГРУЖАЕМ ДАННЫЕ С API!
        
        await this._model.initialize();
        appContainer.innerHTML = '';
        
        // Создаем презентер
        this._presenter = new PetTrackerPresenter(this._model, appContainer);
        
        // Показываем статус API
        if (this._model.isApiAvailable()) {
          
        } else {
        }
        
      } catch (error) {
        appContainer.innerHTML = `
          <div style="text-align:center; padding: 50px; color: red;">
            <h2>Ошибка загрузки</h2>
            <p>${error.message}</p>
            <p>Проверьте подключение к интернету</p>
          </div>
        `;
      }
    });
  }
}

// Запуск
const app = new PetTrackerApp();
app.init();