---
layout: post
title: "Independent2Credit: How to Get Credit for Any Research at Zero Cost"
date: 2026-11-30
categories: linux
lang: en
description: "A case study of Ikotas Labs and CVE-2026-99288 (NoisyTCP)"
image: /assets/images/independent2credit/og.png
---

<figure class="i2c-logo">
  <img src="/assets/images/independent2credit/logo.png" alt="Independent2Credit logo" width="1137" height="1383">
</figure>

| Field | Details |
|---|---|
| Technique | Independent2Credit |
| Class | Credit Hijacking |
| Cost | $0 |
| Requirements | A social media account, a new name, a logo, a Friday |
| Not required | Vulnerability reporting, patching, review participation |
| Discovery timing constraint | None (works even after the original disclosure) |
| Scope | All published research |
| Demonstrated in | CVE-2026-99288, Ikotas Labs, 2026-11-27 |

# Abstract

Credit in security research is expensive. You have to find the bug, reproduce it, report it, write a patch, and get it through several rounds of maintainer review. This post introduces **Independent2Credit**, a technique that earns credit while skipping that entire process.

The technique requires no vulnerability report, no patch, and no participation in review, and it works even if the discovery comes after the original disclosure. All it needs is a social media account, a new name, a logo, and a Friday. It costs $0 and, in theory, applies to any published research.

This post reconstructs, using only public records, how Ikotas Labs applied this technique to CVE-2026-99288, and describes how each stage works, where the technique falls short, and how to counter it.

# 1. Introduction

Subtle mismatches in credit have always existed in security research. Sometimes two people report the same bug around the same time; sometimes the person who finds a variant is not the one who found the original bug; sometimes the person who finds a bug is not the one who writes the patch. Most of these cases arise in good faith and get resolved by comparing public records.

The case in this post is the most blatant of them. A vulnerability whose entire record (report, patch, review, merge, stable backport, and CVE assignment) was public reappeared 37 days after its first disclosure, with a new name, a logo, marketing copy, and an announcement that it had been "independently discovered".

