// Checks a pull request that adds one contributor file, and merges it when it is valid.
// Run by .github/workflows/welcome.yml every 15 minutes. It reads open pull requests
// through the API only and never runs code from a pull request.

const KEYS = { name: { required: true, max: 60 }, city: { required: false, max: 40 }, message: { required: false, max: 140 } };
const LINK = /https?:|www\.|\.(com|net|org|io|pk|xyz|ru|top|info)\b/i;
const MARKUP = /[<>\[\]`{}|]/;

/** Reads the added lines of a new file from the patch GitHub returns. */
export function addedText(patch = '') {
  return patch.split('\n').filter((l) => l.startsWith('+')).map((l) => l.slice(1)).join('\n');
}

/** Parses "key: value" lines. Returns { fields, problems }. */
export function parseCard(text) {
  const fields = {};
  const problems = [];
  const lines = text.replace(/\r/g, '').split('\n').map((l) => l.trim()).filter(Boolean);
  if (lines.length > 3) problems.push('File me sirf 3 lines honi chahiye: name, city aur message.');
  for (const line of lines) {
    const m = /^([a-z]+)\s*:\s*(.*)$/i.exec(line);
    if (!m) { problems.push(`Ye line samajh nahi aayi: "${line.slice(0, 40)}". Har line "key: value" jaisi ho.`); continue; }
    const key = m[1].toLowerCase();
    const value = m[2].trim();
    const rule = KEYS[key];
    if (!rule) { problems.push(`"${key}" ki jagah sirf name, city ya message likhein.`); continue; }
    if (key in fields) { problems.push(`"${key}" do dafa likha hai.`); continue; }
    if (value.length > rule.max) problems.push(`${key} zyada lamba hai (zyada se zyada ${rule.max} huroof).`);
    if (LINK.test(value)) problems.push(`${key} me link na daalein.`);
    if (MARKUP.test(value)) problems.push(`${key} me < > [ ] \` { } | jaise nishan na daalein.`);
    fields[key] = value;
  }
  for (const [key, rule] of Object.entries(KEYS)) {
    if (rule.required && !fields[key]) problems.push(`"${key}: Aap ka naam" wali line zaroori hai.`);
  }
  if (fields.name && fields.name.length < 2) problems.push('name kam az kam 2 huroof ka ho.');
  return { fields, problems };
}

/** Checks the changed files of a pull request opened by `author`. */
export function checkPullRequest(files, author) {
  const expected = `contributors/${author.toLowerCase()}.md`;
  const problems = [];
  if (files.length !== 1) {
    problems.push(`Is pull request me ${files.length} files badli hain. Sirf ek nayi file honi chahiye: \`${expected}\`.`);
    return { ok: false, problems, expected };
  }
  const [file] = files;
  if (file.filename.toLowerCase() !== expected) {
    problems.push(`File ka naam \`${file.filename}\` hai. Ye \`${expected}\` hona chahiye (aap ka GitHub username, chhote huroof me).`);
  }
  if (file.status !== 'added') problems.push('Ye nayi file honi chahiye. Kisi aur ki file na badlein.');
  if (file.deletions > 0) problems.push('Kuch mitaya na jaye, sirf nayi file add karein.');
  const { fields, problems: cardProblems } = parseCard(addedText(file.patch));
  problems.push(...cardProblems);
  return { ok: problems.length === 0, problems, expected, fields };
}

async function api(path, init = {}) {
  const res = await fetch(`https://api.github.com/repos/${process.env.REPO}${path}`, {
    ...init,
    headers: { authorization: `Bearer ${process.env.GITHUB_TOKEN}`, accept: 'application/vnd.github+json', 'content-type': 'application/json', ...init.headers },
  });
  const body = res.status === 204 ? null : await res.json();
  if (!res.ok) throw Object.assign(new Error(`${res.status} ${path}: ${body && body.message}`), { status: res.status });
  return body;
}

// One marker per checked commit, so a pull request gets one comment per change and not one every run.
const marker = (sha) => `<!-- welcome-bot:${sha} -->`;

async function handle(pr, dry) {
  const number = pr.number;
  const author = pr.user.login;
  const comment = (body) => (dry ? console.log(`[dry run] #${number} comment:\n${body}`)
    : api(`/issues/${number}/comments`, { method: 'POST', body: JSON.stringify({ body: `${body}\n\n${marker(pr.head.sha)}` }) }));
  const comments = await api(`/issues/${number}/comments?per_page=100`);
  const seen = comments.some((c) => c.body && c.body.includes(marker(pr.head.sha)));

  const files = await api(`/pulls/${number}/files?per_page=100`);
  const result = checkPullRequest(files, author);
  if (!result.ok) {
    console.log(`#${number} by ${author}: ${result.problems.length} problem(s)${seen ? ', already told' : ''}`);
    if (!seen) await comment(`Assalam o Alaikum @${author}! Shukriya, aap qareeb hain. Bas ye theek kar dein:\n\n${result.problems.map((p) => `- ${p}`).join('\n')}\n\nFile theek kar ke isi branch par dobara commit karein, main khud dobara check kar lunga. Poora tareeqa [README](https://github.com/asimcreative/first-contribution-urdu#readme) me hai.`);
    return;
  }
  if (dry) { console.log(`[dry run] would merge #${number}`, result.fields); return; }
  try {
    await api(`/pulls/${number}/merge`, { method: 'PUT', body: JSON.stringify({ merge_method: 'squash', sha: pr.head.sha, commit_title: `Add ${author} to the contributors (#${number})` }) });
  } catch (e) {
    console.log(`#${number} by ${author}: merge failed: ${e.message}`);
    if (!seen) await comment(`@${author}, aap ki file bilkul theek hai, lekin abhi merge nahi ho saki (${e.message}). Agar \`contributors/${author.toLowerCase()}.md\` pehle se maujood hai to aap pehle hi contributor hain! Warna maintainer jaldi dekh lenge.`);
    return;
  }
  console.log(`#${number} by ${author}: merged`);
  await comment(`Mubarak ho @${author}! 🎉 Aap ka pehla contribution merge ho gaya hai, aur aap ka naam ab [contributors ki deewar](https://asimcreative.github.io/first-contribution-urdu/) par hai.\n\nAgla qadam: kisi asli project me madad karein. [goodfirstissue.dev](https://goodfirstissue.dev) par naye logon ke liye issues milte hain. Is repo ko ⭐ star de dein to doosre seekhne wale bhi ise dhoond sakein.`);
}

async function main() {
  const dry = Boolean(process.env.DRY_RUN);
  const owner = process.env.REPO.split('/')[0].toLowerCase();
  const pulls = process.env.PR_NUMBER
    ? [await api(`/pulls/${process.env.PR_NUMBER}`)]
    : await api('/pulls?state=open&per_page=50&sort=created&direction=asc');
  for (const pr of pulls) {
    if (pr.state !== 'open' || pr.draft) continue;
    if (pr.user.login.toLowerCase() === owner && !process.env.AUTHOR) continue; // the maintainer's own pull requests are reviewed by hand
    if (process.env.AUTHOR) pr.user = { login: process.env.AUTHOR }; // local testing only
    await handle(pr, dry);
  }
}

if (process.env.REPO && process.env.GITHUB_TOKEN) main().catch((e) => { console.error(e.message); process.exitCode = 1; });
