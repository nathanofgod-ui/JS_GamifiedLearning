// Tier 1, lesson 4: Scope & Hoisting
// Strings that hold HTML are trusted content. A block between ~~~ lines inside a note or prompt is rendered as code.
export default {
  id: 'scope',
  tier: 1,
  n: 4,
  title: 'Scope & Hoisting',
  blurb: 'Where a variable is visible, and when it exists: var, let and const',
  note: `
<p><b>Scope</b> is the region of code where a name is visible. <b>Hoisting</b> is about <em>when</em> a name exists: JavaScript sets up all the names in a block or function before running any of its code. Together they explain most "why is this undefined?" bugs.</p>
<h4>Three ways to declare a variable</h4>
<ul>
<li><code>let</code> and <code>const</code> are visible only inside the nearest pair of curly braces <code>{ }</code>, called a <b>block</b>: the body of an <code>if</code>, a loop or a function. Use <code>const</code> by default, and <code>let</code> when you'll reassign the variable.</li>
<li><code>var</code> is the old way. It ignores blocks and is visible in the whole function. You'll see it in older code and in AI output; avoid it in new code.</li>
</ul>
~~~
if (true) {
  let inside = 1;
  var leaky = 2;
}
console.log(leaky);    // 2   var escaped the block
console.log(inside);   // ReferenceError: inside is not defined
~~~
<h4>Using a name before its line</h4>
<ul>
<li>A <code>var</code> exists from the start of its function, holding <code>undefined</code> until its line runs. Reading it early quietly gives <code>undefined</code>.</li>
<li>A <code>let</code> or <code>const</code> also exists from the start, but reading it before its line throws a <code>ReferenceError</code>. The stretch of code before the declaration is called the <b>temporal dead zone</b>. The error is a feature: it points straight at the mistake.</li>
<li>A function written as <code>function name() { }</code> (a <b>function declaration</b>) can be called from above the line where it's written. A function stored in a variable, like <code>const name = () =&gt; { }</code>, can't.</li>
</ul>
~~~
console.log(a);   // undefined   (var, read early)
var a = 1;

sayHi();          // works: function declarations are set up first
function sayHi() { console.log('hi'); }

console.log(b);   // ReferenceError   (let, read before its line)
let b = 2;
~~~
<h4>Functions remember variables, not values</h4>
<p>A function created inside other code can use the variables around it. It remembers the <em>variable itself</em>, not the value it had at that moment, so if the variable changes later, the function sees the new value.</p>
<p>This matters in loops. With <code>var</code> there's only one loop variable, shared by every pass through the loop. With <code>let</code>, each pass gets its own fresh copy.</p>
~~~
const fns = [];
for (var i = 0; i < 3; i++) fns.push(() => i);
fns.map(f => f());   // [3, 3, 3]   one shared i, which ended at 3

const gs = [];
for (let j = 0; j < 3; j++) gs.push(() => j);
gs.map(g => g());    // [0, 1, 2]   each pass had its own j
~~~
<p>Note that <code>const</code> protects the name, not the value: <code>const list = []; list.push(1);</code> is fine. You just can't write <code>list = somethingElse</code>.</p>`,
  eye: "Look for <code>var</code>, especially in loops that create functions (event handlers, timers, callbacks): every one of those functions will share the same variable. Also be suspicious of code that reads a variable above the line where it's declared, even if it happens to work.",
  challenges: [
    {
      id: 'scope-tdz',
      type: 'mcq',
      title: 'Hoisting vs the dead zone',
      xp: 15,
      prompt: '<p>What does this print, line by line?</p>',
      code: `console.log(a);
var a = 1;

try {
  console.log(b);
} catch (e) {
  console.log(e.name);
}
let b = 2;`,
      options: [
        '1, then 2',
        'undefined, then ReferenceError',
        'ReferenceError, then ReferenceError',
        'undefined, then undefined'
      ],
      answer: 1,
      explain: "<code>var a</code> already exists when the first line runs, holding <code>undefined</code>, so that's what prints. <code>let b</code> also exists, but it can't be read until its own line runs (the temporal dead zone), so reading it throws a <code>ReferenceError</code>, and the <code>catch</code> prints the error's name."
    },
    {
      id: 'scope-loop',
      type: 'mcq',
      title: 'The loop trap',
      xp: 15,
      prompt: '<p>What does this print?</p>',
      code: `const fns = [];
for (var i = 0; i < 3; i++) {
  fns.push(() => i);
}
console.log(fns.map(f => f()));`,
      options: ['[0, 1, 2]', '[3, 3, 3]', '[2, 2, 2]', '[undefined, undefined, undefined]'],
      answer: 1,
      explain: '<code>var i</code> creates one variable for the whole loop. All three arrow functions remember that same variable. They only run after the loop has finished, and by then <code>i</code> is 3, so each one returns 3.'
    },
    {
      id: 'scope-fix',
      type: 'code',
      title: 'Fix the shared variable',
      xp: 30,
      prompt: "<p>The function below should return a list of <code>n</code> functions, where the function at position <code>k</code> returns <code>k</code>. So <code>makeGetters(3)</code> should give three functions that return 0, 1 and 2. Right now they all return the same number: it has the loop bug you just saw. Fix it without changing the function's name or what it returns.</p>",
      starter: `function makeGetters(n) {
  const getters = [];
  for (var i = 0; i < n; i++) {
    getters.push(() => i);
  }
  return getters;
}`,
      hints: [
        'The problem is that all the functions share one <code>i</code>. You need each pass through the loop to have its own.',
        "Changing one word in the loop's first line does it. Once it passes, make sure you can say <em>why</em>."
      ],
      tests: `
test('each getter returns its own index', () => eq(makeGetters(3).map(f => f()), [0, 1, 2]));
test('longer arrays', () => eq(makeGetters(6).map(f => f()), [0, 1, 2, 3, 4, 5]));
test('zero getters', () => eq(makeGetters(0), []));
test('getters are independent of call order', () => { const g = makeGetters(4); eq([g[3](), g[0](), g[2](), g[1]()], [3, 0, 2, 1]); });`,
      solution: `function makeGetters(n) {
  const getters = [];
  for (let i = 0; i < n; i++) {
    getters.push(() => i);
  }
  return getters;
}`,
      why: '<p>With <code>let</code> in the first line of a <code>for</code> loop, each pass through the loop gets its own <code>i</code>. Each arrow function remembers the <code>i</code> from its own pass, so they return 0, 1 and 2 instead of all sharing the final value.</p>'
    },
    {
      id: 'scope-review',
      type: 'review',
      title: 'AI review: shared ids',
      xp: 40,
      context: '<p>You asked an AI assistant for a factory that creates ID generators: one for cards giving <code>card-1, card-2, ...</code>, another for columns giving <code>col-1, col-2, ...</code>.</p>',
      prompt: "<p><b>What it should do:</b> <code>createIdGenerator(prefix)</code> returns a function. Each time you call that function, it returns the next ID, <code>prefix + '-' + n</code>, with <code>n</code> starting at 1. Each generator counts on its own.</p>",
      code: `let nextId = 1;

function createIdGenerator(prefix) {
  return function () {
    return prefix + '-' + nextId++;
  };
}`,
      question: 'What is wrong with this code?',
      options: [
        'nextId++ gives back the increased value, so the first ID is prefix-2',
        'nextId is declared outside the factory, so every generator shares one counter',
        'The inner function needs .bind(prefix) to remember the prefix',
        'nextId should be declared with var so that it is hoisted'
      ],
      answer: 1,
      diagnosis: '<p>Each call to <code>createIdGenerator</code> makes a new inner function that remembers its own <code>prefix</code>. But they all use the <b>same</b> <code>nextId</code>, declared once at the top of the file. The first generator works fine in a quick test; the second one carries on counting from wherever the first one stopped. (<code>nextId++</code> gives back the old value and then increases it, so the first ID really is 1.)</p>',
      hints: [
        'Each generator needs its own counter. Which code runs once every time <code>createIdGenerator</code> is called?'
      ],
      tests: `
test('counts from 1', () => { const g = createIdGenerator('card'); eq([g(), g(), g()], ['card-1', 'card-2', 'card-3']); });
test('generators are independent', () => { const a = createIdGenerator('a'); const b = createIdGenerator('b'); a(); a(); eq(b(), 'b-1'); eq(a(), 'a-3'); });
test('a new generator starts fresh', () => { createIdGenerator('x')(); eq(createIdGenerator('x')(), 'x-1'); });`,
      solution: `function createIdGenerator(prefix) {
  let nextId = 1;             // one counter per generator
  return function () {
    return prefix + '-' + nextId++;
  };
}`,
      why: '<p>Where you declare a variable decides how many copies of it exist. Declared inside the factory, a new <code>nextId</code> is created on every call, and only the function returned by that call can see it.</p>'
    }
  ]
};
