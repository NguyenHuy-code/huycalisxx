import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateBmi,
  calculateCompletionRate,
  calculateMacros,
  calculateXpLevel,
  estimateWorkoutVolume,
  formatTimerSeconds,
  sanitizeId,
} from './calisthenicsMath';

test('calculateBmi classifies body mass categories accurately', () => {
  const normal = calculateBmi(68, 175);
  assert.equal(normal.bmi, 22.2);
  assert.equal(normal.category, 'Bình thường');

  const under = calculateBmi(50, 175);
  assert.equal(under.category, 'Thiếu cân');

  const over = calculateBmi(82, 175);
  assert.equal(over.category, 'Thừa cân');

  const obese = calculateBmi(100, 175);
  assert.equal(obese.category, 'Béo phì');
});

test('calculateMacros computes consistent Mifflin-St Jeor TDEE and macros', () => {
  const cut = calculateMacros({
    weightKg: 70,
    heightCm: 175,
    age: 22,
    sex: 'male',
    activity: 'moderate',
    goal: 'cut',
  });
  assert.equal(cut.bmr, 1689);
  assert.equal(cut.tdee, 2618);
  assert.equal(cut.targetCalories, 2218);
  assert.equal(cut.proteinG, 154);
  assert.equal(cut.waterMl, 2660);
  assert.ok(cut.carbsG > 0);
  assert.ok(cut.fatG > 0);
});

test('calculateXpLevel handles level rollovers and titles', () => {
  const lv1 = calculateXpLevel(250);
  assert.equal(lv1.level, 1);
  assert.equal(lv1.progressPct, 50);

  const lv3 = calculateXpLevel(1250);
  assert.equal(lv3.level, 3);
  assert.equal(lv3.currentLevelXp, 250);
  assert.equal(lv3.title, 'Vận động viên trung cấp');

  const clamped = calculateXpLevel(-100);
  assert.equal(clamped.level, 1);
  assert.equal(clamped.currentLevelXp, 0);
});

test('formatTimerSeconds formats mm:ss with clamping', () => {
  assert.equal(formatTimerSeconds(0), '00:00');
  assert.equal(formatTimerSeconds(95), '01:35');
  assert.equal(formatTimerSeconds(-5), '00:00');
});

test('calculateCompletionRate and estimateWorkoutVolume stay within bounds', () => {
  assert.equal(calculateCompletionRate(0, 0), 0);
  assert.equal(calculateCompletionRate(3, 6), 50);
  assert.equal(calculateCompletionRate(10, 6), 100);

  const vol = estimateWorkoutVolume([
    { sets: 4, reps: '8' },
    { sets: 3, reps: '12' },
  ]);
  assert.equal(vol.totalSets, 7);
  assert.equal(vol.estimatedMinutes, 26);
});

test('sanitizeId strips invalid characters safely', () => {
  assert.equal(sanitizeId('My Pull Up #1!'), 'my-pull-up-1');
  assert.equal(sanitizeId('***'), 'item');
});
