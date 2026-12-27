import test from 'node:test';
import assert from 'node:assert/strict';
import {parseDate,daysUntil,extractRequirements,evaluateEligibility,readiness,makePlan,toCalendar,initDemo} from '../src/engine.js';
test('date validation rejects impossible dates; deadline comparison is timezone-stable',()=>{assert.equal(parseDate('2027-02-30'),null);assert.equal(daysUntil('2027-01-15','2027-01-01'),14);assert.equal(daysUntil('2026-12-31','2027-01-01'),-1)});
test('source lines preserved, duplicates omitted, optional requirements excluded',()=>{const r=extractRequirements('- Transcript\nTranscript\nOptional: letter');assert.equal(r.length,2);assert.equal(r[0].evidence,'- Transcript');assert.equal(r[1].optional,true);assert.deepEqual(readiness({requirements:r}),{required:1,ready:0,remaining:1,percent:0,optional:1})});
test('unknown GPA never treated as eligible and failed criteria override passing checks',()=>{const o={deadline:'2027-02-01',minGpa:3,stage:'undergraduate',country:'Pakistan'};assert.equal(evaluateEligibility({country:'Pakistan',stage:'undergraduate',gpa:''},o,'2027-01-01').verdict,'unknown');assert.equal(evaluateEligibility({country:'Pakistan',stage:'graduate',gpa:4},o,'2027-01-01').verdict,'not-met');assert.equal(evaluateEligibility({country:'Pakistan',stage:'undergraduate',gpa:3.2},o,'2027-01-01').verdict,'met')});
test('readiness metric is independent of eligibility',()=>{const o={requirements:[{status:'ready'},{status:'not-started'},{status:'ready',optional:true}]};assert.equal(readiness(o).percent,50)});
test('planner prioritizes earlier deadlines and detects overload',()=>{const o=[{id:'2',title:'B',deadline:'2027-01-10',requirements:[{id:'B',title:'B',effort:1}]},{id:'1',title:'A',deadline:'2027-01-01',requirements:[{id:'A',title:'A',effort:3}]}];const p=makePlan(o,'2027-01-01');assert.equal(p.tasks[0].requirement,'A');assert.equal(p.tasks[0].overCapacity,true);assert.ok(p.warnings.length);assert.match(toCalendar(p.tasks,new Date('2027-01-01')),/DTSTART;VALUE=DATE:20270101/)});
test('demo data explicitly marked fictional',()=>{assert.ok(initDemo(new Date('2027-01-01')).opportunities.every(o=>o.demo&&o.sourceNote.includes('fictional')))});

test('deadline eligibility distinguishes due today, expired and invalid dates', () => {
  const today = '2028-02-29';
  assert.equal(daysUntil('2028-03-01', today), 1);
  assert.equal(parseDate('2027-02-29'), null);
  for (const [deadline, expected] of [
    [today, 'met'],
    ['2028-02-28', 'not-met'],
    ['2028-02-30', 'unknown'],
    ['', 'unknown'],
  ]) {
    const result = evaluateEligibility({}, {deadline}, today);
    assert.equal(result.verdict, expected);
    assert.equal(result.checks.find(check => check.key === 'deadline').status, expected);
  }
});

test('GPA thresholds include equality and reject scores outside the recorded scale', () => {
  const today = '2027-01-01';
  const opportunity = {deadline: today, minGpa: 3};
  for (const [gpa, expected] of [
    ['3', 'met'], ['2.99', 'not-met'], ['4', 'met'],
    ['4.01', 'unknown'], ['-1', 'unknown'], ['not recorded', 'unknown'],
  ]) {
    assert.equal(evaluateEligibility({gpa}, opportunity, today).verdict, expected);
  }
  assert.equal(evaluateEligibility({gpa: '4'}, {...opportunity, minGpa: 4.1}, today).verdict, 'unknown');
  assert.equal(evaluateEligibility({gpa: '0'}, {...opportunity, minGpa: 0}, today).verdict, 'met');
});

test('residence matching trims and ignores case without treating a missing profile as eligible', () => {
  const today = '2027-01-01';
  const opportunity = {deadline: today, country: 'Pakistan, Malaysia', stage: 'undergraduate'};
  assert.equal(evaluateEligibility({country: ' MALAYSIA ', stage: 'undergraduate'}, opportunity, today).verdict, 'met');
  assert.equal(evaluateEligibility({country: '', stage: 'undergraduate'}, opportunity, today).verdict, 'unknown');
  assert.equal(evaluateEligibility({country: 'Canada', stage: 'undergraduate'}, opportunity, today).verdict, 'not-met');
  assert.equal(evaluateEligibility({country: 'Pakistan'}, opportunity, today).verdict, 'unknown');
});

test('planner warns for missing and expired deadlines and schedules only unfinished required work', () => {
  const today = '2027-01-01';
  const make = (id, deadline, requirements) => ({id, title: id, deadline, requirements});
  const task = (id, extra = {}) => ({id, title: id, effort: 1, status: 'not-started', ...extra});
  const result = makePlan([
    make('expired', '2026-12-31', [task('expired document')]),
    make('unknown', '', [task('undated document')]),
    make('current', today, [task('required'), task('optional', {optional: true}), task('complete', {status: 'ready'})]),
  ], today);
  assert.deepEqual(result.tasks.map(item => item.requirement), ['required']);
  assert.equal(result.tasks[0].start, today);
  assert.equal(result.tasks[0].finish, today);
  assert.equal(result.tasks[0].overCapacity, false);
  assert.deepEqual(result.warnings, [
    'unknown: deadline unknown for undated document',
    'expired: deadline passed for expired document',
  ]);
});

test('planner accepts a task finishing on its deadline and marks the next task overloaded', () => {
  const today = '2027-01-01';
  const result = makePlan([{
    id: 'opportunity', title: 'Opportunity', deadline: '2027-01-02',
    requirements: [
      {id: 'first', title: 'Letter', effort: 2, status: 'not-started'},
      {id: 'second', title: 'Form', effort: 1, status: 'not-started'},
    ],
  }], today);
  assert.deepEqual(result.tasks.map(({start, finish, overCapacity}) => ({start, finish, overCapacity})), [
    {start: '2027-01-01', finish: '2027-01-02', overCapacity: false},
    {start: '2027-01-03', finish: '2027-01-03', overCapacity: true},
  ]);
  assert.deepEqual(result.warnings, ['Form may not finish before 2027-01-02']);
});
