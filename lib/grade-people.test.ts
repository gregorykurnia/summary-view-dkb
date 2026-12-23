import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Grade } from './grades.ts';
import { peopleWithGrade, roleOf } from './grade-people.ts';

const person = (name: string, grade: Grade, year: number | null) => ({ name, grade, year, team: 'Stores', division: 'Commercial', position: 'Staff' });

test('a grade lists only its own people, highest score first, ties by name', () => {
  const people = [person('Cici', 'B', 3.1), person('Budi', 'B', 3.4), person('Adi', 'B', 3.1), person('Dewi', 'C', 2.9)];
  assert.deepEqual(peopleWithGrade(people, 'B').map(p => p.name), ['Budi', 'Adi', 'Cici']);
  assert.deepEqual(people.map(p => p.name), ['Cici', 'Budi', 'Adi', 'Dewi'], 'the list given stays in its order');
  assert.deepEqual(peopleWithGrade(people, 'S'), []);
});

test('people without a score go by name', () => {
  const people = [person('Cici', 'Resigned', null), person('Adi', 'Resigned', null), person('Budi', 'Partial', null)];
  assert.deepEqual(peopleWithGrade(people, 'Resigned').map(p => p.name), ['Adi', 'Cici']);
});

test('the role leaves out a team that repeats the division, position or chosen team, and anything missing', () => {
  const base = { ...person('Adi', 'B', 3), division: 'Commercial' };
  assert.equal(roleOf({ ...base, team: 'Distribution Centre' }), 'Staff · Distribution Centre');
  assert.equal(roleOf({ ...base, team: ' commercial' }), 'Staff');
  assert.equal(roleOf({ ...base, team: 'Operation Manager IV', position: 'Operation Manager IV' }), 'Operation Manager IV');
  assert.equal(roleOf({ ...base, team: 'sample room' }, 'Sample Room'), 'Staff');
  assert.equal(roleOf({ ...base, team: 'Stores', position: '' }), 'Stores');
  assert.equal(roleOf({ ...base, team: 'Commercial', position: '' }), '');
});
