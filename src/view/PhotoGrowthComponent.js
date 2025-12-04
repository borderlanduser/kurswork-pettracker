import { AbstractComponent } from '../framework/view/abstract-component.js';

export class PhotoGrowthComponent extends AbstractComponent {
  constructor() {
    super();
  }

  getTemplate() {
    return `
      <section id="photos" class="container section">
        <div class="section-header">
          <h2>Фото и рост</h2>
          <p>Отслеживайте рост и развитие ваших питомцев</p>
        </div>
        <div id="photo-growth-content">
          <div id="buddy-photos" class="photos-grid"></div>
          <div id="lulu-photos" class="photos-grid"></div>
          <div id="caramel-photos" class="photos-grid"></div>
        </div>
      </section>
    `;
  }
}
