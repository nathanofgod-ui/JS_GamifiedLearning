// Tier 1, lesson 3: Truthiness & Defaults
// Strings that hold HTML are trusted content. A block between ~~~ lines inside a note or prompt is rendered as code.
export default {
  id: 'nullish',
  tier: 1,
  n: 3,
  title: 'Truthiness & Defaults',
  blurb: 'Default values done right: ||, ??, and safe property access with ?.',
  note: `
<p>Real data is full of missing values: a setting nobody configured, a field missing from an API response, a form field the user skipped. JavaScript has three operators for dealing with them, and they're not interchangeable.</p>
<h4>|| versus ??</h4>
<p><code>a || b</code> means "use <code>a</code>, unless <code>a</code> is falsy, in which case use <code>b</code>". Remember the falsy list from lesson 2: it includes <code>0</code>, <code>''</code> and <code>false</code>, which are often perfectly good values.</p>
<p><code>a ?? b</code> means "use <code>a</code>, unless <code>a</code> is <code>null</code> or <code>undefined</code>, in which case use <code>b</code>". "<b>Nullish</b>" is short for "<code>null</code> or <code>undefined</code>", and <code>??</code> is called the <b>nullish coalescing</b> operator. For default values, <code>??</code> is almost always what you mean.</p>
~~~
const volume = 0;   // the user turned the sound off
volume || 50        // 50   wrong: 0 was a real choice
volume ?? 50        // 0    right
~~~
<h4>Optional chaining: ?.</h4>
<p>Reading a property of <code>undefined</code> crashes: if <code>user</code> is <code>undefined</code>, then <code>user.address</code> throws a <code>TypeError</code>. Writing <code>user?.address</code> instead means "if <code>user</code> is <code>null</code> or <code>undefined</code>, stop and give back <code>undefined</code>; otherwise read <code>address</code>". It also works when calling a function (<code>fn?.()</code>) and when reading an array item (<code>list?.[0]</code>).</p>
~~~
const user = undefined;
user.address.city       // TypeError: crash
user?.address?.city     // undefined: no crash
~~~
<h4>Default parameters</h4>
<p>A function can give a parameter a default value: <code>function greet(name = 'friend')</code>. The default is used only when the argument is <code>undefined</code>, which includes leaving it out. Passing <code>null</code> does <b>not</b> trigger it. The same applies when you unpack an object with a default: in <code>const { size = 10 } = options;</code>, a <code>size</code> of <code>null</code> stays <code>null</code>.</p>
<h4>Assign only if missing</h4>
<p><code>a ??= b</code> means "if <code>a</code> is nullish, set it to <code>b</code>". It's handy for filling something in the first time it's needed. <code>a ||= b</code> and <code>a &amp;&amp;= b</code> follow the same pattern with <code>||</code> and <code>&amp;&amp;</code>.</p>`,
  eye: "<code>value || defaultValue</code> is the single most common subtle bug in generated code. Each time you see it, ask: could <code>0</code>, <code>''</code> or <code>false</code> be a legitimate value here? If yes, it should be <code>??</code>.",
  challenges: [
    {
      id: 'nullish-predict',
      type: 'mcq',
      title: 'Which default wins?',
      xp: 15,
      prompt: '<p>What does this print?</p>',
      code: `const cfg = { retries: 0, name: '' };
console.log(cfg.retries || 3, cfg.retries ?? 3, cfg.name || 'anon', cfg.timeout?.ms);`,
      options: [
        '0 0 anon undefined',
        '3 0 anon undefined',
        '3 3 anon undefined',
        '3 0 anon TypeError'
      ],
      answer: 1,
      explain: "<code>cfg.retries</code> is 0. <code>0 || 3</code> gives 3, because 0 is falsy. <code>0 ?? 3</code> keeps the 0, because 0 isn't <code>null</code> or <code>undefined</code>. <code>cfg.name</code> is empty text, which is falsy, so <code>||</code> picks <code>'anon'</code>. <code>cfg.timeout</code> doesn't exist, so it's <code>undefined</code>, and <code>?.</code> gives <code>undefined</code> instead of crashing."
    },
    {
      id: 'nullish-port',
      type: 'code',
      title: 'Safe port lookup',
      xp: 35,
      prompt: `<p>A server's settings arrive as an object like <code>{ server: { port: 8080 } }</code>. Write <code>getPort(config)</code> that returns the port, or <code>3000</code> if the port is missing.</p>
<p>Any part might be missing: <code>config</code> itself could be <code>undefined</code>, <code>config.server</code> could be missing, and so on. Treat <code>null</code> exactly like missing, at every level: <code>getPort(null)</code>, <code>{ server: null }</code> and <code>{ server: { port: null } }</code> all give 3000. A port of <code>0</code> is valid (it means "use any free port") and must be returned as 0.</p>`,
      starter: `function getPort(config) {
  // your code here
}`,
      hints: [
        'Use <code>?.</code> at each step of <code>config.server.port</code>, so that a missing piece gives <code>undefined</code> instead of a crash.',
        'Then supply the default. <code>||</code> would replace a port of 0; use the operator that only reacts to <code>null</code> and <code>undefined</code>.'
      ],
      tests: `
test('no config at all', () => { eq(getPort(), 3000); eq(getPort(null), 3000); });
test('missing parents', () => { eq(getPort({}), 3000); eq(getPort({ server: null }), 3000); eq(getPort({ server: {} }), 3000); });
test('present value', () => eq(getPort({ server: { port: 8080 } }), 8080));
test('keeps port 0', () => eq(getPort({ server: { port: 0 } }), 0));
test('null port falls back', () => eq(getPort({ server: { port: null } }), 3000));`,
      solution: `function getPort(config) {
  return config?.server?.port ?? 3000;
}`,
      why: "<p><code>?.</code> prevents the crash when something along the way is missing, and <code>??</code> supplies the default without throwing away a legitimate 0. Together they're the modern way to read data that might be incomplete.</p>"
    },
    {
      id: 'nullish-defaults',
      type: 'code',
      title: 'Options with defaults',
      xp: 40,
      prompt: `<p>Write <code>withDefaults(options)</code>. It returns a <b>new</b> object with exactly three properties:</p>
<ul>
<li><code>retries</code>, default <code>3</code></li>
<li><code>verbose</code>, default <code>false</code></li>
<li><code>name</code>, default <code>'anon'</code></li>
</ul>
<p>A value counts as missing only when it's <code>null</code> or <code>undefined</code>. Values like <code>0</code>, <code>false</code> and <code>''</code> must be kept. Calling <code>withDefaults()</code> with no argument at all must work too. Ignore any other properties in <code>options</code>, and don't change the object you were given.</p>`,
      starter: `function withDefaults(options) {
  // your code here
}`,
      hints: [
        "Give the parameter a default, <code>options = {}</code>, so that <code>withDefaults()</code> doesn't crash when it reads <code>options.retries</code>.",
        'Build and return a new object: <code>{ retries: ..., verbose: ..., name: ... }</code>, using <code>options.retries ?? 3</code> and so on for each value.'
      ],
      tests: `
test('empty call', () => eq(withDefaults(), { retries: 3, verbose: false, name: 'anon' }));
test('empty object', () => eq(withDefaults({}), { retries: 3, verbose: false, name: 'anon' }));
test('keeps falsy values', () => eq(withDefaults({ retries: 0, verbose: false, name: '' }), { retries: 0, verbose: false, name: '' }));
test('null counts as missing', () => eq(withDefaults({ retries: null, name: null }), { retries: 3, verbose: false, name: 'anon' }));
test('custom values', () => eq(withDefaults({ retries: 5, verbose: true, name: 'job' }), { retries: 5, verbose: true, name: 'job' }));
test('returns only the three keys', () => eq(Object.keys(withDefaults({ extra: 1 })).sort(), ['name', 'retries', 'verbose']));
test('does not mutate input', () => { const o = { retries: 1 }; withDefaults(o); eq(o, { retries: 1 }); });`,
      solution: `function withDefaults(options = {}) {
  return {
    retries: options.retries ?? 3,
    verbose: options.verbose ?? false,
    name: options.name ?? 'anon',
  };
}`,
      why: "<p>Each property gets its own <code>??</code>, so only <code>null</code> and <code>undefined</code> fall back to the default. Building a fresh object means extra properties are dropped and the caller's object is never changed. One gap remains: a parameter default only applies to <code>undefined</code>, so <code>withDefaults(null)</code> would still crash. Writing <code>options?.retries</code> would cover that too.</p>"
    }
  ]
};
