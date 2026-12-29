# First Contribution in Urdu: apna pehla GitHub pull request

[![CI](https://github.com/asimcreative/first-contribution-urdu/actions/workflows/ci.yml/badge.svg)](https://github.com/asimcreative/first-contribution-urdu/actions/workflows/ci.yml) [![PRs welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg?style=flat-square)](#tareeqa-1-sirf-browser-se-koi-software-nahi) [![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg?style=flat-square)](LICENSE)

First Contribution in Urdu is a free, beginner-friendly practice repository where developers and students in Pakistan make their first open-source contribution on GitHub, with every step explained in Roman Urdu. You add one small file with your name, open a pull request, and a bot checks it and merges it, usually within half an hour, so you see the whole fork, commit and pull request flow end to end. It is maintained by [Muhammad Asim Saleem](https://www.asimsaleem.dev).

**Contributors ki deewar:** [asimcreative.github.io/first-contribution-urdu](https://asimcreative.github.io/first-contribution-urdu/)

## Ye repo kis ke liye hai?

Agar aap ne kabhi GitHub par kisi project me contribution nahi kiya, aur "fork", "commit" aur "pull request" ke lafz sun kar ghabrahat hoti hai, to ye repo aap ke liye hai. Yahan galti karne se kuch nahi bigarta: bot aap ko Roman Urdu me bata dega ke kya theek karna hai.

Aap ko bas ek GitHub account chahiye. Account nahi hai to [github.com/signup](https://github.com/signup) par muft banayein.

## Aap kya karenge

Aap `contributors` folder me apne GitHub username ke naam ki ek nayi file banayenge. Misaal ke taur par agar aap ka username `ali-khan` hai to file ka naam hoga `contributors/ali-khan.md`, aur us me ye 3 lines:

```text
name: Ali Khan
city: Lahore
message: Mera pehla contribution!
```

- `name` zaroori hai (2 se 60 huroof). Urdu me bhi likh sakte hain.
- `city` aur `message` marzi ki hain. `message` zyada se zyada 140 huroof ka ho.
- Link aur `< > [ ]` jaise nishan allowed nahi, taake koi spam na kar sake.
- File ka naam aap ka username hi ho, chhote huroof (small letters) me.

## Tareeqa 1: sirf browser se, koi software nahi

1. Is page ke upar daayein taraf **Fork** dabayein, phir **Create fork**. Ab is repo ki ek copy aap ke account me ban gayi.
2. Apne fork me `contributors` folder kholein.
3. **Add file** → **Create new file** dabayein.
4. Naam ki jagah apna username likhein aur aakhir me `.md` lagayein, jaise `ali-khan.md`.
5. Neeche bade khane me upar wali 3 lines apni maloomat ke saath likhein.
6. **Commit changes…** dabayein. Message me likhein `Add ali-khan` aur phir se **Commit changes** dabayein.
7. Apne fork ke main page par **Contribute** → **Open pull request** → **Create pull request** dabayein.

Bas! Bot har 15 minute me naye pull requests check karta hai, is liye aam taur par aadhe ghante ke andar jawab aa jata hai. Sab theek hua to woh pull request merge kar ke aap ko mubarakbad ka comment karega. Kuch theek karna ho to woh bata dega: apne fork me wahi file edit kar ke dobara commit karein, bot khud dobara check karega.

## Tareeqa 2: terminal aur git se

Ye tareeqa wahi hai jo asli projects me roz istemal hota hai. Pehle [git install karein](https://git-scm.com/downloads), phir:

```bash
# 1. GitHub par Fork dabayein, phir apna fork apne computer par layein
git clone https://github.com/APNA-USERNAME/first-contribution-urdu.git
cd first-contribution-urdu

# 2. Nayi branch banayein
git switch -c add-APNA-USERNAME

# 3. Apni file banayein (kisi bhi editor se) aur check karein
#    contributors/APNA-USERNAME.md

# 4. Commit aur push
git add contributors/APNA-USERNAME.md
git commit -m "Add APNA-USERNAME"
git push -u origin add-APNA-USERNAME
```

Phir GitHub par apna fork kholein. Upar **Compare & pull request** ka button aayega. Use daba kar **Create pull request** karein.

`APNA-USERNAME` ki jagah har jagah apna GitHub username likhein.

## Ye lafz kya hain?

| Lafz | Matlab |
|---|---|
| Repository (repo) | Ek project ka folder, us ki saari files aur un ki history ke saath |
| Fork | Kisi aur ke repo ki apne account me copy, jisme aap aazadi se badlav kar sakte hain |
| Clone | Repo ko apne computer par download karna, git history ke saath |
| Branch | Kaam ki alag line, taake main code ko chhede baghair badlav kar sakein |
| Commit | Badlav ko ek message ke saath mehfooz karna, jaise game me save point |
| Push | Apne computer ke commits GitHub par bhejna |
| Pull request (PR) | Maintainer se darkhwast ke "mera badlav apne project me shamil kar lein" |
| Merge | Pull request ka badlav asal project me shamil ho jana |

## Aage kya karein?

- [goodfirstissue.dev](https://goodfirstissue.dev) par naye logon ke liye asli projects ke issues milte hain.
- Kisi project ki README me typo ya ghalat link nazar aaye to wahi pehla asli PR ban sakta hai.
- Is repo ko ⭐ star de dein, taake doosre seekhne wale bhi ise dhoond sakein.

## Aksar pooche jane wale sawal

### Kya ye muft hai?

Haan. GitHub account muft hai, aur ye repo MIT license ke tehat open source hai.

### Mera pull request merge kyun nahi hua?

Bot ne pull request par comment me wajah likhi hogi. Aksar wajah ye hoti hai: file ka naam aap ke username se alag hai, file `contributors` folder se bahar hai, ek se zyada file badal di gayi hai, ya `name:` wali line nahi hai. File theek kar ke usi branch par dobara commit karein.

### Kya main kisi doosre ki file badal sakta hoon?

Nahi. Har shakhs sirf apni file add karta hai. Is tarah hazaron log ek saath PR bhejein to bhi aapas me conflict nahi hota.

### Kya mera naam hamesha rahega?

Haan, aap ki file aur commit is repo ki history me rahenge, aur aap ka GitHub profile is contribution ko dikhayega. Hatwana chahein to ek issue khol dein.

### Bot kaise kaam karta hai? Kya ye mehfooz hai?

Har 15 minute me [`scripts/check-pr.mjs`](scripts/check-pr.mjs) chalta hai. Woh pull request ko sirf GitHub API se parhta hai aur us ka koi code nahi chalata. Sirf ek nayi file, sahi naam aur sahi format ho to woh merge karta hai. Baaqi sab maintainer khud dekhta hai.

## Development

```bash
npm test   # node --test, kuch install karne ki zaroorat nahi
```

## License

[MIT](LICENSE) © 2026 Muhammad Asim Saleem

Built by [Muhammad Asim Saleem](https://www.asimsaleem.dev).
