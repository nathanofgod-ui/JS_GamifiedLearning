// Tier 1, lesson 0: The Words We Use
// Strings that hold HTML are trusted content. A block between ~~~ lines inside a note or prompt is rendered as code.
export default {
  id: 'basics',
  tier: 1,
  n: 0,
  title: 'The Words We Use',
  blurb: 'Values, objects, methods, built-ins: the vocabulary for everything after',
  note: `
<p>This course uses a handful of words over and over. You've probably used all of these things in Salesforce LWC without needing their names. This lesson gives each one a name and a tiny example, so the rest of the course reads clearly. Skim whatever you already know.</p>
<h4>Value</h4>
<p>A <b>value</b> is any piece of data: <code>42</code>, <code>'hello'</code>, <code>true</code>, a list, even a function. Everything your program works with is a value.</p>
<h4>Variable</h4>
<p>A <b>variable</b> is a name that points at a value. <code>const age = 36;</code> creates the name <code>age</code> and points it at <code>36</code>. <code>let</code> works the same way, except you can point the name at a different value later. A <code>const</code> name can't be repointed.</p>
<h4>Type</h4>
<p>Every value has a <b>type</b>: what kind of value it is. Numbers, text (called <b>strings</b>), <code>true</code> and <code>false</code> (called <b>booleans</b>), and a few others. Lesson 1 covers them all.</p>
<h4>Object and property</h4>
<p>An <b>object</b> groups several values under names. Each name-and-value pair is a <b>property</b>.</p>
~~~
const person = { name: 'Ada', age: 36 };
person.name       // 'Ada'   read a property with a dot
person['age']     // 36      or with square brackets and the name as text
person.age = 37;  // change a property
~~~
<p>Arrays (lists like <code>[1, 2, 3]</code>), dates and maps are objects too: special kinds of object with extra abilities.</p>
<h4>Function, parameter, argument, return</h4>
~~~
function add(a, b) {   // a and b are parameters: names for the inputs
  return a + b;        // return sends the result back to the caller
}
add(2, 3);             // a call: 2 and 3 are the arguments; the result is 5
~~~
<p>A function that never reaches a <code>return</code> gives back <code>undefined</code>, which means "no value".</p>
<p><b>Arrow functions</b> are a shorter way to write a function: <code>const add = (a, b) =&gt; a + b;</code> does the same as the version above.</p>
<h4>Method and this</h4>
<p>A <b>method</b> is a function stored as a property of an object. You call it with a dot:</p>
~~~
const counter = {
  count: 0,
  increment() { this.count = this.count + 1; },   // a method
};
counter.increment();   // call the method
counter.count;         // 1
~~~
<p>Inside a method, <code>this</code> means "the object the method was called on", here <code>counter</code>. Lesson 6 explains the cases where that goes wrong.</p>
<h4>Built-in</h4>
<p>A <b>built-in</b> is anything JavaScript gives you without you writing it: <code>Math.max</code>, <code>Array.isArray</code>, <code>JSON.stringify</code>, and the methods every string or array already has, such as <code>'hi'.toUpperCase()</code> or <code>[3, 1, 2].includes(2)</code>.</p>
<h4>Constructor and new</h4>
<p>A <b>constructor</b> is a function that builds objects of one kind. You call it with the word <code>new</code>:</p>
~~~
const today = new Date();      // Date is a constructor; today is a date object
const tags = new Set(['a']);   // Set is a constructor too
today.getFullYear();           // a method that every date has
~~~
<p>When the course says a value was "made by <code>Date</code>", it means it was created with <code>new Date(...)</code>.</p>
<h4>Prototype (just the idea)</h4>
<p>Where do methods like <code>getFullYear</code> live? Not inside each date. Every date is linked to one shared object, called its <b>prototype</b>, which holds the methods all dates have in common. When you ask a date for <code>getFullYear</code>, JavaScript looks on the date itself, doesn't find it, and then checks the prototype. That's all you need for now; Tier 2 opens it up.</p>
<h4>Expression, statement and console.log</h4>
<p>An <b>expression</b> is code that produces a value: <code>2 + 3</code>, <code>person.name</code>, <code>add(1, 2)</code>. A <b>statement</b> is code that does something: <code>const x = 5;</code> or an <code>if</code> block. <code>console.log(a, b)</code> prints its arguments, separated by spaces. The "predict the output" questions in this course ask what a <code>console.log</code> would print.</p>`,
  eye: "Reading someone else's code (or an AI's) starts with naming what you see: which names are variables, which are properties, which calls are methods, and which things are built-ins. If you can't name a piece, that's the piece to look up before you trust the code.",
  challenges: [
    {
      id: 'basics-name',
      type: 'mcq',
      title: 'Follow the value',
      xp: 10,
      prompt: '<p>What does this print?</p>',
      code: `const user = { name: 'Ada' };
const shout = text => text.toUpperCase() + '!';
console.log(shout(user.name));`,
      options: ['ADA!', 'Ada!', 'user.name!', 'TypeError'],
      answer: 0,
      explain: "<code>user.name</code> reads the <code>name</code> property: <code>'Ada'</code>. That value is the argument passed to <code>shout</code>, where the parameter <code>text</code> holds it. <code>toUpperCase()</code> is a built-in method every string has, giving <code>'ADA'</code>, and <code>+ '!'</code> joins an exclamation mark on the end."
    },
    {
      id: 'basics-describe',
      type: 'code',
      title: 'Describe a person',
      xp: 20,
      prompt: `<p>Write a function <code>describe(person)</code>. It receives an object with a <code>name</code> and an <code>age</code>, and returns a sentence about them:</p>
~~~
describe({ name: 'Ada', age: 36 })
// 'Ada is 36 years old'
describe({ name: 'Linus', age: 1 })
// 'Linus is 1 year old'   (year, not years)
describe({ name: 'Mia', age: 0 })
// 'Mia is 0 year old'     (0 takes year too)
~~~
<p>Use <code>'year'</code> when the age is 0 or 1, and <code>'years'</code> for anything bigger. Don't change the object you were given.</p>`,
      starter: `function describe(person) {
  // your code here
}`,
      hints: [
        'Read the two properties with a dot: <code>person.name</code> and <code>person.age</code>.',
        "Join pieces of text with <code>+</code>, for example <code>person.name + ' is '</code>. Numbers are turned into text automatically when you join them to a string.",
        "Decide between <code>'year'</code> and <code>'years'</code> with an <code>if</code>, or with the short form <code>person.age &lt;= 1 ? 'year' : 'years'</code>."
      ],
      tests: `
test('plural', () => eq(describe({ name: 'Ada', age: 36 }), 'Ada is 36 years old'));
test('singular for 1', () => eq(describe({ name: 'Linus', age: 1 }), 'Linus is 1 year old'));
test('singular for 0', () => eq(describe({ name: 'Mia', age: 0 }), 'Mia is 0 year old'));
test('plural from 2', () => eq(describe({ name: 'Bo', age: 2 }), 'Bo is 2 years old'));
test('other names', () => eq(describe({ name: 'Grace', age: 85 }), 'Grace is 85 years old'));
test('does not change the object', () => { const p = Object.freeze({ name: 'Ada', age: 36 }); eq(describe(p), 'Ada is 36 years old'); eq(p, { name: 'Ada', age: 36 }); });`,
      solution: `function describe(person) {
  const unit = person.age <= 1 ? 'year' : 'years';
  return person.name + ' is ' + person.age + ' ' + unit + ' old';
}`,
      why: "<p>The function reads two properties, picks the right word with a condition, and builds the sentence by joining text with <code>+</code>. The <code>? :</code> form is called the <b>ternary operator</b>: <code>condition ? valueIfTrue : valueIfFalse</code>. It's a compact <code>if</code>/<code>else</code> that produces a value.</p>"
    },
    {
      id: 'basics-method',
      type: 'code',
      title: 'Your first methods',
      xp: 30,
      prompt: `<p>Write <code>makeWallet(start)</code>. It returns an object with one property and two methods:</p>
<ul>
<li><code>balance</code>: the money in the wallet, starting at <code>start</code></li>
<li><code>add(amount)</code>: adds <code>amount</code> to the balance and returns the new balance</li>
<li><code>spend(amount)</code>: subtracts <code>amount</code> and returns the new balance. If <code>amount</code> is more than the balance, change nothing and return <code>false</code>.</li>
</ul>
~~~
const w = makeWallet(10);
w.add(5);      // 15
w.spend(3);    // 12
w.spend(100);  // false   (not enough money)
w.balance;     // 12
~~~
<p>Each call to <code>makeWallet</code> creates a separate wallet: money added to one never shows up in another.</p>
<p>Each method must return a value.</p>`,
      starter: `function makeWallet(start) {
  // your code here
}`,
      hints: [
        'Return an object literal: <code>return { balance: start, add(amount) { ... }, spend(amount) { ... } };</code>',
        'Inside the methods, <code>this</code> is the wallet object, so <code>this.balance</code> reads and changes its balance.',
        'In <code>spend</code>, check <code>if (amount &gt; this.balance) return false;</code> before subtracting.'
      ],
      tests: `
test('starts with the given balance', () => eq(makeWallet(10).balance, 10));
test('add returns the new balance', () => { const w = makeWallet(10); eq(w.add(5), 15); eq(w.balance, 15); });
test('spend returns the new balance', () => { const w = makeWallet(10); eq(w.spend(3), 7); eq(w.balance, 7); });
test('spending everything is allowed', () => { const w = makeWallet(10); eq(w.spend(10), 0); });
test('spending too much returns false and changes nothing', () => { const w = makeWallet(10); eq(w.spend(11), false); eq(w.balance, 10); });
test('wallets are separate', () => { const a = makeWallet(5); const b = makeWallet(5); a.add(10); eq([a.balance, b.balance], [15, 5]); });`,
      solution: `function makeWallet(start) {
  return {
    balance: start,
    add(amount) {
      this.balance = this.balance + amount;
      return this.balance;
    },
    spend(amount) {
      if (amount > this.balance) return false;
      this.balance = this.balance - amount;
      return this.balance;
    },
  };
}`,
      why: '<p>The object holds the data (<code>balance</code>) and the behaviour (<code>add</code> and <code>spend</code>) together. When you call <code>w.add(5)</code>, JavaScript sets <code>this</code> to <code>w</code> for that call, so the method changes the right wallet. Each call to <code>makeWallet</code> builds a new object, which is why two wallets never affect each other.</p>'
    },
    {
      id: 'basics-builtin',
      type: 'mcq',
      title: 'Built-ins at work',
      xp: 10,
      prompt: '<p>What does this print?</p>',
      code: `const words = 'the quick brown fox'.split(' ');
console.log(words.length, words[1],
            words.includes('fox'), typeof words);`,
      options: [
        '4 quick true object',
        '19 quick true array',
        '4 the true array',
        '3 quick false object'
      ],
      answer: 0,
      explain: "<code>split(' ')</code> is a built-in string method that cuts the text at every space and returns an array of the pieces: <code>['the', 'quick', 'brown', 'fox']</code>. It has 4 items. Positions start at 0, so <code>words[1]</code> is the second word, <code>'quick'</code>. <code>includes</code> finds <code>'fox'</code>. And <code>typeof</code> says <code>'object'</code> for arrays; lesson 1 explains why, and has you build something better."
    }
  ]
};
