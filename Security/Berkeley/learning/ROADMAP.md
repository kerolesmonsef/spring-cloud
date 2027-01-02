# Security (Berkeley CS 161): ROADMAP

> First read `../learning.md` (permanent rules). It wins over this file.
> Any agent: read this whole file before writing a page, and update the status in §2 after.

## 1. Decisions

| # | Decision |
|---|---|
| D1 | Same format, look and rules as `Kafka/learning/`. English in files, Egyptian Arabic in chat. |
| D2 | Source = CS 161 Fall 2025 (Prof. David Wagner): video, official slides, course site <https://fa25.cs161.org>. Cover **all the notes** the professor says, also stories and student questions, in very simple words. |
| D3 | Lesson 1 = lecture 27 (Phone Security), because Keroles sent that video first. It is the **last** lecture. After it: lesson N = lecture N−1. This order is a proposal; Keroles can change it. |
| D4 | One lesson per session. Wait for "I finished lesson N". |
| D5 | The repo is **public**. Do not commit transcripts, videos or whole slide decks (Berkeley's material). `../transcripts/` is git-ignored. Draw our own SVGs. |
| D6 | Keroles asked (2027-01-01): next to our SVGs, show the **important official slides**, in `assets/slides/` (`lesson-NN-slide-NNN.webp`, about 5 to 11 per lesson). Each one has its slide number, a simple caption that explains its words, and the source note at the end of the page. No news articles, no photos of staff, no slide with real shellcode. **Lessons 5 and 6 do not use slide images**: the repo is public and the slides belong to Berkeley. They have only our own SVGs, with a link to the slide number. |

## 2. Pages

✅ built · ⏳ next · ⬜ planned

| Lesson | File | Lecture | YouTube id | Status |
|---|---|---|---|---|
| 1 | `01-phone-security.html` | 27 · Phone security | `_li96Tgopco` | ✅ |
| 2 | `02-security-principles.html` | 1 · Security principles (0:00–2:01:30) | `2IluqgnUdI4` | ✅ |
| 3 | `03-program-memory.html` | 2 · How a program uses memory (from 2:06, plus 0:00–0:36 of the next video) | `2IluqgnUdI4` | ✅ |
| 4 | `04-memory-bugs.html` | 3 · Memory safety bugs (0:41–2:09) | `CqAOqTA54IA` | ✅ |
| 5 | `05-memory-bugs-2.html` | 4 · More memory bugs (from 2:14:42 to the end) | `CqAOqTA54IA` | ✅ |
| 6 | `06-memory-defences.html` | 5 · Defences for memory bugs (0:00–1:49:00) | `Xw-CXkkOFHU` | ✅ |
| 7 | `07-intro-crypto.html` | 6 · Introduction to cryptography | `PRkCpVt34ig` | ⏳ |
| 8 | `08-block-ciphers.html` | 7 · One-time pads & block ciphers | `zsOpTrY11g8` | ⬜ |
| 9 | `09-cipher-modes.html` | 8 · Block cipher modes | `zsOpTrY11g8` | ⬜ |
| 10 | `10-hashes-macs.html` | 9 · Hashes & MACs | `NZCNTI-ZJEA` | ⬜ |
| 11 | `11-key-exchange.html` | 10 · Randomness & key exchange | `NZCNTI-ZJEA` | ⬜ |
| 12 | `12-public-key.html` | 11 · Public keys & signatures | `PEPJVzhHUWw` | ⬜ |
| 13 | `13-certificates-passwords.html` | 12 · Certificates & passwords | `PEPJVzhHUWw` | ⬜ |
| 14 | `14-web-intro.html` | 13 · Introduction to the web | find it in the playlist | ⬜ |
| 15 | `15-cookies-csrf.html` | 14 · Cookies & CSRF | find it in the playlist | ⬜ |
| 16 | `16-xss.html` | 15 · XSS & UI attacks | find it in the playlist | ⬜ |
| 17 | `17-sql-injection.html` | 16 · SQL injection & CAPTCHAs | find it in the playlist | ⬜ |
| 18 | `18-networking-intro.html` | 17 · Introduction to networking | find it in the playlist | ⬜ |
| 19 | `19-low-level-attacks.html` | 18 · Low-level network attacks | find it in the playlist | ⬜ |
| 20 | `20-tcp-udp.html` | 19 · BGP, TCP & UDP | find it in the playlist | ⬜ |
| 21 | `21-tls.html` | 20 · TLS | find it in the playlist | ⬜ |
| 22 | `22-dns.html` | 21 · DNS | find it in the playlist | ⬜ |
| 23 | `23-dnssec.html` | 22 · DNSSEC | find it in the playlist | ⬜ |
| 24 | `24-dos-firewalls.html` | 23 · Denial of service & firewalls | find it in the playlist | ⬜ |
| 25 | `25-intrusion-detection.html` | 24 · Intrusion detection | find it in the playlist | ⬜ |
| 26 | `26-ai-security.html` | 25 · ML / AI security | find it in the playlist | ⬜ |
| 27 | `27-anonymity-tor.html` | 26 · Anonymity & Tor | find it in the playlist | ⬜ |

Two lectures can share one video. The course site links slides for each lecture.

## 3. Page template

Copy the structure of `01-phone-security.html`: goals → words you need first → topics (video links, what it is + SVG, analogy,
"Checked after the lecture" (`.tip`), what goes wrong, directing the agent, memory sentence, quiz, checkbox `data-key="pNN-tM"`)
→ know it exists → lab → practice → recap → sources. Pager and sidebar come from `PAGES` in `assets/app.js`. Every page links the tab icon `assets/favicon.svg` in `<head>`.

## 4. How to build the next lesson

1. Get the subtitles, outside the repo: `yt-dlp --js-runtimes node --write-auto-subs --sub-langs en-orig --skip-download <url>`. They are automatic, so names and terms can be wrong: compare with the slides.
2. Slides: open the Google Slides link in the video description, replace `/edit…` with `/export/pdf`. Look at video frames for drawings that are not in the slides.
   Put the important slides on the page (D6): `pdftoppm -r 144`, save as WebP (quality 82), copy a `figure.fig.slide` block from lesson 4.
3. Check facts that can change (products, defaults, numbers) in official docs. Put differences in "Checked after the lecture".
4. Run the lab yourself first, and use the real numbers. Labs use only fake data on the learner's own machine.
5. Set `ready: true`, update §2 and `../TODO.md`, and check the page in a browser: light, dark, phone width, quizzes, checkboxes.

## 5. Verified facts (2026-12-31)

- Standard iCloud Backup is encrypted, but Apple holds the keys. It also contains the key for Messages in iCloud. ADP is opt-in; new users in the UK cannot turn it on (support.apple.com 102651, 108756, 122234).
- iMessage Contact Key Verification exists and is opt-in (118246).
- Memory Integrity Enforcement (memory tagging, always on) since iPhone 17 / iPhone Air.
- Private Cloud Compute: all program images are public, source code only for some parts.
- Android 2018: out-of-bounds, use-after-free and integer overflow = 90% of high-severity bugs; most in media and Bluetooth.
- Lab 1 (Python, one small machine): 1M SHA-256 guesses 0.44 s; PBKDF2 at 2M rounds 0.27 s per guess → 3.1 days; changing the passcode re-locks 60 bytes, 200 MB unchanged.
- OWASP Top 10:2025 (top10.owasp.org/2025): 1 Broken Access Control, 6 Insecure Design, 10 Mishandling of Exceptional Conditions.
- Stuxnet: neither the US nor Israel has openly admitted it; it sped the centrifuges up and later also slowed them down.
- Lab 2 (Python + SQLite, one small machine): 2 withdrawals together pay $10 from $5, 20 pay $100; without added delay wrong in 197 of 200; one conditional update → $5 in all 200 rounds.
- The professor says once that Bitcoin transactions are "reversible"; the slide says irreversible (a slip or a subtitle error).
- Lab 3 (C with gcc and clang, no optimisation, Linux x86-64; Java 21): nested locals 48 bytes lower per call; 0x44332211 stored as 11 22 33 44; a finished function's 64 values are all still readable; endless recursion: C more than 50,000 calls then segmentation fault, Java 21,833 calls then StackOverflowError and it continues.
- The professor says x86 started with the Z80. The Z80 (1976) is by Zilog, compatible with the Intel 8080; the 8086 is from 1978.
- Lesson 3 already uses the names RIP (saved EIP) and SFP (saved EBP), and ends with "data is written from low to high, towards the return address". Lesson 4 starts from there.
- CWE Top 25: out-of-bounds write is number 1 in 2023 and number 5 in 2025 (XSS, SQL injection, CSRF, missing authorization are 1 to 4). No 2026 list at the usual address on 2026-12-31.
- Broward County 2004: the software that added up absentee ballots, limit about 32,000. The 16-bit explanation is the professor's; the election office also spoke of a human error with the settings.
- Code Red (2001): about 359,000 computers in one day. Morris worm (1988): buffer overflow in finger. CVE-2022-0185: heap overflow in the Linux kernel, a local user becomes administrator.
- Lab 4 (gcc, no optimisation, Linux x86-64; Java 21): 21 letters into a 20-byte name change the admin flag to 65; 24 letters on the stack are silent, 32 crash; stack protection stops 32 but not 24; AddressSanitizer stops 24; 50,000 × 50,000 as int = −1,794,967,296.
- Lesson 4 names the defences (non-executable data, random addresses, stack protection) only shortly. They belong to lesson 6. Labs never contain shellcode or a working exploit.
- Lessons 5 and 6 were built in one session (Keroles asked for both on 2027-01-02).
- CWE Top 25, memory mistakes in the first ten: 2023 places 1, 4, 7; 2025 places 5, 7, 8 (out-of-bounds write, use after free, out-of-bounds read).
- `%n`: off by default in Microsoft's C library, an error on Android, stopped by glibc with _FORTIFY_SOURCE=2 when the template is in writable memory.
- CVE-2021-3156 (sudo): the official text says off-by-one error, heap overflow, every local user becomes administrator.
- The fuzzing story is true: Barton Miller, autumn 1988, storm in Madison. Return-to-libc 1997 (Solar Designer), ROP paper 2007 (Shacham), ASLR 2001 (PaX).
- Slide 70 of lecture 5 says x86 has nothing like pointer authentication. Intel (11th generation) and AMD (Zen 3) have shadow stacks, which work differently. Apple uses PAC since the A12 (2018).
- Android, Google, November 2025: memory bugs below 20% of security bugs; Rust about 1,000 times fewer per line (their estimate).
- Trident (2016): three bugs, CVE-2016-4657, 4655, 4656. Ahmed Mansoor did not click the link.
- Lab 5 (gcc 13, Java 21): twelve %d show the secret 424242 at place 9; "100% sure" prints "100100% sureure"; 21 bytes into 20 change level 7 to 0 in silence.
- Lab 6: 1,000 starts give 1,000 different addresses, the distance code to data is constant; data page stopped with a segmentation fault; canary silent for 24 letters, stops 40, sees nothing on the heap; fuzzer middle value 269 random inputs, 23 with a changed good input; 2^24 guesses = 28 minutes, 19 days or 32 years.
- Lesson 6 already names MACs (for lesson 10) and real random numbers (for lesson 11).
