// AbstractComponent.js
import { Observable } from '../observable.js';

export class AbstractComponent extends Observable {
  constructor() {
    super();
    this._element = null;
    this._eventHandlers = [];
  }

  getTemplate() {
    throw new Error('Abstract method not implemented: getTemplate');
  }

  getElement() {
    if (!this._element) {
      this._element = this._createElement(this.getTemplate());

      // Вызовим _afterCreate если он есть — это оживит модалки/компоненты
      if (typeof this._afterCreate === 'function') {
        try {
          this._afterCreate();
        } catch (err) {
        }
      }
    }
    return this._element;
  }

  removeElement() {
    this._removeEventHandlers();
    if (this._element) {
      this._element.remove();
      this._element = null;
    }
  }

  _createElement(template) {
    const newElement = document.createElement('div');
    newElement.innerHTML = template;
    return newElement.firstElementChild;
  }

  _addEventHandler(element, eventType, callback) {
    element.addEventListener(eventType, callback);
    this._eventHandlers.push({ element, eventType, callback });
  }

  _removeEventHandlers() {
    this._eventHandlers.forEach(({ element, eventType, callback }) => {
      element.removeEventListener(eventType, callback);
    });
    this._eventHandlers = [];
  }

  render(container) {
    const element = this.getElement();
    if (container && element.parentNode !== container) {
      container.append(element);
    }
    return element;
  }
}
