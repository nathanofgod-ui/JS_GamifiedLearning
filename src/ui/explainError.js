// Turns the error messages JavaScript and the test helpers produce into a plain-language note for beginners.
// Returns an HTML string, or null when there's nothing useful to add. Captured names are escaped.
import { esc } from '../highlight.js';

const code = s => '<code>' + esc(String(s)) + '</code>';

const RULES = [
  {
    re: /Cannot read propert(?:y|ies) of (undefined|null)(?: \(reading '([^']*)'\))?/,
    say: (m) => 'Your code tried to read ' + (m[2] ? code('.' + m[2]) + ' ' : 'a property ') + 'from ' + code(m[1]) +
      '. Something you expected to be an object is ' + code(m[1]) + ' instead. A common cause: a function that never reaches a ' +
      code('return') + ' gives back ' + code('undefined') + ', so there is nothing to read from.'
  },
  {
    re: /Cannot read property '([^']*)' of (undefined|null)/,
    say: (m) => 'Your code tried to read ' + code('.' + m[1]) + ' from ' + code(m[2]) + '. Something you expected to be an object is ' +
      code(m[2]) + ' instead. A common cause: a function that never reaches a ' + code('return') + ' gives back ' + code('undefined') + '.'
  },
  {
    re: /Cannot set propert(?:y|ies) of (undefined|null)(?: \(setting '([^']*)'\))?/,
    say: (m) => 'Your code tried to set ' + (m[2] ? code('.' + m[2]) + ' ' : 'a property ') + 'on ' + code(m[1]) +
      '. Something you expected to be an object is ' + code(m[1]) + ' instead.'
  },
  {
    re: /([\w$.[\]'"]+) is not a function/,
    say: (m) => code(m[1]) + ' is not a function, so it can\'t be called with ' + code('()') +
      '. Either the name is spelled differently from the instructions, or the object doesn\'t have a method with that name yet.'
  },
  {
    re: /([\w$]+) is not defined/,
    say: (m) => 'JavaScript can\'t find anything called ' + code(m[1]) + '. Check the spelling (names are case-sensitive) and that it\'s declared. ' +
      'If this is the function you\'re writing, its name must match the instructions exactly.'
  },
  {
    re: /Cannot access '([\w$]+)' before initialization/,
    say: (m) => code(m[1]) + ' was used before the line that declares it with ' + code('let') + ' or ' + code('const') +
      ' had run (the "temporal dead zone" from lesson 4). Move the declaration above the first use.'
  },
  {
    re: /Assignment to constant variable/,
    say: () => 'Your code gives a new value to a variable declared with ' + code('const') + '. Use ' + code('let') +
      ' if it needs to change, or store the new value in a new variable.'
  },
  {
    re: /Cannot (?:assign to read only property|add property|delete property|define property) '?([^':]*)'?|object is not extensible|Cannot freeze/,
    say: (m) => 'Your code tried to change ' + (m[1] ? code(m[1]) + ' on ' : '') + 'an object that the test froze to catch edits. ' +
      'Build and return a new object or array instead of changing the one you were given.'
  },
  {
    re: /Maximum call stack size exceeded/,
    say: () => 'A function kept calling itself without ever stopping. Make sure your recursion has a case where it returns without calling itself again.'
  },
  {
    re: /SyntaxError/,
    say: () => 'JavaScript couldn\'t read your code, so none of it ran. Look for a missing or extra bracket ' + code('( )') + ', brace ' +
      code('{ }') + ' or quote near where you last edited.'
  },
  {
    re: /^Received {2}undefined$/m,
    say: (m, msg) => (/^Checked: /m.test(msg) ? 'The value on the "Checked" line was ' : 'The value checked here was ') + code('undefined') +
      ', meaning "no value". If it\'s what a function or method gave back, that function probably has no ' + code('return') +
      ' (or one of its paths doesn\'t reach one). Any changes it made still happened; it just didn\'t give a value back.'
  },
];

export function explainError(message) {
  if (!message) return null;
  for (const rule of RULES) {
    const m = rule.re.exec(String(message));
    if (m) return rule.say(m, String(message));
  }
  return null;
}