Both before and since the arrival of AI, I have reported many Linux kernel vulnerabilities and patched them myself ([records](https://lore.kernel.org/all/?q=Hyunwoo+Kim)). I reported this vulnerability and wrote its patch as well. Since this post is written by a party to the dispute, every claim in it is backed by public records and archives.

# 2. Background: NoisyTCP (CVE-2026-99288)

[NoisyTCP (CVE-2026-99288)](https://www.openwall.com/lists/oss-security/2026/11/15/2) is a remote memory corruption vulnerability in the Linux kernel's TCP stack. TCP established socket lookups (`__inet_lookup_established()`, `__inet6_lookup_established()`) run without locks, and because the socket caches are `SLAB_TYPESAFE_BY_RCU`, the same address can be reused for a different socket in the middle of a lookup.

It can be triggered on any server with two or more RX queues, or one that uses RPS to spread packets across multiple CPUs. There are two trigger paths, and the attacker can pick either one.

- **request_sock reuse ABA**: The request socket found by a stale lookup is freed, and a SYN cookie request with the same tuple is reallocated at the same address. The lookup hands back the new object, which has no listener, and the receive path dereferences the NULL listener and panics the kernel.
- **full child socket ABA**: This path can lead to a remote use-after-free. However, it requires several complex nested races to succeed, so it remains a theoretical path for now. I am currently investigating whether this path can be escalated to remote code execution.

Triggering it is hard on bare metal, but on VMs where vCPU preemption occurs, it triggers within seconds to minutes.

Since all it needs is a plain TCP listener, it can be triggered remotely without authentication against any server that the attacker's TCP packets reach directly, such as Nginx, Apache, and SSH servers running with their default configuration. Even when the target is a web server inside a container, the whole host goes down along with the application. The bug was introduced in 2015 by commit 079096f103fa, remained in the kernel for about 11 years, and was fixed by 4e2b3ef19e0e.

# 3. Background: What Happened

On October 21, 2026, I disclosed this vulnerability and its patch on the netdev mailing list. After review, merge, CVE assignment, and a linux-distros embargo, I published the advisory under the name NoisyTCP.

On November 27 (Friday), Ikotas Labs announced the same vulnerability under a new name, "TCPanic", with a logo, claiming they had "independently discovered" it. They did not report the vulnerability (in their own words, they "didn't really have the bandwidth to report a DoS" [1] <button type="button" class="i2c-arch" data-img="/assets/images/independent2credit/dos.png">[archive]</button>), and they did not take part in the patch discussion either. The announcement made no mention of the original reporter or the original disclosure, and they pointed to a hash tweet posted on October 29 as evidence of independent discovery.

When the October 21 public record was pointed out, they deleted the reply quoting the hash and then the original hash tweet, and explained: "We found it internally early on, but put it off because we were busy". After that, they posted a message mocking the original author for raising the issue [2] <button type="button" class="i2c-arch" data-img="/assets/images/independent2credit/mock.png">[archive]</button>.

# 4. Case Study: Independent2Credit

## Stage 1. Post a Commitment Hash

Post a hash value under the pretext of proving when the discovery was made. It does not matter if it is posted after the original disclosure. Most readers do not compare dates.

<div class="i2c-case">
  <span class="i2c-case-label">CASE</span>
  <figure class="i2c-quote">
    <blockquote class="i2c-orig" lang="en">We discovered *2Die on Oct 29. Down the Planet! d7105ad1c2eee8ecf15a1cbb3d8120765cd1c871e8b6ea04984f032c3a8392bd [3] <button type="button" class="i2c-arch" data-img="/assets/images/independent2credit/hash.png">[archive]</button></blockquote>
    <figcaption>2026-10-29 11:02 UTC, 8 days after the original disclosure</figcaption>
  </figure>
</div>

## Stage 2. Wait

Wait until the original reporter has refined the patch, gotten it through review, had it merged and backported to stable, and had a CVE assigned, and until the embargo has ended. All of the work in this stage is done by the original reporter and the maintainers.

<div class="i2c-case">
  <span class="i2c-case-label">CASE</span>
  <p>Five versions from v1 to v5, review, merge, stable backports, CVE assignment, and embargo coordination: close to four weeks.</p>
</div>

## Stage 3. Rebrand and Announce

Announce it with a new name, a logo, an "independently discovered" claim, and a call to contact you. Do not credit the original reporter. A Friday announcement works well for scaring other people.

<div class="i2c-case">
  <span class="i2c-case-label">CASE</span>
  <figure class="i2c-quote">
    <blockquote class="i2c-orig" lang="ja">TCP通信のみでホスト全体が停止する可能性のあるLinuxカーネルのバグを発見していました。金曜日にごめんなさい🙇 <button type="button" class="i2c-arch" lang="en" data-img="/assets/images/independent2credit/friday.png">[archive]</button></blockquote>
    <p class="i2c-trans">We had discovered a Linux kernel bug that can halt an entire host with TCP traffic alone. Sorry to drop this on a Friday🙇</p>
  </figure>
  <figure class="i2c-quote">
    <blockquote class="i2c-orig" lang="ja">株式会社Ikotas Labsは、LinuxカーネルのTCP処理にあるバグを独自に発見し、「TCPanic」と名付けました。 [4]</blockquote>
    <p class="i2c-trans">Ikotas Labs independently discovered a bug in the way the Linux kernel handles TCP connections. We call it TCPanic.</p>
    <figcaption>2026-11-27 (Fri), logo included</figcaption>
  </figure>
</div>

## Stage 4. Shift the Narrative

When the date problem is pointed out, switch to "we actually found it internally early on, but put it off because we were busy".

<div class="i2c-case">
  <span class="i2c-case-label">CASE</span>
  <figure class="i2c-quote">
    <blockquote class="i2c-orig" lang="ja">社内で早期に本脆弱性を発見していたのですが、忙しすぎて優先度を下げて対処していたら… [5] <button type="button" class="i2c-arch" lang="en" data-img="/assets/images/independent2credit/explain.png">[archive]</button></blockquote>
    <p class="i2c-trans">We had discovered this vulnerability internally early on, but we were so busy that we were handling it at a lower priority, and then…</p>
    <figcaption>2026-11-27</figcaption>
  </figure>
</div>

## Stage 5. Clean Up the Evidence

If, on the timeline, the Stage 1 hash ends up working against you instead, delete the original hash post.

## Stage 6. Mock the Original Author

If the credit dispute continues, belittle the original reporter's research and mock the very act of asking for a factual correction. At this stage, the vulnerability is reclassified as a "worthless vuln that AI just found". It is the very bug that was announced with a new name, a logo, and marketing copy, and the same account called it "an unbelievably wide-ranging DoS" on October 29.

<div class="i2c-case">
  <span class="i2c-case-label">CASE</span>
  <figure class="i2c-quote">
    <blockquote class="i2c-orig" lang="ja">AIが見つけただけのしょうもない脆弱性の所有権を主張しているのを見ると、暇なんだなと思う🤣 [2] <button type="button" class="i2c-arch" lang="en" data-img="/assets/images/independent2credit/mock.png">[archive]</button></blockquote>
    <p class="i2c-trans">Seeing someone insist they own some worthless vuln that AI just found, I guess they've got nothing better to do🤣</p>
    <figcaption>2026-11-30</figcaption>
  </figure>
  <figure class="i2c-quote">
    <blockquote class="i2c-orig" lang="ja">ありえないほど広範囲にわたるDoSです😅 <button type="button" class="i2c-arch" lang="en" data-img="/assets/images/independent2credit/deleted.png">[archive]</button></blockquote>
    <p class="i2c-trans">It's an unbelievably wide-ranging DoS😅</p>
    <figcaption>2026-10-29</figcaption>
  </figure>
</div>

## Stage 7. Secure Persistence

Wait for the new name to replace the original record in search results and in people's memory over time.

# 5. Timeline

| Date | Actor | Event | Source |
|---|---|---|---|
| 2026-10-21 | <span class="i2c-chip i2c-pub">Public record</span> | v1 patch posted to the netdev mailing list, including the bug behavior, a PoC description, and the panic log. From this point on, anyone, and any AI agent, could verify it publicly | [6] |
| **2026-10-29** | <span class="i2c-chip i2c-ikt">Ikotas Labs</span> | **Hash tweet "We discovered \*2Die on Oct 29. Down the Planet!" posted, 8 days after the original disclosure** | [3] <button type="button" class="i2c-arch" data-img="/assets/images/independent2credit/hash.png">[archive]</button> |
| 2026-11-06 | <span class="i2c-chip i2c-pub">Public record</span> | Merged into mainline (4e2b3ef19e0e) | [7] |
| 2026-11-10 | <span class="i2c-chip i2c-pub">Public record</span> | CVE-2026-99288 assigned | [8] |
| 2026-11-15 | <span class="i2c-chip i2c-pub">Public record</span> | NoisyTCP advisory published (after the linux-distros embargo ended) | [9] |
| **2026-11-27 (Fri)** | <span class="i2c-chip i2c-ikt">Ikotas Labs</span> | **"TCPanic" announced with a new name, a logo, and a call to contact them. No credit to the original reporter** | [4] |
| 2026-11-27 | <span class="i2c-chip i2c-pub">Public record</span> | The author pointed to the Oct 21 lore link showing when the vulnerability was first disclosed | [10] |
| 2026-11-27 | <span class="i2c-chip i2c-ikt">Ikotas Labs</span> | Official explanation: they found it internally early on but deprioritized it. | [5] <button type="button" class="i2c-arch" data-img="/assets/images/independent2credit/explain.png">[archive]</button> |
| 2026-11-28 | <span class="i2c-chip i2c-del">Deleted/edited</span> | Reply quoting the hash in the promotional thread deleted | [11] <button type="button" class="i2c-arch" data-img="/assets/images/independent2credit/tcpanic.png">[archive]</button> |
| **2026-11-30** | <span class="i2c-chip i2c-del">Deleted/edited</span> | **Original Oct 29 hash tweet deleted ("This post was deleted by the post author")** | [3] <button type="button" class="i2c-arch" data-img="/assets/images/independent2credit/deleted.png">[archive]</button> |
| 2026-11-30 | <span class="i2c-chip i2c-ikt">Ikotas Labs</span> | **Mocking the original author: "Seeing someone insist they own some worthless vuln that AI just found, I guess they've got nothing better to do🤣"** | [2] <button type="button" class="i2c-arch" data-img="/assets/images/independent2credit/mock.png">[archive]</button> |

# 6. Analysis

## 6.1 What the Hash Proves

A commitment hash proves only that someone held some piece of data at that point in time. If the preimage is never revealed, there is no way to know what that data even was. Even if it is revealed, an October 29 hash proves only that they "knew on October 29". By then, the vulnerability had been on a public mailing list for 8 days, and four versions (v1 through v4) had already been posted.

So the hash cannot support a claim of independent discovery. If anything, it is a record that fixes their discovery to a point after the public disclosure. Seen in that light, the deletion in Stage 5 is a consistent choice.

## 6.2 The "We Found It Earlier" Claim

Ikotas Labs explained that they had found it internally early on, but offered neither a date nor any evidence. This explanation is also inconsistent with the wording of the hash tweet they presented as evidence ("We discovered \*2Die on Oct 29" [3] <button type="button" class="i2c-arch" data-img="/assets/images/independent2credit/hash.png">[archive]</button>).

Even assuming the claim is true, the conclusion is the same. They did not report the vulnerability (in their own words, they "didn't really have the bandwidth to report a DoS" [1] <button type="button" class="i2c-arch" data-img="/assets/images/independent2credit/dos.png">[archive]</button>), did not submit a patch, and did not take part in the patch discussion. If an unreported discovery claimed after the fact can earn independent credit, anyone can make the same claim about every published vulnerability. That is why this technique applies to all research.

# 7. Impact

- **Researchers**: For an individual researcher, credit is almost the only track record there is. Weeks of reproduction, reporting, and responding to reviews can be buried by a single Friday announcement from someone with a marketing budget.
- **Companies**: What this technique produces is promotional material. To customers and investors, a name, a logo, and a call to contact the company read as in-house research capability. Since it turns a very small research cost into a research track record, it is an excellent method if efficiency is all you care about.
- **Ecosystem**: If a precedent forms in which someone who disclosed responsibly loses the credit and is even mocked for it, individual researchers without marketing resources will face a serious problem in publishing their results.

# 8. Mitigations

- Post reports and patches to public mailing lists. Timestamps on lore do not get deleted.
- Archive the other side's claims and mockery as soon as you see them. In this case, the reply quoting the hash, the original article, and the original hash post were all deleted or changed.

# 9. Future Work

This technique is not limited to vulnerability research. It applies to any field that leaves a public record, such as papers, open source contributions, and mathematical theorems. Extending it to other fields would make for interesting follow-up research. I have no plans to carry out that research.

# 10. Conclusion

Independent2Credit works. At least, it does on the timeline of announcement day. But the technique has a limit that cannot be fixed. Public records remain, and timestamps do not change.

I wrote this post to leave a record about research ethics. Here, the work of reporting a bug, writing the patch, and enduring review was buried under a single round of Friday marketing and mocked. That should not happen again. In an era when anyone can do research with AI, basic respect for others matters all the more.

# Acknowledgments

Thanks to Ikotas Labs for demonstrating this technique in practice.

# References

1. Post on X by Ikotas Labs staff (2026-11-27): <https://x.com/satoki00/status/2126242262531416283>
2. Post on X by Ikotas Labs staff (2026-11-30): <https://x.com/satoki00/status/2127203898620600334>
3. Ikotas Labs hash tweet (deleted): <https://x.com/ikotas00/status/2115761171160817673> <button type="button" class="i2c-arch" data-img="/assets/images/independent2credit/hash.png">[archive]</button>
4. Archive of the original article: <https://archive.li/jdI4A>
5. Post on X by Ikotas Labs staff (2026-11-27): <https://x.com/satoki00/status/2126338161387438374>
6. v1 patch, netdev (2026-10-21): <https://lore.kernel.org/all/ath58Egc-oI6p3Jl@v4bel/>
7. Fix commit 4e2b3ef19e0e: <https://git.kernel.org/torvalds/c/4e2b3ef19e0e>
8. CVE-2026-99288: <https://www.cve.org/CVERecord?id=CVE-2026-99288>
9. NoisyTCP advisory: <https://github.com/V4bel/NoisyTCP>
10. Post on X by the author (2026-11-27): <https://x.com/v4bel/status/2126276401770979690>
11. Post on X by the author (2026-11-28): <https://x.com/v4bel/status/2126614493186891911>

<dialog class="i2c-lightbox" id="i2c-lightbox" aria-label="Archived screenshot">
  <button type="button" class="i2c-lb-close" id="i2c-lb-close">Close</button>
  <img id="i2c-lb-img" alt="">
</dialog>

<style>
.prose figure.i2c-logo { margin-right: 0; margin-bottom: 2em; margin-left: 0; }
.prose figure.i2c-logo img { width: 100%; max-width: 340px; height: auto; margin: 0 auto; padding: 0; border: 0; border-radius: var(--radius); background: none; box-shadow: none; }
.i2c-case { margin: 1.5em 0; padding: 4px 0 4px 16px; border-left: 2px solid var(--accent); display: flex; flex-direction: column; gap: 10px; }
.i2c-case > p { margin: 0; color: var(--text-2); }
.i2c-case-label { font-family: var(--font-mono); font-size: 11.5px; letter-spacing: 0.08em; color: var(--accent-ink); }
.i2c-quote { margin: 0; display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.prose blockquote.i2c-orig { margin: 0; padding: 10px 14px; border: 0; border-radius: var(--radius-sm); background: var(--inline-code-bg); color: var(--text); font-size: 15px; overflow-wrap: anywhere; }
.i2c-orig:lang(ja) { font-family: var(--font-sans), "Hiragino Sans", "Noto Sans JP", "Yu Gothic", sans-serif; }
.prose p.i2c-trans { margin: 0; padding: 10px 14px; border: 1px solid var(--border); border-radius: var(--radius-sm); background: var(--surface); color: var(--text); font-size: 15px; }
.i2c-quote figcaption { font-family: var(--font-mono); font-size: 12px; color: var(--muted); }
.i2c-arch { font-family: var(--font-mono); font-size: 12px; color: var(--link); background: none; border: 0; padding: 0 2px; cursor: pointer; white-space: nowrap; }
.i2c-arch:hover { text-decoration: underline; }
.i2c-arch:focus-visible { outline: 2px solid var(--link); outline-offset: 2px; border-radius: 2px; }
.i2c-chip { display: inline-block; font-family: var(--font-mono); font-size: 11.5px; padding: 1px 8px; border-radius: 999px; border: 1px solid currentColor; white-space: nowrap; }
.i2c-pub { color: #2a55c9; }
.i2c-ikt { color: #9c5a06; }
.i2c-del { color: #b0342a; }
dialog.i2c-lightbox { padding: 0; border: 0; background: transparent; max-width: 94vw; max-height: 92vh; overflow: visible; }
dialog.i2c-lightbox::backdrop { background: rgba(6, 8, 12, 0.8); }
.prose dialog.i2c-lightbox img { display: block; margin: 0; padding: 0; border: 0; box-shadow: none; background: none; max-width: 94vw; max-height: 84vh; width: auto; height: auto; border-radius: 8px; }
.i2c-lb-close { display: block; margin: 0 0 8px auto; font-family: var(--font-mono); font-size: 13px; color: var(--text); background: var(--surface); border: 1px solid var(--border); border-radius: 6px; padding: 4px 10px; cursor: pointer; }
</style>

<script>
(function () {
  var dlg = document.getElementById('i2c-lightbox');
  var img = document.getElementById('i2c-lb-img');
  if (!dlg || !img) return;
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('button.i2c-arch');
    if (!b) return;
    img.src = b.getAttribute('data-img');
    img.alt = 'Archived screenshot';
    if (typeof dlg.showModal === 'function') { dlg.showModal(); } else { dlg.setAttribute('open', ''); }
  });
  function closeDlg() { if (typeof dlg.close === 'function') { dlg.close(); } else { dlg.removeAttribute('open'); } }
  dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target === img) closeDlg(); });
  document.getElementById('i2c-lb-close').addEventListener('click', closeDlg);
})();
</script>
