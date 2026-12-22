import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatScore, largestGrades, scoreGrade } from './grades.ts';
import { gradeSpreadText, semesterChange } from './ringkasan.ts';

const counts = (S: number, A: number, B: number, C: number, D: number) => ({ S, A, B, C, D });

test('formatScore cuts down only where rounding would cross a grade line', () => {
  assert.equal(formatScore(2.9974), '2.99');
  assert.equal(formatScore(1.995), '1.99');
  assert.equal(formatScore(4.9999), '4.99');
  assert.equal(formatScore(2.9999999999999996), '2.99');
  assert.equal(formatScore(2.8367), '2.84');
  assert.equal(formatScore(0.9974), '1.00');
  assert.equal(formatScore(3), '3.00');
  assert.equal(formatScore(5), '5.00');
  assert.equal(formatScore(0), '0.00');
});

test('a shown score has the grade of the score behind it, for every score from 0 to 5', () => {
  let conflicts = 0;
  for (let i = 0; i <= 50000; i++) {
    const score = i / 10000;
    if (scoreGrade(Number(formatScore(score))) !== scoreGrade(score)) conflicts++;
  }
  assert.equal(conflicts, 0);
});

test('largestGrades: one, a tie, nobody scored', () => {
  assert.deepEqual(largestGrades(counts(0, 8, 106, 196, 22)), ['C']);
  assert.deepEqual(largestGrades(counts(0, 1, 40, 40, 5)), ['B', 'C']);
  assert.deepEqual(largestGrades(counts(0, 0, 0, 0, 0)), []);
});

test('Ringkasan: above half is a mayoritas', () => {
  assert.equal(
    gradeSpreadText(counts(0, 8, 106, 196, 22)),
    'Mayoritas berada di grade **C (Need Improvement)**, sebanyak **196 orang (59%)**. ' +
      'Selain itu, ada **106 karyawan (32%)** di grade B (Meet Expectation), **22 karyawan (7%)** di grade D (Under Performance), ' +
      'dan **8 karyawan (2%)** di grade A (Above Expectation). Tidak ada karyawan di grade S (Outstanding).',
  );
  assert.match(gradeSpreadText(counts(1, 9, 60, 25, 5)), /^Mayoritas berada di grade \*\*B \(Meet Expectation\)\*\*/);
});

test('Ringkasan: 45%, exactly half and a tie are not a mayoritas', () => {
  assert.match(
    gradeSpreadText(counts(0, 5, 35, 45, 15)),
    /^Grade terbanyak adalah \*\*C \(Need Improvement\)\*\*, sebanyak \*\*45 orang \(45%\)\*\*\. Selain itu/,
  );
  assert.doesNotMatch(gradeSpreadText(counts(0, 10, 40, 50, 0)), /Mayoritas/);
  assert.equal(
    gradeSpreadText(counts(0, 0, 50, 50, 0)),
    'Grade terbanyak adalah **B (Meet Expectation)** dan **C (Need Improvement)**, masing-masing **50 orang (50%)**. ' +
      'Tidak ada karyawan di grade S (Outstanding), A (Above Expectation), atau D (Under Performance).',
  );
});

test('Ringkasan: each grade is named once, and nobody scored has its own sentence', () => {
  for (const c of [counts(1, 2, 3, 4, 5), counts(4, 4, 4, 1, 0), counts(0, 0, 0, 7, 0), counts(2, 2, 2, 2, 2)]) {
    const text = gradeSpreadText(c);
    for (const name of ['S (Out', 'A (Above', 'B (Meet', 'C (Need', 'D (Under']) {
      assert.equal(text.split(name).length - 1, 1, `${name} in: ${text}`);
    }
  }
  assert.equal(gradeSpreadText(counts(0, 0, 0, 0, 0)), 'Belum ada karyawan yang memiliki grade.');
});

test('semester comparison describes a tie without suggesting movement', () => {
  assert.equal(semesterChange(20, 20, '20% di S1', '20% di S2'), 'tetap sebesar 20% di S1 dan 20% di S2');
  assert.equal(semesterChange(20, 30, '20%', '30%'), 'naik dari 20% menjadi 30%');
  assert.equal(semesterChange(30, 20, '30%', '20%'), 'turun dari 30% menjadi 20%');
});
