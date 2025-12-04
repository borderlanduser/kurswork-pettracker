export class Observable {
  constructor() {
    this._observers = new Map();
  }

  addObserver(eventType, callback) {
    if (!this._observers.has(eventType)) {
      this._observers.set(eventType, []);
    }
    this._observers.get(eventType).push(callback);
  }

  removeObserver(eventType, callback) {
    const observers = this._observers.get(eventType);
    if (!observers) {
      return;
    }

    this._observers.set(eventType, observers.filter((observer) => observer !== callback));
  }

  _notify(event, payload) {
    const observers = this._observers.get(event);
    if (!observers) {
      return;
    }

    observers.forEach((observer) => observer(payload));
  }
}