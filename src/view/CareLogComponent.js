import { AbstractComponent } from '../framework/view/abstract-component.js';

export class CareLogComponent extends AbstractComponent {
  constructor() {
    super();
  }

  getTemplate() {
    return `
      <section id="care-log" class="container section">
        <div class="section-header">
          <h2>Журнал ухода</h2>
          <p>Отслеживайте все процедуры по уходу за питомцами</p>
        </div>
        <!-- Контент журнала будет добавляться динамически -->
        <div class="tabs-container" id="care-log-content">
          <!-- Содержимое будет генерироваться через JS -->
        </div>
      </section>
    `;
  }
}