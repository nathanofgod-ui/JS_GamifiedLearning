// Tier 1, lesson 5: Functions & Closures
// Strings that hold HTML are trusted content. A block between ~~~ lines inside a note or prompt is rendered as code.
export default {
  id: 'closures',
  tier: 1,
  n: 5,
  title: 'Functions & Closures',
  blurb: 'Functions that remember: private state, once() and memoize()',
  note: `
<p>In JavaScript, functions are values. You can store them in variables, pass them to other functions, and return them from functions. When a function is created inside another function, it keeps access to the variables around it, even after the outer function has finished running. A function together with the variables it remembers is called a <b>closure</b>.</p>
~~~
function makeAdder(n) {
  return x => x + n;          // this inner function remembers n
}
const add5 = makeAdder(5);   // makeAdder has finished...
add5(10);                    // ...but add5 still knows n is 5: 15
~~~
<h4>Private state</h4>
<p>Variables declared inside a function can't be reached from outside it. If you hand out functions that use those variables, they become the only way in. That's how you make data private without classes:</p>
~~~
function makeCounter() {
  let count = 0;   // nobody outside can touch this directly
  return { inc: () => ++count, value: () => count };
}
const c = makeCounter();
c.inc();
c.inc();
c.value();   // 2
c.count;     // undefined: there's no such property
~~~
<p>Each call to <code>makeCounter</code> creates a brand-new <code>count</code>, so two counters never interfere with each other.</p>
<h4>Patterns you'll meet constantly</h4>
<ul>
<li><b>Factory</b>: a function that builds and returns an object or a function, like <code>makeCounter</code>.</li>
<li><b>Wrapper</b>: a function that takes a function and returns a new one that adds some behaviour, such as caching, logging or retrying. <code>once</code> and <code>memoize</code> in this lesson are wrappers.</li>
<li><b>Callback</b>: a function you hand over to be called later, like an event handler or a timer. It can use the variables from where it was written.</li>
</ul>
<h4>Writing a good wrapper</h4>
<ul>
<li>Collect all the arguments with a <b>rest parameter</b>: <code>function (...args)</code> gathers whatever was passed into an array called <code>args</code>.</li>
<li>Call the original function with those arguments and return its result. To also pass on <code>this</code> (lesson 6), use <code>fn.apply(this, args)</code>: it calls <code>fn</code> with a chosen <code>this</code> and an array of arguments.</li>
<li>A closure keeps its variables alive as long as the function exists, so a cache stored in a closure keeps growing until the function itself is thrown away.</li>
</ul>`,
  eye: 'For any function that returns another function, ask: which variables does the inner function remember, who else can reach them, and is that state created fresh for each call or shared by everyone?',
  challenges: [
    {
      id: 'closure-counter',
      type: 'code',
      title: 'Counter factory',
      xp: 40,
      prompt: `<p>Write <code>makeCounter(start = 0, step = 1)</code>. It returns an object with exactly four methods and <b>no other properties</b>:</p>
<ul>
<li><code>inc()</code> adds <code>step</code> to the count and returns the new count</li>
<li><code>dec()</code> subtracts <code>step</code> and returns the new count</li>
<li><code>reset()</code> sets the count back to <code>start</code> and returns it</li>
<li><code>value()</code> returns the current count</li>
</ul>
<p>The count must be truly private: no property of the returned object may show it or let someone change it. Two counters must not affect each other.</p>`,
      starter: `function makeCounter(start = 0, step = 1) {
  // your code here
}`,
      hints: [
        'Inside <code>makeCounter</code>, create a variable: <code>let count = start;</code>. The methods you return will remember it.',
        "Return an object containing the four methods, for example <code>inc() { count += step; return count; }</code>. Don't put <code>count</code> itself on the object."
      ],
      tests: `
test('defaults', () => { const c = makeCounter(); eq(c.value(), 0); eq(c.inc(), 1); eq(c.inc(), 2); eq(c.dec(), 1); });
test('custom start and step', () => { const c = makeCounter(10, 5); eq(c.inc(), 15); eq(c.dec(), 10); eq(c.dec(), 5); });
test('reset', () => { const c = makeCounter(7); c.inc(); c.inc(); eq(c.reset(), 7); eq(c.value(), 7); });
test('counters are independent', () => { const a = makeCounter(); const b = makeCounter(); a.inc(); a.inc(); eq(b.value(), 0); eq(a.value(), 2); });
test('only the four methods exist', () => eq(Object.keys(makeCounter()).sort(), ['dec', 'inc', 'reset', 'value']));
test('count is private', () => { const c = makeCounter(3); for (const k of Object.keys(c)) assert(typeof c[k] === 'function', k + ' should be a function'); eq(c.value(), 3); });`,
      solution: `function makeCounter(start = 0, step = 1) {
  let count = start;
  return {
    inc() { count += step; return count; },
    dec() { count -= step; return count; },
    reset() { count = start; return count; },
    value() { return count; },
  };
}`,
      why: "<p>Each call to <code>makeCounter</code> creates a fresh <code>count</code> variable. The four methods are created during the same call, so they remember that particular <code>count</code>, and they're the only code that can reach it. That's the closure version of a private field.</p>"
    },
    {
      id: 'closure-once',
      type: 'code',
      title: 'once()',
      xp: 40,
      prompt: `<p>Write <code>once(fn)</code>. It returns a new function that:</p>
<ul>
<li>the first time it's called, calls <code>fn</code> (passing on all the arguments and <code>this</code>) and remembers what <code>fn</code> returned;</li>
<li>every later time, returns that same first result without calling <code>fn</code> again.</li>
</ul>
<p>This is useful for setup work that must only happen once. Each call to <code>once</code> makes an independent wrapper: two wrappers made from two functions each run their own function once.</p>`,
      starter: `function once(fn) {
  // your code here
}`,
      hints: [
        'You need two variables inside <code>once</code>: a flag that says whether <code>fn</code> has run yet, and a place to keep its result.',
        'Return a regular <code>function (...args) { }</code>, not an arrow function, so it receives its own <code>this</code>. Call the original with <code>fn.apply(this, args)</code>.'
      ],
      tests: `
test('calls fn only once', () => { let n = 0; const f = once(() => ++n); f(); f(); f(); eq(n, 1); });
test('returns the first result every time', () => { let n = 0; const f = once(() => ++n * 10); eq(f(), 10); eq(f(), 10); });
test('passes arguments on the first call', () => { const f = once((a, b) => a + b); eq(f(2, 3), 5); eq(f(100, 100), 5); });
test('a first result of undefined is still remembered', () => { let n = 0; const f = once(() => { n++; }); f(); f(); eq(n, 1); });
test('keeps this', () => { const o = { x: 7, get: once(function () { return this.x; }) }; eq(o.get(), 7); });
test('separate wrappers are independent', () => { let n = 0; const a = once(() => ++n); const b = once(() => ++n); a(); b(); eq(n, 2); });`,
      solution: `function once(fn) {
  let called = false;
  let result;
  return function (...args) {
    if (!called) {
      called = true;
      result = fn.apply(this, args);
    }
    return result;
  };
}`,
      why: "<p>The flag and the result live in the closure, so they survive between calls. Using a separate <code>true</code>/<code>false</code> flag, instead of checking whether the result is <code>undefined</code>, matters for functions that return nothing: otherwise they'd run again on every call.</p>"
    },
    {
      id: 'closure-memo',
      type: 'code',
      title: 'memoize()',
      xp: 45,
      prompt: `<p><b>Memoizing</b> means storing a function's results so it doesn't redo work for inputs it has already seen. Write <code>memoize(fn)</code>. It returns a new function that:</p>
<ul>
<li>the first time it sees a set of arguments, calls <code>fn</code> and stores the result;</li>
<li>the next time it gets the same arguments, returns the stored result without calling <code>fn</code>.</li>
</ul>
<p>Different arguments, including the same ones in a different order, get separate entries. A stored result of <code>undefined</code> still counts as stored. Each memoized function has its own storage: two functions made with <code>memoize</code> never share results.</p>`,
      starter: `function memoize(fn) {
  // your code here
}`,
      hints: [
        'A <code>Map</code> works well as the storage: <code>cache.set(key, value)</code>, <code>cache.has(key)</code> and <code>cache.get(key)</code>. You need one key that represents the whole list of arguments.',
        "<code>JSON.stringify(args)</code> turns the array of arguments into text, such as <code>'[2,3]'</code>, which makes a good key: <code>(2, 3)</code> and <code>(3, 2)</code> give different text.",
        'Check with <code>cache.has(key)</code>, not with <code>cache.get(key) !== undefined</code>, so that a stored <code>undefined</code> is still found.'
      ],
      tests: `
test('caches by argument', () => { let calls = 0; const sq = memoize(x => { calls++; return x * x; }); eq(sq(4), 16); eq(sq(4), 16); eq(calls, 1); });
test('new arguments run again', () => { let calls = 0; const sq = memoize(x => { calls++; return x * x; }); sq(2); sq(3); sq(2); eq(calls, 2); });
test('multiple arguments', () => { let calls = 0; const sub = memoize((a, b) => { calls++; return a - b; }); eq(sub(5, 3), 2); eq(sub(3, 5), -2); eq(sub(5, 3), 2); eq(calls, 2); });
test('undefined results are cached', () => { let calls = 0; const f = memoize(() => { calls++; }); f(); f(); eq(calls, 1); });
test('each memoized function has its own cache', () => { let a = 0, b = 0; const fa = memoize(x => { a++; return x; }); const fb = memoize(x => { b++; return x; }); fa(1); fb(1); eq([a, b], [1, 1]); });`,
      solution: `function memoize(fn) {
  const cache = new Map();
  return function (...args) {
    const key = JSON.stringify(args);
    if (cache.has(key)) return cache.get(key);
    const result = fn.apply(this, args);
    cache.set(key, result);
    return result;
  };
}`,
      why: "<p>The cache is a variable in the closure, so it lasts as long as the memoized function and isn't shared with any other memoized function. The key is the text version of the arguments. That has limits: two different objects with the same contents get the same key, for example. This lesson's AI review shows a sturdier approach.</p>"
    },
    {
      id: 'closure-review',
      type: 'review',
      title: 'AI review: memoize by key',
      xp: 55,
      context: '<p>You asked an AI assistant for a general-purpose <code>memoize</code> that works with any number of arguments. It produced a compact version that builds a text key.</p>',
      prompt: "<p><b>What it should do:</b> <code>memoize(fn)</code> stores results by the exact list of arguments. Two calls share a stored result only if they have the same number of arguments and each argument is the same value (objects only count as the same if they're the very same object). Falsy results, like <code>0</code>, are stored too. <code>this</code> is passed on to <code>fn</code>.</p>",
      code: `function memoize(fn) {
  const cache = {};
  return function (...args) {
    const key = args.join(',');
    if (cache[key]) return cache[key];
    return (cache[key] = fn.apply(this, args));
  };
}`,
      question: 'What is wrong with this code?',
      options: [
        'Different calls produce the same key, such as (1, 2) and ("1,2") or any two objects; and falsy results are never treated as stored',
        'The cache must be created inside the returned function to be private',
        'fn.apply(this, args) loses this because of the rest parameter',
        'An assignment gives back undefined, so the first call returns nothing'
      ],
      answer: 0,
      diagnosis: "<p><code>args.join(',')</code> turns very different argument lists into the same text: <code>(1, 2)</code>, <code>('1,2')</code> and <code>([1, 2])</code> all become <code>'1,2'</code>, and every object becomes <code>'[object Object]'</code>. So different calls receive each other's answers. And <code>if (cache[key])</code> only finds truthy results: a stored <code>0</code> or <code>''</code> looks missing and is recomputed every time. The other options are wrong: an assignment does give back the assigned value, and <code>this</code> is passed on correctly.</p>",
      hints: [
        'Instead of one text key, use a chain of <code>Map</code>s, one level per argument. A <code>Map</code> can use any value as a key, including objects, and compares keys properly.',
        "At the end of the chain, store the result under a key that no argument can ever be: <code>const RESULT = Symbol('result');</code>. Check with <code>has</code>, not with a truthiness check."
      ],
      tests: `
test('caches repeat calls', () => { let n = 0; const f = memoize((a, b) => { n++; return a + b; }); eq(f(1, 2), 3); eq(f(1, 2), 3); eq(n, 1); });
test('different argument lists do not collide', () => { const f = memoize((...xs) => xs.length); eq(f(1, 2), 2); eq(f('1,2'), 1); eq(f([1, 2]), 1); });
test('objects are matched by identity', () => { const f = memoize(o => o.v); const a = { v: 'a' }, b = { v: 'b' }; eq(f(a), 'a'); eq(f(b), 'b'); });
test('falsy results are cached', () => { let n = 0; const f = memoize(() => { n++; return 0; }); f(); f(); f(); eq(n, 1); });
test('argument count matters', () => { let n = 0; const f = memoize((...xs) => ++n); f(1); f(1, undefined); eq(n, 2); });
test('this is passed through', () => { const o = { k: 2, m: memoize(function (x) { return x * this.k; }) }; eq(o.m(3), 6); });`,
      solution: `function memoize(fn) {
  const root = new Map();
  const RESULT = Symbol('result');      // no argument can ever equal this key
  return function (...args) {
    let node = root;
    for (const arg of args) {
      if (!node.has(arg)) node.set(arg, new Map());
      node = node.get(arg);
    }
    if (node.has(RESULT)) return node.get(RESULT);
    const result = fn.apply(this, args);
    node.set(RESULT, result);
    return result;
  };
}`,
      why: '<p>A chain of <code>Map</code>s compares each argument as a real value instead of turning it into text, and the depth you reach encodes how many arguments there were. Checking <code>has</code> instead of truthiness is the same <code>||</code> versus <code>??</code> lesson from lesson 3, in a different form.</p>'
    }
  ]
};
