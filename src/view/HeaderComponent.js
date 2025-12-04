import { AbstractComponent } from '../framework/view/abstract-component.js';

export class HeaderComponent extends AbstractComponent {
  constructor() {
    super();
  }

  getTemplate() {
    return `
      <header class="header">
        <div class="header-top">
          <div class="user-account">
            <div class="user-avatar">
              <i class="fas fa-user"></i>
            </div>
            <span class="user-name">Сафия</span>
            
          </div>
        </div>
        
        <h1>PetTracker</h1>
        <p>Умный трекер для заботы о ваших питомцах. Отслеживайте здоровье, питание, рост и многое другое в одном месте.</p>
      </header>
    `;
  }
}