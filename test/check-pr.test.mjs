import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { addedText, parseCard, checkPullRequest } from '../scripts/check-pr.mjs';

const patchOf = (text) => `@@ -0,0 +1,${text.split('\n').length} @@\n` + text.split('\n').map((l) => `+${l}`).join('\n');
const file = (text, extra = {}) => ({ filename: 'contributors/ali-khan.md', status: 'added', additions: 3, deletions: 0, patch: patchOf(text), ...extra });
const good = 'name: Ali Khan\ncity: Lahore\nmessage: Mera pehla contribution!';

test('addedText keeps only the added lines', () => {
  assert.equal(addedText('@@ -0,0 +1,2 @@\n+name: Ali\n+city: Lahore'), 'name: Ali\ncity: Lahore');
});

test('a valid card passes, with or without city and message', () => {
  assert.deepEqual(checkPullRequest([file(good)], 'Ali-Khan').problems, []);
  assert.equal(checkPullRequest([file('name: Ali Khan')], 'ali-khan').ok, true);
  assert.equal(checkPullRequest([file('Name : Ayesha  \n\nmessage: Shukriya')], 'ali-khan').ok, true);
});

test('Urdu text is allowed', () => {
  assert.equal(checkPullRequest([file('name: علی خان\ncity: لاہور\nmessage: میرا پہلا کنٹریبیوشن')], 'ali-khan').ok, true);
});

test('the file must be the author\'s own, new, and the only change', () => {
  assert.match(checkPullRequest([file(good)], 'someone-else').problems.join(), /contributors\/someone-else\.md/);
  assert.match(checkPullRequest([file(good, { status: 'modified' })], 'ali-khan').problems.join(), /nayi file/);
  assert.match(checkPullRequest([file(good), file(good, { filename: 'README.md' })], 'ali-khan').problems.join(), /2 files/);
  assert.match(checkPullRequest([], 'ali-khan').problems.join(), /0 files/);
  assert.match(checkPullRequest([file(good, { deletions: 1 })], 'ali-khan').problems.join(), /mitaya/);
});

test('name is required and fields are checked', () => {
  assert.match(parseCard('city: Lahore').problems.join(), /name/);
  assert.match(parseCard('name: A').problems.join(), /2 huroof/);
  assert.match(parseCard('name: Ali\nname: Ali').problems.join(), /do dafa/);
  assert.match(parseCard('name: Ali\nwebsite: x').problems.join(), /sirf name, city ya message/);
  assert.match(parseCard(`name: ${'a'.repeat(61)}`).problems.join(), /60/);
  assert.match(parseCard('just some text').problems.join(), /key: value/);
  assert.match(parseCard('name: Ali\ncity: L\nmessage: m\nmessage: n').problems.join(), /3 lines/);
});

test('links and markup are refused, so the wall cannot be used for spam', () => {
  for (const bad of ['name: Ali https://spam.example', 'name: Ali\nmessage: visit www.example', 'name: Ali\nmessage: buy at cheap.xyz now',
    'name: <img src=x>', 'name: [Ali](http://x)', 'name: Ali\nmessage: `code`']) {
    assert.equal(parseCard(bad).problems.length > 0, true, bad);
  }
});

test('every committed contributor file is valid and named in lower case', () => {
  for (const f of readdirSync(new URL('../contributors/', import.meta.url))) {
    assert.match(f, /^[a-z0-9-]+\.md$/);
    assert.deepEqual(parseCard(readFileSync(new URL(`../contributors/${f}`, import.meta.url), 'utf8')).problems, [], f);
  }
});
