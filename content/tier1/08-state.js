// Tier 1, lesson 8: Objects, Immutability & the Store
// Strings that hold HTML are trusted content. A block between ~~~ lines inside a note or prompt is rendered as code.
export default {
  id: 'state',
  tier: 1,
  n: 8,
  title: 'Objects, Immutability & the Store',
  blurb: 'Changing data by replacing it, and your first state store',
  note: `
<p>Apps are easier to reason about when data changes by <b>replacing</b> it rather than editing it in place. If every change produces a new object, one quick check tells you whether anything changed: <code>newState !== oldState</code>. Data that is never edited in place is called <b>immutable</b>.</p>
<h4>Spread copies one level only</h4>
<p>The spread syntax <code>{ ...obj }</code> creates a new object with the same properties, and <code>[...arr]</code> does the same for arrays. But it's a <b>shallow</b> copy: objects nested inside aren't copied, so both versions share them.</p>
~~~
const a = { user: { name: 'Ada' }, tags: ['x'] };
const b = { ...a };
b === a              // false: b is a new object
b.user === a.user    // true:  but they share the same nested user object
b.user.name = 'Grace';
a.user.name          // 'Grace': changed through the shared object
~~~
<h4>Updating something deep without editing</h4>
<p>To change something nested, make a new copy of each object on the path down to it, and reuse everything else as it is:</p>
~~~
const next = {
  ...state,                                 // a new outer object
  user: { ...state.user, name: 'Grace' },   // new user, with the change
};                                          // state.tags is reused untouched
~~~
<p>The parts you didn't touch keep their identity: <code>next.tags === state.tags</code>. This is called <b>structural sharing</b>. It keeps copies cheap, and it lets code skip work for anything whose identity didn't change.</p>
<p><code>Object.freeze(obj)</code> makes an object read-only, but only its top level. The tests in this lesson freeze data to catch accidental edits.</p>
<h4>A store in thirty lines</h4>
<p>A <b>store</b> holds your app's current state and controls how it changes. It has three parts:</p>
<ul>
<li>A <b>reducer</b>: a function <code>(state, action) =&gt; newState</code>. An <b>action</b> is a plain object describing what happened, like <code>{ type: 'inc' }</code>. The reducer returns the new state, or the same state if nothing changes. It never edits.</li>
<li><code>dispatch(action)</code>: runs the reducer and saves the result.</li>
<li><code>subscribe(listener)</code>: registers a function to be called whenever the state changes, for example to redraw the screen. It returns another function that you call to unsubscribe.</li>
</ul>
~~~
const store = createStore(reducer, { count: 0 });
const off = store.subscribe(state => render(state));
store.dispatch({ type: 'inc' });   // reducer runs, render is called
off();                             // stop listening
~~~
<p>This is the core idea behind Redux and the state systems of most UI frameworks, and you'll build it at the end of this lesson.</p>`,
  eye: 'In a reducer, any <code>push</code>, <code>splice</code>, <code>sort</code>, assignment like <code>state.x = ...</code>, or <code>Object.assign(state, ...)</code> is a bug: it edits the old state instead of creating a new one. A shallow spread followed by editing something nested is the sneakier version of the same bug.',
  challenges: [
    {
      id: 'state-shallow',
      type: 'mcq',
      title: 'How shallow is the copy?',
      xp: 15,
      prompt: '<p>What does this print?</p>',
      code: `const a = { user: { name: 'Ada' }, tags: ['x'] };
const b = { ...a };

b.user.name = 'Grace';
b.tags = ['y'];

console.log(a.user.name, a.tags[0]);`,
      options: ['Ada x', 'Grace x', 'Grace y', 'Ada y'],
      answer: 1,
      explain: "The spread copies only the top level. <code>b.user</code> and <code>a.user</code> are the same object, so changing <code>name</code> through <code>b</code> shows up through <code>a</code> too: <code>'Grace'</code>. But <code>b.tags = ['y']</code> doesn't edit the shared array; it points <code>b</code>'s own <code>tags</code> property at a new array, so <code>a.tags</code> is untouched: <code>'x'</code>."
    },
    {
      id: 'state-update',
      type: 'code',
      title: 'updateCard',
      xp: 55,
      capstone: true,
      prompt: `<p>A board is an object like this:</p>
~~~
{
  columns: [
    { id: 'todo', title: 'To do', cards: [
      { id: 1, title: 'A' },
      { id: 2, title: 'B' },
    ] },
    { id: 'done', title: 'Done', cards: [
      { id: 3, title: 'C' },
    ] },
  ],
}
~~~
<p>Write <code>updateCard(board, cardId, patch)</code>. It returns a <b>new</b> board in which the card with that id has the properties in <code>patch</code> merged in. For example, <code>updateCard(board, 2, { title: 'B2' })</code> renames card 2.</p>
<ul>
<li>Never edit the input. The tests freeze it, so editing it throws an error.</li>
<li>Any column or card that did not change must be the <b>same object</b> as before (<code>===</code>). Only the objects on the path to the changed card are new.</li>
<li>Keep every other property of the board as it is. A real board may have more than <code>columns</code>, such as a <code>name</code>.</li>
<li>If no card has that id, return the original board itself.</li>
</ul>
<p class="muted">This will power editing cards on your Board.</p>`,
      starter: `function updateCard(board, cardId, patch) {
  // your code here
}`,
      hints: [
        "Build the new columns with <code>board.columns.map(col =&gt; ...)</code>. For a column that doesn't contain the card, return <code>col</code> itself, unchanged.",
        'For the column that does, return <code>{ ...col, cards: col.cards.map(...) }</code>, and inside that, replace only the matching card with <code>{ ...card, ...patch }</code>. Return every other card as it is.',
        'Keep a variable like <code>let changed = false;</code> and set it to <code>true</code> when you find the card. At the end, <code>return changed ? { ...board, columns } : board;</code>'
      ],
      tests: `
function deepFreeze(o) { Object.values(o).forEach(v => { if (v && typeof v === 'object') deepFreeze(v); }); return Object.freeze(o); }
const make = () => deepFreeze({
  name: 'Sprint',
  columns: [
    { id: 'todo', title: 'To do', cards: [{ id: 1, title: 'A', priority: 'low' }, { id: 2, title: 'B', priority: 'low' }] },
    { id: 'done', title: 'Done', cards: [{ id: 3, title: 'C', priority: 'high' }] },
  ],
});
test('patches the card', () => {
  const next = updateCard(make(), 2, { title: 'B2', priority: 'high' });
  eq(next.columns[0].cards[1], { id: 2, title: 'B2', priority: 'high' });
});
test('does not mutate the input', () => {
  const b = make();
  updateCard(b, 1, { title: 'changed' });
  eq(b.columns[0].cards[0].title, 'A');
});
test('returns a new board and new path objects', () => {
  const b = make(); const next = updateCard(b, 1, { title: 'x' });
  assert(next !== b, 'board should be a new object');
  assert(next.columns !== b.columns, 'columns array should be new');
  assert(next.columns[0] !== b.columns[0], 'changed column should be new');
  assert(next.columns[0].cards[0] !== b.columns[0].cards[0], 'changed card should be new');
});
test('keeps untouched columns by reference', () => { const b = make(); const next = updateCard(b, 1, { title: 'x' }); assert(next.columns[1] === b.columns[1], 'other column should be reused'); });
test('keeps untouched cards by reference', () => { const b = make(); const next = updateCard(b, 1, { title: 'x' }); assert(next.columns[0].cards[1] === b.columns[0].cards[1], 'sibling card should be reused'); });
test('keeps other board fields', () => eq(updateCard(make(), 3, { title: 'z' }).name, 'Sprint'));
test('unknown id returns the same board', () => { const b = make(); assert(updateCard(b, 999, { title: 'x' }) === b, 'should return the original'); });`,
      solution: `function updateCard(board, cardId, patch) {
  let changed = false;
  const columns = board.columns.map(col => {
    if (!col.cards.some(c => c.id === cardId)) return col;
    changed = true;
    return {
      ...col,
      cards: col.cards.map(c => (c.id === cardId ? { ...c, ...patch } : c)),
    };
  });
  return changed ? { ...board, columns } : board;
}`,
      why: "<p>Only the objects on the path to the change are copied: the board, the columns array, one column, its cards array and one card. Everything else is reused, so a screen could skip redrawing any column that's still the same object.</p>"
    },
    {
      id: 'state-review',
      type: 'review',
      title: 'AI review: the sneaky reducer',
      xp: 50,
      context: `<p>You asked an AI assistant for two new cases in a reducer. It added them and pointed out that it "returns a new state object with spread, so it's immutable".</p>`,
      prompt: "<p><b>What it should do:</b> <code>boardReducer(state, action)</code> handles <code>renameColumn</code> (with an <code>id</code> and a <code>title</code>) and <code>removeCard</code> (with a <code>cardId</code>) without editing anything, reusing every column and card that didn't change. Unknown ids and unknown actions return the same state. (The tests freeze the state.)</p>",
      code: `function boardReducer(state, action) {
  switch (action.type) {
    case 'renameColumn': {
      const col = state.columns.find(c => c.id === action.id);
      col.title = action.title;
      return { ...state };
    }
    case 'removeCard': {
      const col = state.columns.find(c => c.cards.some(card => card.id === action.cardId));
      col.cards.splice(col.cards.findIndex(card => card.id === action.cardId), 1);
      return { ...state, columns: [...state.columns] };
    }
    default:
      return state;
  }
}`,
      question: 'Is the assistant right that this is immutable?',
      options: [
        'Yes: spreading state at the end makes a fresh copy',
        'No: it edits the existing column and its cards array, and the spread at the end only copies the outer object',
        'No: find should be filter, because find returns a copy',
        'No: switch cases cannot declare const without a block'
      ],
      answer: 1,
      diagnosis: "<p><code>find</code> returns the actual column object from inside the old state, not a copy. Setting <code>col.title</code> or calling <code>splice</code> on <code>col.cards</code> therefore edits the old state, and anything comparing old and new sees that column as unchanged. The spread at the end copies one level, after the damage is done. There's also a crash: with an unknown id, <code>col</code> is <code>undefined</code>. (The <code>{ }</code> blocks around the cases are fine.)</p>",
      hints: [
        "Use <code>map</code> over the columns: return the same column when it isn't affected, and a new <code>{ ...col, ... }</code> when it is.",
        "Check first whether the id exists at all, and <code>return state;</code> if it doesn't."
      ],
      tests: `
function deepFreeze(o) { Object.values(o).forEach(v => { if (v && typeof v === 'object') deepFreeze(v); }); return Object.freeze(o); }
const make = () => deepFreeze({ columns: [
  { id: 'todo', title: 'To do', cards: [{ id: 1, title: 'A' }, { id: 2, title: 'B' }] },
  { id: 'done', title: 'Done', cards: [{ id: 3, title: 'C' }] },
] });
test('renames a column without mutating', () => { const s = make(); const n = boardReducer(s, { type: 'renameColumn', id: 'done', title: 'Shipped' }); eq(n.columns[1].title, 'Shipped'); eq(s.columns[1].title, 'Done'); assert(n.columns[0] === s.columns[0], 'untouched column should be reused'); });
test('removes a card without mutating', () => {
  const s = make(); const n = boardReducer(s, { type: 'removeCard', cardId: 1 });
  eq(n.columns[0].cards, [{ id: 2, title: 'B' }]); eq(s.columns[0].cards.length, 2);
  assert(n.columns[0].cards[0] === s.columns[0].cards[1], 'the remaining card should be reused');
  assert(n.columns[1] === s.columns[1], 'the other column should be reused');
});
test('unknown ids return the same state', () => { const s = make(); assert(boardReducer(s, { type: 'renameColumn', id: 'nope', title: 'x' }) === s, 'rename'); assert(boardReducer(s, { type: 'removeCard', cardId: 99 }) === s, 'remove'); });
test('unknown actions return the same state', () => { const s = make(); assert(boardReducer(s, { type: 'other' }) === s, 'should return state'); });`,
      solution: `function boardReducer(state, action) {
  switch (action.type) {
    case 'renameColumn': {
      if (!state.columns.some(c => c.id === action.id)) return state;
      return {
        ...state,
        columns: state.columns.map(c => (c.id === action.id ? { ...c, title: action.title } : c)),
      };
    }
    case 'removeCard': {
      const has = c => c.cards.some(card => card.id === action.cardId);
      if (!state.columns.some(has)) return state;
      return {
        ...state,
        columns: state.columns.map(c =>
          has(c) ? { ...c, cards: c.cards.filter(card => card.id !== action.cardId) } : c
        ),
      };
    }
    default:
      return state;
  }
}`,
      why: `<p>"Returns a new object" isn't the same as "doesn't edit". Being immutable means every object on the path to the change is copied <b>before</b> anything is changed, and nothing reachable from the old state is touched.</p>`
    },
    {
      id: 'state-store',
      type: 'code',
      title: 'Boss: createStore',
      xp: 100,
      boss: true,
      capstone: true,
      prompt: `<p>Build the heart of your Board. Write <code>createStore(reducer, initialState)</code>, which returns an object with three methods:</p>
<ul>
<li><code>getState()</code> returns the current state.</li>
<li><code>dispatch(action)</code> sets the state to <code>reducer(state, action)</code>. Then, <b>only if the state actually changed</b> (it is <code>!==</code> the old one), it calls every subscriber with two arguments: the new state and the previous state. It returns the action.</li>
<li><code>subscribe(listener)</code> registers a listener function and returns an <code>unsubscribe</code> function. Calling unsubscribe twice must do no harm.</li>
</ul>
<p>Two tricky requirements: if a listener unsubscribes itself while it's being called, the other listeners must still run; and two stores must never share state or listeners.</p>`,
      starter: `function createStore(reducer, initialState) {
  // your code here
}`,
      hints: [
        'Keep <code>state</code> and the listeners in variables inside <code>createStore</code>, so each store has its own. A <code>Set</code> is a good container for the listeners. Return an object with the three methods.',
        'In <code>dispatch</code>, save <code>const prev = state;</code> before calling the reducer, so you can compare and pass it on.',
        "Loop over a copy of the listeners, <code>[...listeners]</code>, so a listener that removes itself during the loop can't disturb it.",
        "<code>subscribe</code> can return <code>() =&gt; listeners.delete(listener)</code>. Deleting something that's already gone does nothing, so calling it twice is harmless."
      ],
      tests: `
const counter = (s, a) => (a.type === 'inc' ? { n: s.n + 1 } : a.type === 'noop' ? s : s);
test('getState returns the initial state', () => { const init = { n: 0 }; assert(createStore(counter, init).getState() === init, 'should return the same object'); });
test('dispatch runs the reducer and stores the result', () => { const s = createStore(counter, { n: 0 }); s.dispatch({ type: 'inc' }); s.dispatch({ type: 'inc' }); eq(s.getState(), { n: 2 }); });
test('reducer receives state and action', () => { const seen = []; const s = createStore((st, a) => { seen.push([st, a]); return st; }, 5); const act = { type: 'x' }; s.dispatch(act); eq(seen[0][0], 5); assert(seen[0][1] === act, 'action passed through'); });
test('dispatch returns the action', () => { const s = createStore(counter, { n: 0 }); const act = { type: 'inc' }; assert(s.dispatch(act) === act, 'should return the action'); });
test('listeners get new and previous state', () => { const s = createStore(counter, { n: 0 }); const calls = []; s.subscribe((next, prev) => calls.push([next, prev])); s.dispatch({ type: 'inc' }); eq(calls, [[{ n: 1 }, { n: 0 }]]); });
test('no notification when state is unchanged', () => { const s = createStore(counter, { n: 0 }); let n = 0; s.subscribe(() => n++); s.dispatch({ type: 'noop' }); eq(n, 0); });
test('unsubscribe stops notifications', () => { const s = createStore(counter, { n: 0 }); let n = 0; const off = s.subscribe(() => n++); s.dispatch({ type: 'inc' }); off(); s.dispatch({ type: 'inc' }); eq(n, 1); });
test('unsubscribe twice is harmless', () => { const s = createStore(counter, { n: 0 }); const off = s.subscribe(() => {}); off(); off(); });
test('self-unsubscribing listener does not skip others', () => {
  const s = createStore(counter, { n: 0 }); const hits = [];
  const offA = s.subscribe(() => { hits.push('a'); offA(); });
  s.subscribe(() => hits.push('b'));
  s.dispatch({ type: 'inc' }); s.dispatch({ type: 'inc' });
  eq(hits, ['a', 'b', 'b']);
});
test('stores are independent', () => { const a = createStore(counter, { n: 0 }); const b = createStore(counter, { n: 0 }); let hits = 0; b.subscribe(() => hits++); a.dispatch({ type: 'inc' }); eq([a.getState().n, b.getState().n, hits], [1, 0, 0]); });`,
      solution: `function createStore(reducer, initialState) {
  let state = initialState;
  const listeners = new Set();

  return {
    getState: () => state,
    dispatch(action) {
      const prev = state;
      state = reducer(state, action);
      if (state !== prev) {
        [...listeners].forEach(listener => listener(state, prev));
      }
      return action;
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
  };
}`,
      why: '<p>The state and the listeners live in the closure, so nothing outside can change them except through <code>dispatch</code>. Comparing the old and new state with <code>!==</code> after the reducer runs is the same trick UI libraries use to decide whether to redraw, which is why reducers must never edit the old state.</p>'
    }
  ]
};
