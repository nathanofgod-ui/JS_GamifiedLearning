// Tier 1, lesson 1: Values & Types
// Strings that hold HTML are trusted content. A block between ~~~ lines inside a note or prompt is rendered as code.
export default {
  id: 'types',
  tier: 1,
  n: 1,
  title: 'Values & Types',
  blurb: 'The kinds of values, copies vs shared objects, and where typeof falls short',
  note: `
<p>Every value in JavaScript belongs to one of two families.</p>
<h4>Primitives: the simple values</h4>
<p>There are seven kinds of simple value, called <b>primitives</b>:</p>
<ul>
<li><code>number</code>: <code>42</code>, <code>3.14</code>, <code>-1</code></li>
<li><code>string</code>: text, like <code>'hello'</code></li>
<li><code>boolean</code>: <code>true</code> or <code>false</code></li>
<li><code>undefined</code>: "no value was given", for example a variable you never set or a property that doesn't exist</li>
<li><code>null</code>: "deliberately empty", a value you set on purpose to mean "nothing"</li>
<li><code>bigint</code>: whole numbers too big for <code>number</code>, written with an <code>n</code> on the end, like <code>10n</code></li>
<li><code>symbol</code>: unique labels; you'll rarely need them</li>
</ul>
<h4>Objects: everything else</h4>
<p>Arrays, functions, dates, maps, sets and plain <code>{ }</code> objects all belong to the second family: <b>objects</b>.</p>
<h4>Copies vs shared: the important difference</h4>
<p>When you assign a primitive to another variable, you get a <b>copy</b>. Changing one doesn't touch the other.</p>
<p>When you assign an object, you <b>don't</b> get a copy. Both names point at the <b>same</b> object, like two people holding the address of the same house. A change made through either name is visible through both.</p>
~~~
let x = 1;
let y = x;          // y gets its own copy of 1
y = 2;
console.log(x);     // 1   x is unaffected

const a = { n: 1 };
const b = a;        // b points at the same object as a
b.n = 2;
console.log(a.n);   // 2   one object, two names
~~~
<p>The same rule decides equality. Two primitives are equal when they hold the same value. Two objects are equal only when they're the very same object: <code>{} === {}</code> is <code>false</code>, because those are two different objects that happen to look alike.</p>
<h4>typeof: asking "what kind of value is this?"</h4>
<p><code>typeof</code> answers with a string: <code>typeof 42</code> is <code>'number'</code>, <code>typeof 'hi'</code> is <code>'string'</code>. It has blind spots worth memorising:</p>
<ul>
<li><code>typeof null</code> is <code>'object'</code>. That's a mistake from JavaScript's very first version, and it can never be fixed because fixing it would break existing websites.</li>
<li><code>typeof [1, 2]</code> is also <code>'object'</code>. To check for an array, use the built-in <code>Array.isArray(value)</code>.</li>
<li><code>typeof</code> a function is <code>'function'</code>, even though functions are objects too.</li>
<li>Dates, maps and sets all report <code>'object'</code>.</li>
</ul>
<h4>Numbers have limits</h4>
<p>Numbers are stored with limited precision, a bit like writing 1/3 as 0.333 and losing the rest. That's why <code>0.1 + 0.2</code> is <code>0.30000000000000004</code> and not exactly <code>0.3</code>. Two more surprises: <code>NaN</code> ("not a number", the result of things like <code>0 / 0</code>) has the type <code>'number'</code>, and it's the only value that isn't equal to itself: <code>NaN === NaN</code> is <code>false</code>.</p>`,
  eye: "When code checks <code>typeof x === 'object'</code>, ask two questions: what happens if <code>x</code> is <code>null</code>, and what happens if it's an array? Both pass that check, which is rarely what the author meant.",
  challenges: [
    {
      id: 'types-predict',
      type: 'mcq',
      title: 'Predict the typeof',
      xp: 15,
      prompt: '<p>What does this print?</p>',
      code: 'console.log(typeof null, typeof [], typeof (() => {}), typeof NaN);',
      options: [
        'null object function number',
        'object object function number',
        'object array function NaN',
        'null array function number'
      ],
      answer: 1,
      explain: "<code>typeof null</code> gives <code>'object'</code> (the old mistake). Arrays are objects, so <code>typeof []</code> is <code>'object'</code>. Functions get their own answer, <code>'function'</code>. And <code>NaN</code>, despite its name, is a <code>number</code>. <code>typeof</code> never answers <code>'array'</code> or <code>'null'</code>."
    },
    {
      id: 'types-typeof',
      type: 'code',
      title: 'Build a better typeof',
      xp: 40,
      prompt: `<p><code>typeof</code> gives the same vague answer, <code>'object'</code>, for many different kinds of value, so it can't tell them apart:</p>
~~~
typeof null         // 'object'  (it's null)
typeof [1, 2]       // 'object'  (it's an array)
typeof new Date()   // 'object'  (it's a Date)
typeof /abc/        // 'object'  (it's a RegExp)
typeof new Map()    // 'object'  (it's a Map)
typeof new Set()    // 'object'  (it's a Set)
typeof {}           // 'object'  (correct)
~~~
<p>Write your own function, <code>typeOf(value)</code> (capital O), that returns the precise answer as a lowercase string:</p>
~~~
typeOf(null)         // 'null'
typeOf([1, 2])       // 'array'
typeOf(new Date())   // 'date'
typeOf(/abc/)        // 'regexp'
typeOf(new Map())    // 'map'
typeOf(new Set())    // 'set'
typeOf({})           // 'object'
~~~
<p>For every other value, return exactly what <code>typeof</code> already returns: <code>typeOf(42)</code> is <code>'number'</code>, <code>typeOf(NaN)</code> is <code>'number'</code>, <code>typeOf('hi')</code> is <code>'string'</code>, <code>typeOf(() =&gt; 1)</code> is <code>'function'</code>, and so on. Only the cases in the list above need fixing.</p>`,
      starter: `function typeOf(value) {
  // your code here
}`,
      hints: [
        "Handle one case at a time with <code>if</code> statements, and <code>return</code> as soon as you know the answer. The first check can be <code>if (value === null) return 'null';</code>",
        'For arrays, the lesson notes mention a built-in made for exactly this question.',
        '<code>value instanceof Date</code> is <code>true</code> only if the value was created with <code>new Date(...)</code>. The same works with <code>RegExp</code>, <code>Map</code> and <code>Set</code>. If no check matched, finish with <code>return typeof value;</code>'
      ],
      tests: `
test('primitives', () => {
  eq(typeOf('hi'), 'string'); eq(typeOf(3), 'number'); eq(typeOf(true), 'boolean');
  eq(typeOf(undefined), 'undefined'); eq(typeOf(10n), 'bigint'); eq(typeOf(Symbol('s')), 'symbol');
});
test('NaN is still a number', () => eq(typeOf(NaN), 'number'));
test('null', () => eq(typeOf(null), 'null'));
test('arrays', () => { eq(typeOf([]), 'array'); eq(typeOf([1, 2]), 'array'); });
test('plain objects', () => eq(typeOf({}), 'object'));
test('functions', () => { eq(typeOf(function () {}), 'function'); eq(typeOf(() => 1), 'function'); });
test('date, regexp, map, set', () => {
  eq(typeOf(new Date()), 'date'); eq(typeOf(/x/), 'regexp');
  eq(typeOf(new Map()), 'map'); eq(typeOf(new Set()), 'set');
});`,
      solution: `function typeOf(value) {
  return Object.prototype.toString.call(value).slice(8, -1).toLowerCase();
}`,
      why: `<p>There are two good ways to solve this.</p>
<p><b>Check each special case in order.</b> Ask yes/no questions and stop at the first "yes": is it <code>null</code>? Is it an array (<code>Array.isArray</code>)? Was it made with <code>new Date</code>, <code>new RegExp</code>, <code>new Map</code> or <code>new Set</code> (<code>instanceof</code>)? If none of those, <code>typeof</code> already gives the right answer. The order matters: asking <code>typeof</code> first would say <code>'object'</code> for all of them. This is clear and correct, and it's probably what you wrote.</p>
<p><b>The one-line shortcut (the reference solution above).</b> JavaScript has a little-known helper that you can hand any value, and it replies with a short piece of text describing it:</p>
~~~
Object.prototype.toString.call([1, 2])       // gives back '[object Array]'
Object.prototype.toString.call(new Date())   // gives back '[object Date]'
Object.prototype.toString.call(null)         // gives back '[object Null]'
~~~
<p>Treat <code>Object.prototype.toString.call</code> as the helper's full name for now; Tier 2 explains it. Every reply has the same shape: <code>'[object '</code>, then the word you want, then <code>']'</code>. So <code>.slice(8, -1)</code> cuts off the first 8 characters and the last one, leaving <code>'Array'</code>, and <code>.toLowerCase()</code> turns it into <code>'array'</code>.</p>
<p><b>Which is better?</b> Both pass every test. Yours is easier to read; the shortcut is shorter. At this stage, readable wins.</p>`
    },
    {
      id: 'types-refs',
      type: 'mcq',
      title: 'Copy or reference?',
      xp: 15,
      prompt: '<p>What does this print?</p>',
      code: `const a = { n: 1 };
const b = a;
b.n = 2;

let x = 1;
let y = x;
y = 2;

console.log(a.n, x);`,
      options: ['1 1', '2 1', '2 2', '1 2'],
      answer: 1,
      explain: "<code>const b = a</code> doesn't copy the object; it makes <code>b</code> point at the same object. So <code>b.n = 2</code> changes the one object both names share, and <code>a.n</code> is 2. With <code>y = x</code>, <code>y</code> got its own copy of the number 1, so setting <code>y</code> to 2 leaves <code>x</code> alone."
    }
  ]
};
