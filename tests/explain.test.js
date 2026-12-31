// The plain-language notes shown under failing tests.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { explainError } from '../src/ui/explainError.js';

const cases = [
  ["Cannot read properties of undefined (reading 'balance')", /never reaches a <code>return<\/code>/],
  ["Cannot read properties of null (reading 'x')", /<code>null<\/code>/],
  ['w.add is not a function', /<code>w\.add<\/code> is not a function/],
  ['ReferenceError: makeWalet is not defined', /<code>makeWalet<\/code>/],
  ["ReferenceError: Cannot access 'b' before initialization", /temporal dead zone/],
  ['TypeError: Assignment to constant variable.', /<code>const<\/code>/],
  ["Cannot assign to read only property 'title' of object '#<Object>'", /froze/],
  ['Cannot add property 3, object is not extensible', /froze/],
  ['RangeError: Maximum call stack size exceeded', /recursion/],
  ["SyntaxError: Unexpected token '}'", /couldn't read your code/],
  ['Expected  10\nReceived  undefined', /checked here was <code>undefined<\/code>/],
  ['Checked: the value returned by w.add(5)\nExpected  15\nReceived  undefined', /"Checked" line was <code>undefined<\/code>.*no <code>return<\/code>/],
];
for (const [msg, re] of cases) test(msg.split('\n')[0], () => assert.match(explainError(msg), re));
test('unknown messages get no note', () => { assert.equal(explainError('Expected  3\nReceived  4'), null); assert.equal(explainError(''), null); });
test('captured names are escaped', () => { const html = explainError("Cannot read properties of undefined (reading '<img>')"); assert.match(html, /&lt;img&gt;/); assert.doesNotMatch(html, /<img>/); });
