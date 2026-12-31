// Tier 1, lesson 6: this & Binding
// Strings that hold HTML are trusted content. A block between ~~~ lines inside a note or prompt is rendered as code.
export default {
  id: 'this',
  tier: 1,
  n: 6,
  title: 'this & Binding',
  blurb: 'What this refers to, and how to keep it from getting lost',
  note: `
<p><code>this</code> is a special word available inside functions. It usually means "the object this function was called on". The catch: for normal functions, <code>this</code> isn't decided where the function is written but at the moment it's <b>called</b>, by <em>how</em> it's called.</p>
<h4>The rules</h4>
<ol>
<li><code>obj.method()</code>: called with a dot, so <code>this</code> is <code>obj</code>. This is the everyday case.</li>
<li><code>fn()</code>: called on its own, with nothing before a dot, so there's no object. <code>this</code> is <code>undefined</code> in modern code (strict mode, modules and classes). Old-style code gets the global object instead, which hides the bug.</li>
<li><code>fn.call(obj, a, b)</code> or <code>fn.apply(obj, [a, b])</code>: you choose <code>this</code> yourself for that one call.</li>
<li><code>fn.bind(obj)</code>: returns a new function whose <code>this</code> is always <code>obj</code>, however it's called.</li>
<li><code>new Fn()</code>: <code>this</code> is the brand-new object being built.</li>
</ol>
<h4>How this gets lost</h4>
<p>Taking a method off its object and calling it separately loses the object, because the call no longer has a dot:</p>
~~~
const user = { name: 'Ada', hi() { return this.name; } };
user.hi();                  // 'Ada'   called with a dot: this is user

const hi = user.hi;         // copy the function out
hi();                       // TypeError: this is undefined

setTimeout(user.hi, 100);   // same problem: called later, without user
~~~
<h4>Three fixes</h4>
<ul>
<li><code>const hi = user.hi.bind(user);</code> locks <code>this</code> to <code>user</code>.</li>
<li>Wrap the call so it keeps its dot: <code>setTimeout(() =&gt; user.hi(), 100);</code></li>
<li>Inside a method, use arrow functions for callbacks (see below).</li>
</ul>
<h4>Arrow functions don't have their own this</h4>
<p>An arrow function <code>() =&gt; ...</code> doesn't get a <code>this</code> of its own; it uses the <code>this</code> of the code around it. That makes arrows perfect for callbacks <em>inside</em> methods, and wrong <em>as</em> methods:</p>
~~~
const timer = {
  seconds: 0,
  start() {
    setInterval(() => { this.seconds++; }, 1000);   // good: this is timer
  },
  broken: () => this.seconds,                       // bad: this is NOT timer
};
~~~`,
  eye: "Whenever a method is handed over to be called later without its object, as in <code>items.map(obj.method)</code>, <code>addEventListener('click', obj.onClick)</code> or <code>setTimeout(obj.tick)</code>, assume <code>this</code> is lost until proven otherwise.",
  challenges: [
    {
      id: 'this-extract',
      type: 'mcq',
      title: 'The detached method',
      xp: 15,
      prompt: '<p>What does this print, line by line? (Code inside a <code>class</code> always follows the modern rules, so a call without a dot gets <code>this</code> as <code>undefined</code>.)</p>',
      code: `class Timer {
  constructor() { this.label = 'T'; }
  start() { return this.label; }
}

const t = new Timer();
const { start } = t;

try {
  console.log(start());
} catch (e) {
  console.log(e.name);
}
console.log(t.start());`,
      options: ['T, then T', 'undefined, then T', 'TypeError, then T', 'TypeError, then TypeError'],
      answer: 2,
      explain: 'The line <code>const { start } = t;</code> copies the <code>start</code> function out of <code>t</code>. Calling <code>start()</code> on its own has no dot, so <code>this</code> is <code>undefined</code>, and reading <code>this.label</code> throws a <code>TypeError</code>; the <code>catch</code> prints its name. <code>t.start()</code> has the dot, so <code>this</code> is <code>t</code> and it prints <code>T</code>.'
    },
    {
      id: 'this-arrow',
      type: 'mcq',
      title: 'Arrow vs regular',
      xp: 15,
      prompt: "<p>What does this print? (<code>'use strict'</code> switches on the modern rules, so a call without a dot gets <code>this</code> as <code>undefined</code>.)</p>",
      code: `'use strict';
const o = {
  v: 1,
  getA() { return (() => this.v)(); },
  getB() { return (function () { return this?.v; })(); },
};
console.log(o.getA(), o.getB());`,
      options: ['1 1', '1 undefined', 'undefined undefined', 'undefined 1'],
      answer: 1,
      explain: 'Inside <code>getA</code>, the arrow function has no <code>this</code> of its own, so it uses the <code>this</code> of <code>getA</code>, which is <code>o</code> because it was called as <code>o.getA()</code>. Result: 1. Inside <code>getB</code>, the inner <code>function</code> is a normal function called on its own, with no dot, so its <code>this</code> is <code>undefined</code>; <code>this?.v</code> then gives <code>undefined</code> instead of crashing.'
    },
    {
      id: 'this-bind',
      type: 'code',
      title: 'Rebuild bind()',
      xp: 45,
      prompt: `<p><code>fn.bind(obj)</code> is built into JavaScript. Write your own version, <code>myBind(fn, ctx, ...preset)</code>, <b>without using <code>.bind</code></b>. It returns a new function that, when called:</p>
<ul>
<li>runs <code>fn</code> with <code>this</code> set to <code>ctx</code>;</li>
<li>passes the <code>preset</code> arguments first, followed by any arguments given in the call;</li>
<li>returns whatever <code>fn</code> returns.</li>
</ul>
~~~
function greet(greeting, mark) {
  return greeting + ', ' + this.name + mark;
}
const hi = myBind(greet, { name: 'Ada' }, 'Hi');
hi('!');   // 'Hi, Ada!'
~~~`,
      starter: `function myBind(fn, ctx, ...preset) {
  // your code here
}`,
      hints: [
        'Return a function that collects its own arguments with a rest parameter: <code>function (...args) { }</code>.',
        '<code>fn.apply(ctx, list)</code> calls <code>fn</code> with <code>this</code> set to <code>ctx</code>, using the items of <code>list</code> as arguments. Build the list from the preset arguments followed by the new ones: <code>[...preset, ...args]</code>.'
      ],
      tests: `
function greet(greeting, mark) { return greeting + ', ' + this.name + mark; }
test('does not use .bind', () => assert(!/\\.\\s*bind\\s*\\(/.test(String(myBind)), 'Write the logic yourself'));
test('sets this', () => eq(myBind(greet, { name: 'Ada' })('Hi', '!'), 'Hi, Ada!'));
test('preset arguments come first', () => eq(myBind(greet, { name: 'Ada' }, 'Hi')('!'), 'Hi, Ada!'));
test('all arguments preset', () => eq(myBind(greet, { name: 'Bo' }, 'Yo', '?')(), 'Yo, Bo?'));
test('later this cannot override', () => { const holder = { name: 'Eve', say: myBind(greet, { name: 'Ada' }, 'Hi') }; eq(holder.say('!'), 'Hi, Ada!'); });
test('returns the result of fn', () => eq(myBind((a, b) => a * b, null, 3)(4), 12));`,
      solution: `function myBind(fn, ctx, ...preset) {
  return function (...args) {
    return fn.apply(ctx, [...preset, ...args]);
  };
}`,
      why: "<p>A bound function is just a closure: the returned function remembers <code>fn</code>, <code>ctx</code> and the preset arguments, and uses <code>apply</code> to choose <code>this</code> on every call. Because it always passes <code>ctx</code>, it doesn't matter how the returned function itself is called. (The real <code>bind</code> also handles being used with <code>new</code>, which is why its official description is longer.)</p>"
    }
  ]
};
