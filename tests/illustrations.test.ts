import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ExerciseIllustration from '../src/components/ExerciseIllustration';
import { exercises } from '../src/program';

describe('prescribed exercise illustrations', () => {
  it('renders a specific labeled illustration for every prescribed exercise', () => {
    for (const exercise of Object.values(exercises)) {
      const markup = renderToStaticMarkup(createElement(ExerciseIllustration, { name: exercise.name }));
      expect(markup, exercise.name).toContain('<svg');
      expect(markup, exercise.name).not.toContain('No illustration available');
    }
  });

  it('does not present a guessed illustration for unknown names', () => {
    const markup = renderToStaticMarkup(createElement(ExerciseIllustration, { name: 'Unknown movement' }));
    expect(markup).not.toContain('<svg');
    expect(markup).toContain('No illustration available');
  });
});
