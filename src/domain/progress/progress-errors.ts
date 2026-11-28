export class InvalidGameIdError extends Error {
  constructor(value: string) {
    super(`Invalid game id: "${value}". Expected lowercase kebab-case, e.g. "hexa-lines".`);
    this.name = 'InvalidGameIdError';
  }
}
