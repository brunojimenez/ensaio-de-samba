import { test, expect } from 'vitest';
import { X } from './motor';

test('el adelanto sube si el equipo se traba, y nunca baja ni pasa de 2 segundos', () => {
  expect(X.conviene(.35, .03)).toBe(.35);
  expect(X.conviene(.35, .3)).toBeCloseTo(.9);
  expect(X.conviene(1.5, .3)).toBe(1.5);
  expect(X.conviene(.8, 5)).toBe(2);
});
