import { StubUseCase } from '../../tests/fakes/stub-use-case';
import { UnknownGameError, UseCaseByGame } from './use-case-by-game';

type Input = { readonly gameId: string };

describe('UseCaseByGame', () => {
  it('should_answer_with_the_use_case_of_the_input_game_when_several_games_are_registered', async () => {
    // Arrange
    const byGame = new UseCaseByGame<Input, string>(
      new Map([
        ['hexa-fit', StubUseCase.returning<Input, string>('fit')],
        ['hexa-sort', StubUseCase.returning<Input, string>('sort')],
      ]),
    );

    // Act
    const answer = await byGame.execute({ gameId: 'hexa-sort' });

    // Assert
    expect(answer).toBe('sort');
  });

  it('should_reject_with_unknown_game_when_the_game_has_no_use_case', async () => {
    // Arrange
    const byGame = new UseCaseByGame<Input, string>(new Map());

    // Act
    const answer = byGame.execute({ gameId: 'hexa-chess' });

    // Assert
    await expect(answer).rejects.toThrow(UnknownGameError);
  });
});
