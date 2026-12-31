// Tier 1, lesson 2: Coercion & Equality
// Strings that hold HTML are trusted content. A block between ~~~ lines inside a note or prompt is rendered as code.
export default {
  id: 'coercion',
  tier: 1,
  n: 2,
  title: 'Coercion & Equality',
  blurb: 'How JavaScript converts values on its own, and why === is safer than ==',
  note: `
<p><b>Coercion</b> means JavaScript quietly converting a value from one type to another so an operation can go ahead. It's behind most "why does JavaScript do that?" moments, and the rules are few once you see them.</p>
<h4>The + sign does two different jobs</h4>
<p>If either side of <code>+</code> is a string, <code>+</code> joins text (this is called <b>concatenation</b>). Otherwise it adds numbers. The other maths operators (<code>-</code>, <code>*</code>, <code>/</code>) always turn both sides into numbers first.</p>
~~~
'5' + 2     // '52'   one side is text, so + joins '5' and '2'
'5' - 2     // 3      - only does maths, so '5' becomes the number 5
'5' * '2'   // 10
~~~
<h4>== versus ===</h4>
<p><code>===</code> (<b>strict equality</b>) compares without converting anything: values of different types are never equal. <code>==</code> (<b>loose equality</b>) converts the values first, using rules most people don't remember. That makes <code>==</code> full of surprises:</p>
~~~
1 === '1'           // false  a number and a string
1 == '1'            // true   '1' was converted to 1
null == undefined   // true   a special rule: equal to each other
null == 0           // false  ...and to nothing else
[] == false         // true   [] becomes '' then 0, and false becomes 0
~~~
<p>Rule of thumb: always use <code>===</code> and <code>!==</code>. The one common exception is <code>x == null</code>, a deliberate shortcut for "<code>x</code> is <code>null</code> or <code>undefined</code>".</p>
<h4>Truthy and falsy</h4>
<p>When a value is used where a yes/no is expected, as in <code>if (value)</code>, JavaScript converts it to <code>true</code> or <code>false</code>. Exactly eight values count as <b>falsy</b> (treated as false): <code>false</code>, <code>0</code>, <code>-0</code>, <code>0n</code>, <code>''</code> (empty text), <code>null</code>, <code>undefined</code> and <code>NaN</code>. Everything else is <b>truthy</b>, including <code>'0'</code>, <code>'false'</code>, <code>[]</code> and <code>{}</code>.</p>
<h4>Converting on purpose</h4>
<p>It's better to convert values yourself, so readers can see it happen: <code>Number(x)</code>, <code>String(x)</code>, <code>Boolean(x)</code>. Two traps: <code>Number('')</code> is <code>0</code>, not "invalid"; and <code>parseInt('12px')</code> reads digits until it meets something else and returns <code>12</code>, while <code>Number('12px')</code> gives <code>NaN</code>.</p>
<h4>Two kinds of zero</h4>
<p>JavaScript has both <code>0</code> and <code>-0</code>. They behave the same almost everywhere, and <code>0 === -0</code> is <code>true</code>. The built-in <code>Object.is(a, b)</code> is a stricter comparison that tells them apart, and that also says <code>NaN</code> is the same as <code>NaN</code>.</p>`,
  eye: "Every <code>==</code> in code you're reviewing deserves a second look: is the author relying on a conversion, or did they just type the shorter version? Also watch for <code>if (value)</code> used to check that a number exists: it rejects a perfectly valid <code>0</code>.",
  challenges: [
    {
      id: 'coerce-predict',
      type: 'mcq',
      title: 'Predict the coercion',
      xp: 15,
      prompt: '<p>What does this print?</p>',
      code: "console.log('5' + 2, '5' - 2, [] == false, null == 0);",
      options: ['7 3 false false', '52 3 true false', '52 3 true true', '7 3 true false'],
      answer: 1,
      explain: "<code>'5' + 2</code>: one side is text, so <code>+</code> joins them into <code>'52'</code>. <code>'5' - 2</code>: minus only does maths, so <code>'5'</code> becomes 5 and the result is 3. <code>[] == false</code>: <code>==</code> converts both sides to numbers; an empty array becomes <code>''</code> and then 0, and <code>false</code> becomes 0, so they're equal. <code>null == 0</code> is <code>false</code>: under <code>==</code>, <code>null</code> only equals <code>undefined</code>."
    },
    {
      id: 'coerce-numeric',
      type: 'code',
      title: 'Is it really a number?',
      xp: 40,
      prompt: `<p>Form fields give you text, and you often need to know: is this a real number? Write <code>isNumeric(v)</code> that returns <code>true</code> or <code>false</code>:</p>
<ul>
<li><code>true</code> for an actual number, as long as it's a normal, finite number (not <code>NaN</code> and not <code>Infinity</code>)</li>
<li><code>true</code> for text that contains just a number, like <code>'42'</code> or <code>' 3.5 '</code> (spaces around it are fine)</li>
<li><code>false</code> for everything else, including text that is empty or only spaces, and text like <code>'Infinity'</code> that isn't a normal, finite number</li>
</ul>
~~~
isNumeric(42)         // true
isNumeric(' 42 ')     // true
isNumeric('1e3')      // true   (1e3 means 1000)
isNumeric('')         // false
isNumeric('12px')     // false
isNumeric([])         // false  (Number([]) is 0!)
isNumeric(Infinity)   // false
~~~`,
      starter: `function isNumeric(v) {
  // your code here
}`,
      hints: [
        "First rule out anything that isn't a number or a string by checking <code>typeof v</code>. That alone takes care of arrays, <code>null</code>, <code>true</code> and objects.",
        'For a number, the built-in <code>Number.isFinite(v)</code> is <code>true</code> for normal numbers and <code>false</code> for <code>NaN</code> and <code>Infinity</code>.',
        'For a string, <code>v.trim()</code> removes the spaces at both ends. If nothing is left, answer <code>false</code>. Otherwise convert with <code>Number(v)</code> and check the result with <code>Number.isFinite</code>.'
      ],
      tests: `
test('finite numbers', () => { eq(isNumeric(42), true); eq(isNumeric(0), true); eq(isNumeric(-3.5), true); });
test('numeric strings', () => { eq(isNumeric('42'), true); eq(isNumeric(' 42 '), true); eq(isNumeric('-3.5'), true); eq(isNumeric('1e3'), true); eq(isNumeric('0'), true); });
test('NaN and Infinity', () => { eq(isNumeric(NaN), false); eq(isNumeric(Infinity), false); eq(isNumeric('Infinity'), false); });
test('empty and blank strings', () => { eq(isNumeric(''), false); eq(isNumeric('   '), false); });
test('text', () => { eq(isNumeric('abc'), false); eq(isNumeric('12px'), false); });
test('null and undefined', () => { eq(isNumeric(null), false); eq(isNumeric(undefined), false); });
test('booleans', () => { eq(isNumeric(true), false); eq(isNumeric(false), false); });
test('arrays and objects', () => { eq(isNumeric([]), false); eq(isNumeric([5]), false); eq(isNumeric({}), false); });`,
      solution: `function isNumeric(v) {
  if (typeof v === 'number') return Number.isFinite(v);
  if (typeof v !== 'string') return false;
  if (v.trim() === '') return false;
  return Number.isFinite(Number(v));
}`,
      why: '<p>The key idea is <b>filter first, convert last</b>. Checking <code>typeof</code> at the start keeps out values that <code>Number()</code> would happily turn into numbers (<code>Number([])</code> is 0, <code>Number(true)</code> is 1, <code>Number(null)</code> is 0). The empty-text check handles the one string that <code>Number</code> wrongly turns into 0. Only then is it safe to convert.</p>'
    },
    {
      id: 'coerce-same',
      type: 'code',
      title: 'Reimplement Object.is',
      xp: 45,
      prompt: `<p><code>===</code> gives two answers you might not want: <code>NaN === NaN</code> is <code>false</code>, and <code>0 === -0</code> is <code>true</code>. The built-in <code>Object.is</code> treats both cases the other way. Write your own version, <code>sameValue(a, b)</code>, <b>without using <code>Object.is</code></b>:</p>
<ul>
<li><code>sameValue(NaN, NaN)</code> is <code>true</code></li>
<li><code>sameValue(0, -0)</code> is <code>false</code></li>
<li>for everything else, the same answer as <code>===</code></li>
</ul>`,
      starter: `function sameValue(a, b) {
  // your code here
}`,
      hints: [
        "<code>NaN</code> is the only value that isn't equal to itself. So <code>a !== a</code> is <code>true</code> only when <code>a</code> is <code>NaN</code>.",
        'To tell <code>0</code> from <code>-0</code>, divide 1 by each: <code>1 / 0</code> is <code>Infinity</code>, while <code>1 / -0</code> is <code>-Infinity</code>.',
        'Handle the NaN case first, then the case where both values are zero, and finally <code>return a === b;</code>'
      ],
      tests: `
test('does not use Object.is', () => assert(!/Object\\s*\\.\\s*is/.test(String(sameValue)), 'Write the logic yourself'));
test('NaN is NaN', () => eq(sameValue(NaN, NaN), true));
test('0 and -0 differ', () => { eq(sameValue(0, -0), false); eq(sameValue(-0, 0), false); });
test('same zeros', () => { eq(sameValue(0, 0), true); eq(sameValue(-0, -0), true); });
test('ordinary values', () => { eq(sameValue(1, 1), true); eq(sameValue('a', 'a'), true); eq(sameValue(1, 2), false); eq(sameValue(1, '1'), false); });
test('null vs undefined', () => eq(sameValue(null, undefined), false));
test('objects compare by identity', () => { const o = {}; eq(sameValue(o, o), true); eq(sameValue({}, {}), false); });`,
      solution: `function sameValue(a, b) {
  if (a !== a && b !== b) return true;            // both NaN
  if (a === 0 && b === 0) return 1 / a === 1 / b; // tell 0 from -0
  return a === b;
}`,
      why: '<p>Only two situations differ from <code>===</code>, so the function only needs two special checks. <code>a !== a</code> is the classic way to spot <code>NaN</code>, because nothing else fails to equal itself. For zeros, <code>1 / a</code> turns the hidden minus sign into something visible: <code>Infinity</code> or <code>-Infinity</code>. Everything else falls through to <code>===</code>, which is already right.</p>'
    },
    {
      id: 'coerce-review',
      type: 'review',
      title: 'AI review: parseQuantity',
      xp: 45,
      context: '<p>You asked an AI assistant for a function that reads the quantity field of an order form. It wrote two lines and said they handle all the edge cases.</p>',
      prompt: "<p><b>What it should do:</b> <code>parseQuantity(input)</code> receives a number or some text from a form. It returns a whole number that is 0 or more. In every other case it returns <code>null</code>: empty or blank text, negative numbers, decimals like <code>3.7</code>, text like <code>'12px'</code>, or anything that isn't a number or text. Spaces around the number are fine.</p>",
      code: `function parseQuantity(input) {
  const n = parseInt(input);
  return n || null;
}`,
      question: 'What is the real problem here?',
      options: [
        'parseInt needs a second argument (10), otherwise "08" is read wrongly',
        'A valid 0 becomes null, because || treats 0 as missing; and parseInt quietly accepts "12px" and "3.7"',
        'parseInt crashes when it is given a number instead of text',
        'Replacing || with ?? would be enough to meet the spec'
      ],
      answer: 1,
      diagnosis: `<p><code>n || null</code> means "use <code>n</code>, unless it's falsy, in which case use <code>null</code>". But 0 is falsy, so someone ordering zero items gets <code>null</code>, as if they'd typed nonsense. And <code>parseInt</code> reads digits until it meets something else and then stops, so <code>'12px'</code> gives 12 and <code>'3.7'</code> gives 3, without complaint. Switching to <code>??</code> would fix the zero but still accept <code>'12px'</code>, <code>-2</code> and more. (Modern <code>parseInt</code> reads base 10 by default, so the missing second argument isn't the problem.)</p>`,
      hints: [
        'Check the type first: only numbers and strings can be quantities. Return <code>null</code> for anything else.',
        "Use <code>Number(...)</code> instead of <code>parseInt</code>: <code>Number('12px')</code> is <code>NaN</code>. But <code>Number('')</code> is 0, so check for empty text yourself. Finally, <code>Number.isInteger(n) &amp;&amp; n &gt;= 0</code> tells you whether it's a whole number of 0 or more."
      ],
      tests: `
test('numbers and numeric strings', () => { eq(parseQuantity(3), 3); eq(parseQuantity('42'), 42); eq(parseQuantity(' 7 '), 7); });
test('zero is a valid quantity', () => { eq(parseQuantity(0), 0); eq(parseQuantity('0'), 0); });
test('trailing junk is rejected', () => { eq(parseQuantity('12px'), null); eq(parseQuantity('3 apples'), null); });
test('fractions are rejected', () => { eq(parseQuantity('3.7'), null); eq(parseQuantity(2.5), null); });
test('negatives are rejected', () => { eq(parseQuantity(-2), null); eq(parseQuantity('-1'), null); });
test('empty and blank are rejected', () => { eq(parseQuantity(''), null); eq(parseQuantity('   '), null); });
test('non-numbers are rejected', () => { eq(parseQuantity(null), null); eq(parseQuantity(undefined), null); eq(parseQuantity([]), null); eq(parseQuantity(true), null); eq(parseQuantity(NaN), null); eq(parseQuantity(Infinity), null); });`,
      solution: `function parseQuantity(input) {
  if (typeof input === 'string') {
    input = input.trim();
    if (input === '') return null;        // Number('') would be 0
  } else if (typeof input !== 'number') {
    return null;                          // [] and true would coerce to numbers
  }
  const n = Number(input);
  return Number.isInteger(n) && n >= 0 ? n : null;
}`,
      why: "<p>Validation is easiest to get right as a list of what's allowed: decide which types are acceptable, convert explicitly, then check exactly the property you need. <code>Number.isInteger</code> rejects <code>NaN</code>, <code>Infinity</code> and decimals in one go.</p>"
    }
  ]
};
