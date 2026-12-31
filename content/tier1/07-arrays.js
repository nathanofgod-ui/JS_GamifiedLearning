// Tier 1, lesson 7: Arrays & Higher-Order Functions
// Strings that hold HTML are trusted content. A block between ~~~ lines inside a note or prompt is rendered as code.
export default {
  id: 'arrays',
  tier: 1,
  n: 7,
  title: 'Arrays & Higher-Order Functions',
  blurb: 'map, filter, reduce, sorting traps, and combining small functions',
  note: `
<p>A <b>higher-order function</b> is a function that takes a function as an argument, or returns one. Array methods like <code>map</code> and <code>filter</code> are the ones you'll use most, so being fluent with them pays off everywhere.</p>
<h4>The core set</h4>
~~~
const prices = [5, 12, 8];
prices.map(p => p * 2)       // [10, 24, 16]: transform every item
prices.filter(p => p > 6)    // [12, 8]: keep items that pass a test
prices.find(p => p > 6)      // 12: the first item that passes
prices.some(p => p > 10)     // true: does at least one pass?
prices.every(p => p > 1)     // true: do they all pass?
prices.includes(8)           // true
prices.reduce((total, p) => total + p, 0)
// 25: everything combined into one value
~~~
<p><code>reduce</code> deserves a closer look. It walks through the array carrying one value along, called the <b>accumulator</b> (here <code>total</code>). At each step your function receives the accumulator and the next item, and returns the new accumulator. The <code>0</code> at the end is the starting value.</p>
<p>The function you pass in actually receives three arguments: the item, its <b>index</b> (its position, counting from 0) and the whole array. That's why <code>['1', '2', '3'].map(parseInt)</code> gives <code>[1, NaN, NaN]</code>: <code>parseInt</code> treats the index as a second argument that means something else to it.</p>
<h4>Traps</h4>
<ul>
<li><code>sort()</code> without a comparison function sorts <b>as text</b>, so <code>[10, 9, 1].sort()</code> gives <code>[1, 10, 9]</code> ("10" comes before "9" alphabetically). For numbers, use <code>sort((a, b) =&gt; a - b)</code>. The comparison function returns a negative number if <code>a</code> should come first, a positive one if <code>b</code> should, and 0 if they're equal.</li>
<li>Some methods <b>change the original array</b>: <code>sort</code>, <code>reverse</code>, <code>splice</code>, <code>push</code> and <code>pop</code>. Others return a new array and leave the original alone: <code>map</code>, <code>filter</code>, <code>slice</code>, <code>concat</code>, and the newer <code>toSorted</code>.</li>
<li><code>reduce</code> without a starting value crashes on an empty array.</li>
</ul>
~~~
// total amount per user, using reduce to build an object
const orders = [
  { user: 'ada', amount: 5 },
  { user: 'bo', amount: 3 },
  { user: 'ada', amount: 2 },
];
const totals = orders.reduce((acc, o) => {
  acc[o.user] = (acc[o.user] ?? 0) + o.amount;
  return acc;
}, {});
// { ada: 7, bo: 3 }
~~~
<h4>Combining small functions</h4>
<p>Several small functions chained together are easier to test than one big loop. <code>pipe(f, g, h)(x)</code> means "run <code>f</code> on <code>x</code>, then <code>g</code> on the result, then <code>h</code>": the same as <code>h(g(f(x)))</code>, but read left to right. You'll build <code>pipe</code> in this lesson.</p>
<p><b>Recursion</b> means a function that calls itself on a smaller piece of the problem, for example to handle arrays nested inside arrays.</p>`,
  eye: "Look for <code>.sort()</code> on numbers with no comparison function, <code>reduce</code> without a starting value, and <code>sort</code> or <code>reverse</code> applied directly to data that shouldn't change, such as an app's state.",
  challenges: [
    {
      id: 'arr-sort',
      type: 'mcq',
      title: 'Default sort',
      xp: 15,
      prompt: '<p>What is the value of <code>result</code>?</p>',
      code: 'const result = [10, 9, 1, 2].sort();',
      probe: 'console.log(JSON.stringify(result).replace(/,/g, ", "));',
      options: ['[1, 2, 9, 10]', '[1, 10, 2, 9]', '[10, 9, 2, 1]', '[10, 9, 1, 2]'],
      answer: 1,
      explain: "Without a comparison function, <code>sort</code> turns each item into text and sorts alphabetically. As text, <code>'10'</code> comes before <code>'2'</code>, because its first character, <code>'1'</code>, comes before <code>'2'</code>. For numbers, use <code>sort((a, b) =&gt; a - b)</code>."
    },
    {
      id: 'arr-groupby',
      type: 'code',
      title: 'groupBy',
      xp: 45,
      capstone: true,
      prompt: `<p>Write <code>groupBy(items, keyFn)</code>, which sorts items into groups. For each item, call <code>keyFn(item, index)</code> to get the name of its group. Return a plain object where each group name maps to an array of the items in that group, in their original order. Don't change the input array. An empty array gives <code>{}</code>.</p>
~~~
// n % 2 is the remainder after dividing by 2:
// 1 for odd numbers, 0 for even ones
groupBy([1, 2, 3, 4, 5],
        n => (n % 2 ? 'odd' : 'even'));
// { odd: [1, 3, 5], even: [2, 4] }
~~~
<p class="muted">This function will power the "cards by priority" count on your Board.</p>`,
      starter: `function groupBy(items, keyFn) {
  // your code here
}`,
      hints: [
        'Start with an empty object, <code>const groups = {};</code>, then go through the items. A <code>for</code> loop, <code>forEach</code> or <code>reduce</code> all work.',
        "For each item, work out its key. If <code>groups[key]</code> doesn't exist yet, set it to <code>[]</code>, then <code>push</code> the item into it. (<code>(groups[key] ??= []).push(item)</code> does both in one line.)"
      ],
      tests: `
test('odd and even', () => eq(groupBy([1, 2, 3, 4, 5], n => (n % 2 ? 'odd' : 'even')), { odd: [1, 3, 5], even: [2, 4] }));
test('objects by property', () => {
  const cards = [{ id: 1, p: 'high' }, { id: 2, p: 'low' }, { id: 3, p: 'high' }];
  eq(groupBy(cards, c => c.p), { high: [cards[0], cards[2]], low: [cards[1]] });
});
test('passes the index', () => eq(groupBy(['a', 'b', 'c'], (_, i) => i % 2), { 0: ['a', 'c'], 1: ['b'] }));
test('empty input', () => eq(groupBy([], x => x), {}));
test('does not mutate the input', () => { const src = [3, 1, 2]; groupBy(src, x => x); eq(src, [3, 1, 2]); });
test('keeps original order inside groups', () => eq(groupBy([5, 3, 9, 1], () => 'all'), { all: [5, 3, 9, 1] }));`,
      solution: `function groupBy(items, keyFn) {
  return items.reduce((groups, item, i) => {
    const key = keyFn(item, i);
    (groups[key] ??= []).push(item);
    return groups;
  }, {});
}`,
      why: "<p><code>reduce</code> carries the <code>groups</code> object through the whole array. For each item, <code>??=</code> creates that group's array the first time its key appears, and <code>push</code> adds the item. Items are visited in order, so each group keeps the original order. (Newer JavaScript has a built-in <code>Object.groupBy</code>; knowing how it works is the point here.)</p>"
    },
    {
      id: 'arr-pipe',
      type: 'code',
      title: 'pipe()',
      xp: 45,
      prompt: `<p>Write <code>pipe(...fns)</code>. It takes any number of functions and returns a new function that runs them in order, from left to right, each one receiving the previous one's result:</p>
~~~
const addOne = x => x + 1;
const double = x => x * 2;
pipe(addOne, double)(3);   // double(addOne(3)) = 8
~~~
<ul>
<li>The first function receives all the arguments given to the new function; each later one receives a single value, the previous result.</li>
<li><code>pipe()</code> with no functions returns its first argument unchanged.</li>
</ul>`,
      starter: `function pipe(...fns) {
  // your code here
}`,
      hints: [
        '<code>...fns</code> collects the functions into an array. Return a new function that collects its own arguments the same way: <code>(...args) =&gt; { }</code>.',
        'Call the first function with all the arguments: <code>fns[0](...args)</code>. Then go through the rest, passing each result to the next function, with a loop or with <code>reduce</code>.',
        "No functions at all is a special case: there's no first function to call, so return <code>args[0]</code>."
      ],
      tests: `
test('left to right', () => eq(pipe(x => x + 1, x => x * 2)(3), 8));
test('order matters', () => eq(pipe(x => x * 2, x => x + 1)(3), 7));
test('first function can take several arguments', () => eq(pipe((a, b) => a + b, x => x * 10)(1, 2), 30));
test('no functions returns the input', () => { eq(pipe()(5), 5); const o = {}; eq(pipe()(o) === o, true); });
test('single function', () => eq(pipe(s => s.toUpperCase())('hi'), 'HI'));
test('works with strings', () => eq(pipe(s => s.trim(), s => s.split(' '), a => a.length)('  a b c  '), 3));`,
      solution: `function pipe(...fns) {
  return (...args) => {
    if (fns.length === 0) return args[0];
    const [first, ...rest] = fns;
    return rest.reduce((acc, fn) => fn(acc), first(...args));
  };
}`,
      why: "<p>The value flowing through the pipeline is the accumulator of a <code>reduce</code>: start with the first function's result, and let every remaining function turn it into the next value.</p>"
    },
    {
      id: 'arr-flatten',
      type: 'code',
      title: 'flatten',
      xp: 45,
      prompt: `<p>Arrays can contain other arrays: <code>[1, [2, [3]]]</code>. <b>Flattening</b> removes that nesting. Write <code>flatten(arr, depth = Infinity)</code> that removes up to <code>depth</code> levels of nesting (all of them by default). Don't use the built-in <code>.flat()</code>. Return a new array (even when <code>depth</code> is 0, so nothing is flattened) and leave the input unchanged. Empty arrays inside simply disappear: <code>flatten([[], [1, []]])</code> is <code>[1]</code>. Values that aren't arrays, including <code>null</code> and objects, are kept as they are.</p>
~~~
flatten([1, [2, [3, [4]]]]);
// [1, 2, 3, 4]
flatten([1, [2, [3, [4]]]], 1);
// [1, 2, [3, [4]]]   only one level removed
~~~`,
      starter: `function flatten(arr, depth = Infinity) {
  // your code here
}`,
      hints: [
        'This is a natural fit for <b>recursion</b>: when an item is itself an array, call <code>flatten</code> on it, with <code>depth - 1</code>.',
        'Go through the items and build an output array. Push ordinary items as they are. For an array item, if <code>depth &gt; 0</code>, push all the items of <code>flatten(item, depth - 1)</code> (spread them in with <code>...</code>); otherwise push the item as it is.'
      ],
      tests: `
test('does not use .flat(', () => assert(!/\\.\\s*flat\\s*\\(/.test(String(flatten)), 'Write the logic yourself'));
test('deep by default', () => eq(flatten([1, [2, [3, [4]]]]), [1, 2, 3, 4]));
test('depth 1', () => eq(flatten([1, [2, [3, [4]]]], 1), [1, 2, [3, [4]]]));
test('depth 0 copies', () => { const src = [1, [2]]; const out = flatten(src, 0); eq(out, [1, [2]]); eq(out !== src, true); });
test('empty arrays vanish', () => eq(flatten([[], [1, []], []]), [1]));
test('keeps non-array values', () => eq(flatten([null, ['a', { x: 1 }], undefined]), [null, 'a', { x: 1 }, undefined]));
test('does not mutate the input', () => { const src = [1, [2, [3]]]; flatten(src); eq(src, [1, [2, [3]]]); });`,
      solution: `function flatten(arr, depth = Infinity) {
  const out = [];
  for (const item of arr) {
    if (Array.isArray(item) && depth > 0) out.push(...flatten(item, depth - 1));
    else out.push(item);
  }
  return out;
}`,
      why: "<p>The code mirrors the shape of the data: each level of nesting is handled by one more call of <code>flatten</code>, with one less level of depth allowed. That's also why extremely deeply nested arrays can crash it: each level is one more call waiting to finish.</p>"
    },
    {
      id: 'arr-review',
      type: 'review',
      title: 'AI review: sortCards',
      xp: 45,
      context: '<p>You asked an AI assistant for a helper that puts cards in display order. It wrote a one-liner that looked right on its sample data.</p>',
      prompt: '<p><b>What it should do:</b> <code>sortCards(cards)</code> returns a <b>new</b> array: high-priority cards first, then by title from A to Z (use <code>localeCompare</code>). The original array is never changed. Cards that tie keep their original order.</p>',
      code: `function sortCards(cards) {
  return cards.sort((a, b) =>
    (a.priority === 'high' && b.priority !== 'high') || a.title > b.title
  );
}`,
      question: 'What is wrong with this code?',
      options: [
        'sort mixes up cards that tie, so they lose their original order',
        "It sorts the caller's array in place, and the comparison returns true/false instead of a negative, zero or positive number",
        'localeCompare is required for sort to work on text at all',
        'Arrow functions cannot be used as sort comparisons'
      ],
      answer: 1,
      diagnosis: `<p>There are two bugs. First, <code>sort</code> changes the array it's called on and returns that same array, so the caller's data (maybe your app's state) gets reordered behind its back. Second, the comparison function must return a number: negative means "a first", positive means "b first", 0 means "equal". This one returns <code>true</code> or <code>false</code>, which become 1 or 0 and never a negative number, so "a comes first" can't be expressed, and the result depends on the browser. (Ties are fine: <code>sort</code> has kept tied items in their original order since 2019.)</p>`,
      hints: [
        'Copy before sorting: <code>[...cards].sort(...)</code> or <code>cards.toSorted(...)</code>.',
        "Return a number. Give each card a rank (0 for high, 1 otherwise) and compare ranks first: <code>rank(a) - rank(b)</code>. If that's 0, compare titles with <code>a.title.localeCompare(b.title)</code>. Joining the two with <code>||</code> does exactly that, because 0 is falsy."
      ],
      tests: `
const cards = () => Object.freeze([
  Object.freeze({ id: 1, title: 'Write docs', priority: 'low' }),
  Object.freeze({ id: 2, title: 'Fix login', priority: 'high' }),
  Object.freeze({ id: 3, title: 'Add tests', priority: 'low' }),
  Object.freeze({ id: 4, title: 'Audit deps', priority: 'high' }),
  Object.freeze({ id: 5, title: 'Add tests', priority: 'low' }),
]);
test('does not touch the input', () => { const src = cards(); const out = sortCards(src); assert(out !== src, 'return a new array'); eq(src.map(c => c.id), [1, 2, 3, 4, 5]); });
test('high priority first, then by title', () => eq(sortCards(cards()).map(c => c.id), [4, 2, 3, 5, 1]));
test('ties keep their order', () => { const src = cards(); eq(sortCards([src[4], src[2]]).map(c => c.id), [5, 3]); });
test('empty input', () => eq(sortCards([]), []));`,
      solution: `function sortCards(cards) {
  const rank = c => (c.priority === 'high' ? 0 : 1);
  return [...cards].sort((a, b) => rank(a) - rank(b) || a.title.localeCompare(b.title));
}`,
      why: '<p>A comparison function answers "how do a and b compare?", which needs three possible answers, hence a number. Chaining comparisons with <code>||</code> works because 0 (a tie) is falsy, so it moves on to the next rule.</p>'
    }
  ]
};
