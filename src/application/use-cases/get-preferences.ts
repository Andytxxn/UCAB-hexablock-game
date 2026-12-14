import { IUseCase } from '@/application/ports/in/use-case';
import {
  IPreferencesRepository,
  Preferences,
} from '@/application/ports/out/preferences-repository';

/** The player's preferences, or `defaults` (the device language, sound on) when none are saved. */
export class GetPreferencesUseCase implements IUseCase<void, Preferences> {
  constructor(
    private readonly preferences: IPreferencesRepository,
    private readonly defaults: Preferences,
  ) {}

  async execute(): Promise<Preferences> {
    return (await this.preferences.load()) ?? this.defaults;
  }
}
