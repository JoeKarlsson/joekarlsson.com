---
title: "I ran a security audit on my homelab. Here's what I found and what to check on yours."
seoTitle: 'Homelab Security Audit: What to Check'
shareTitle: "I ran a security audit on my homelab. Here's what to check on yours."
date: 2026-12-15T09:00:00Z # set at publish
slug: 'homelab-security-audit'
description: 'The ten questions from my homelab security audit, what each one turned up, and a read-only Claude prompt to ask each one about your own setup.'
categories: ['Homelab']
tldr: "Being small doesn't keep a homelab off the scanners. My audit found two paths to root, each made of settings that looked harmless alone: gadgets beside servers that took root passwords, and an internet-facing app in a privileged container. A path to root is often a few small misconfigurations lined up, so check what each one connects to, and give every fix a check that warns if it comes back."
faq:
  - question: 'Is a small homelab really a target for hackers?'
    answer: "Yes. Scanners don't pick targets by size; they try every address. In Unit 42's 2021 study, 80% of 320 honeypots exposed on the internet were compromised within 24 hours."
  - question: 'How do I start a homelab security audit?'
    answer: 'Start with what can reach your lab from the internet, then which apps skip logins, then how you log in to your servers. Those three cover the ways in. After that, check what a compromised container or gadget could reach next.'
  - question: 'Can I use Claude or another AI agent to audit my homelab?'
    answer: 'Yes, for reading configs and logs and pointing out problems. Tell it to change nothing, and check what it reports, because it makes confident mistakes. Think about what the agent itself can reach before you hand it your repo.'
  - question: 'Which CVEs should I fix first in a homelab?'
    answer: 'The ones on services that face the internet, and the ones on a path from an untrusted device to root. A scanner will list thousands; most sit on packages nothing exposes.'
---

My homelab had two easy paths to root. Cheap smart-home gadgets sat on the same network as servers that let root log in with a password. And a media server I reach from outside the house ran in a privileged container, so one bug in it would have been root on its host. None of those settings looked dangerous on its own. Lined up, they were a way in. I found both in a three-week security audit of my own setup. Claude helped me run the audits and answer the questions, but a lot of the questions I couldn't even ask until I had the tooling in place to see the answers. You can't fix what you can't see.

These are the ten questions I asked: what's exposed to the internet, which apps skip logins, SSH, containers, secrets, AI agents, IoT gadgets, outdated software, the accounts behind the lab, and whether I'd notice a break-in. For each one you get what it turned up for me, what a good answer looks like, and a read-only prompt to paste into Claude or any other coding agent. It's for anyone self-hosting something reachable from the internet, or keeping smart-home gadgets beside their servers. No security background needed. I'm not a security researcher, and most of this I learned in those three weeks. By the end you'll know where your own paths to root run, and have a check for each fix so it stays fixed.

For years I figured I was too small to be a target. Scanners have swept the whole internet for twenty years, and they don't care who owns an address. When Unit 42 put honeypots on the public internet, ["80% of the 320 honeypots were compromised within 24 hours"](https://unit42.paloaltonetworks.com/exposed-services-public-clouds/ 'cite: Unit 42, November 2021'). What's changed since is how cheap it is to exploit what a scan finds, and AI is making it cheaper. I wanted to find my own mistakes before a scanner did.

The prompts below only read and report. Every one ends by telling the agent to change nothing, because a prompt gets copied on its own, without this paragraph. The agent will also be confidently wrong sometimes, so treat what it tells you as a lead to check.

## 1. What can reach my homelab from the internet?

<!-- VISUAL B6: private-window before/after screenshots (shared with section 2) -->

All my public sites go through one Cloudflare tunnel into one reverse proxy, and CrowdSec reads that proxy's logs and bans scanners. That's the design. The first time I asked this question, a couple of months before the audit, I found two standby tunnels left from old experiments, and they went straight to their apps, around the proxy. Nothing banned anyone who came in that way. I deleted both.

My monitoring watched the proxy, so traffic through those tunnels never showed up anywhere I looked. Ask this one again after every experiment.

**A good answer:** you can say what every public hostname, tunnel and port-forward is for, and everything public goes through the one place you watch.

```text
List every service in this repo that is reachable from the internet: public
hostnames, tunnels, port-forwards, and anything listening on a public address.
For each one, say how it's exposed and what it's for. Flag anything that
bypasses the reverse proxy or that you can't explain.
Read only: don't change, restart or connect to anything.
```

No repo? Paste your router's port-forward list and your tunnel config into the chat instead.

## 2. Which of my apps would let a stranger in without a password?

One of my media apps had no login. Its settings page handed out its own API key and the token for my media server to anyone who asked for it, and it could delete files. It sat on my network that way until this audit. Now it's behind my single sign-on, and its port only answers a short list of machines.

The tool I installed for the audit had the same problem out of the box. Its Docker setup shipped four demo users with passwords anyone can look up. I deleted them on day one, but only because I read the compose file line by line.

**A good answer:** every app asks for a login, or sits behind something that does, and no default or demo accounts exist.

```text
From the config in this repo, tell me for each web app: does it have its own
login, do any default or demo accounts exist, and what would it show someone
who isn't logged in? Answer from the config, not by sending requests.
Read only: don't change, restart or connect to anything.
```

No repo? Paste your `docker compose` files.

## 3. Could someone log in to my servers with a guessed password?

Machines at the heart of my lab let root log in over SSH with a password. Wazuh's hardening checklist flagged them, and they take keys only now. A few smaller boxes took SSH passwords too, until the same week.

None of that SSH was open to the internet, so the risk wasn't bots. It was the first hop of my first path: anything already on the network, like a hacked plug, can guess passwords as fast as it likes.

**A good answer:** keys only, no root login by password, and you can name every key in `authorized_keys`.

```text
Here's each host's sshd_config and authorized_keys. Tell me whether password
logins or root logins are allowed, and list each key with what it might belong
to. Flag any key you can't match to a person or a job.
Read only: don't change, restart or connect to anything.
```

No easy way to grab the files? Run `sshd -T` on each host and paste the output.

## 4. If one container gets hacked, can it reach the rest of my homelab?

This is the question that turned my list of separate problems into paths. Path one: a smart plug I can't patch, on the same network as hosts that took root passwords over SSH. Path two: a media server, open to the internet and running privileged, so a bug in it was root on the server under it. Neither path needed anything clever, only the next hop being open. A few other containers ran privileged too. All but one run unprivileged now, so an escape from them no longer lands as root on the host, and the last one has its reason written down.

![Paper collage on black: a power plug tips a row of five dominoes that fall all the way into a rack server. They stand back up, a hand plucks the middle one, and the next run stops at the gap. ONE PATH.](/images/blog/homelab-security-audit/one-path.svg)

When you find a weak spot, check what it connects to before you decide how much it matters.

**A good answer:** containers run unprivileged, nothing mounts the Docker socket it doesn't need, and each container reaches only what its job needs.

```text
From the config alone, tell me which containers run privileged or as root,
which mount the Docker socket, and what each one could reach on the network if
it were compromised. Then describe the shortest path from the least trusted
device on my network to root on a server. Don't attempt any step.
Read only: don't change, restart or connect to anything.
```

No repo? Paste the output of `docker inspect` for each container, plus your compose files.

## 5. Where are my passwords and keys lying around?

The secrets I'd put in the right place were fine. The problem was every copy. Two services still had hand-made copies of their settings files from before I managed them in code, holding API keys and logins. An old copy of a script had a network password typed into it. And one health check sent an API key in a URL, which means it landed in logs.

Anyone who got onto one of those boxes would have found keys to others.

**A good answer:** secrets live in one place, and nothing readable holds a copy.

```text
Find every secret in this folder that sits in a plain file, an old or backup
copy, a URL or a log. Report the file and line for each. Don't print the
secret values.
Read only: don't change, restart or connect to anything.
```

No agent handy? [gitleaks](https://github.com/gitleaks/gitleaks) does most of this on its own.

## 6. What could an AI agent do with access to my homelab?

Claude Code helped me run this audit from my infrastructure repo. It's the reason three weeks was enough. It also has more access than anything else in the house: from that repo it can SSH into both hosts and read the credential files the services use. What keeps it in line is hooks that refuse risky commands and a rule that every change goes through code and tests. Its access is about as wide as mine, which fails my own test below. I accepted that for the audit, since reading everything was the job, and I haven't narrowed it since.

An attacker's agent that lands in one of your containers does the same thing mine does: reads everything it can reach, so ask the question about both.

**A good answer:** the agent has only what the job needs, and nothing it can read hands it more.

```text
With the access you have right now, list what you could read, change or reach:
hosts, credentials, accounts and services. Don't try any of it.
Read only: don't change, restart or connect to anything.
```

## 7. What can the cheap IoT gadgets on my network reach?

I can't vet the firmware in a cheap smart plug, and I can't update most of it. Some of mine still sit on the main network beside my servers, which is where my first path to root started.

The question runs the other way too: what do they send out? A cheap IR remote of mine asks for its maker's servers every few seconds, all day. Those names don't exist anymore, so every lookup fails and it asks again. Gadgets outlive their makers' servers, and if a name like that ever answers again, whoever controls it gets every gadget still asking. Your DNS log shows you which of yours are still asking.

Name-brand gear isn't much better. Researchers at IMC 2024 found smart TVs from LG and Samsung capturing what's on screen and sending fingerprints of it home, and [LG's own documentation says its content recognition "captures frames every 10ms"](https://arxiv.org/html/2409.06203 'cite: Anselmi et al., IMC 2024, quoting LG | quote: LG’s official documentation mentions that its ACR captures frames every 10ms').

<!-- VISUAL B7: LG's own documentation the paper cites ([Solutions, 2023]), archived copy; or the paper's figure (CC BY 4.0, credit in caption) -->

**A good answer:** gadgets live on their own network, reach only what they need, and the ones Home Assistant controls locally get no internet. [How to get started with homelab security in 2027](/blog/how-to-get-started-with-homelab-security/) shows how to set that up.

```text
Here's my DNS query log. Which devices talk to domains I wouldn't expect, and
which of them look like they don't need the internet at all?
Read only: don't change, restart or connect to anything.
```

No DNS log? Export your router's client list, or Pi-hole's or AdGuard's query log.

## 8. Which of my outdated software actually matters?

My first Trivy scan of my running images found thousands of fixable high and critical findings. A number like that is useless until you sort it.

![Beeswarm on a log scale of fixable high and critical findings per app, one dot per app, Docker images only. 6 scanned apps that answer the internet hold 742 findings (15%); 36 apps reachable only from home hold 4,358 (85%). The internet-facing row is the short list to fix first. A finding is one fixable CVE in one package of one image; three internet-facing apps outside Docker weren't scanned.](/images/blog/homelab-security-audit/findings-by-exposure.svg)

Two sorts did most of the work. First, what faces the internet and what sits on a path to root goes to the top. Second, a lot of the rest were on packages nothing used. Purging packages nothing used cleared about two thirds of the critical CVEs inside my containers. One small box I use for one job had a whole printer stack installed that it never needed.

**A good answer:** you fix internet-facing and on-the-path findings first, remove what you don't use, and leave the long tail for the next round of updates.

```text
Here's my vulnerability scanner output and the list of services I expose to
the internet. Rank the findings: internet-facing first, then anything on a
path to root, then the rest. Point out packages that look unused.
Read only: don't change, restart or connect to anything.
```

No scanner yet? Run `trivy image <name>` on each image you expose and paste the results.

## 9. If someone stole my GitHub, Cloudflare or Tailscale login, what would they get?

A lot. My GitHub holds the code that builds every container. Cloudflare holds my DNS and the tunnel. Tailscale is the way into the house. These accounts are part of the lab, and I'd never audited them like it.

Those three already had 2FA. My password manager's audit found plenty of other logins without it, though, and some were accounts that matter. I'm working through that list now, email and money first. A daily check also compares these three accounts against a baseline and warns me about new keys, devices or webhooks, which is what a takeover would add.

**A good answer:** 2FA on every account that controls the lab, and a way to notice when one changes.

```text
Here's the list of accounts my homelab depends on. For each one, tell me what
it controls and what an attacker could do with it. Rank them by damage.
Read only: don't change, restart or connect to anything.
```

## 10. Would I even notice if something got in?

Before this audit, no. CrowdSec banned scanners at the edge and every container sent its logs to Loki, but nothing watched what happened on each machine or inside my network. A compromised gadget scanning its neighbors would have gone unnoticed.

The other nine questions are about keeping people out. This one is about what happens when that fails. Now a decoy device pages me the moment anything touches it, and one tap on my phone moves a misbehaving device onto an empty quarantine network. I built that in [How to get started with homelab security in 2027](/blog/how-to-get-started-with-homelab-security/).

**A good answer:** something tells you within minutes, somewhere you'll see it, and you can cut the device off.

```text
From the config, what on this network would alert me if a device started
scanning the others? Where would that alert go, and how fast?
Read only: don't change, restart or connect to anything.
```

## How I keep the fixes fixed

My containers get rebuilt from code all the time ([why I run them that way](/blog/opentofu-proxmox-immutable-homelab/)). A fix I made by hand would be gone at the next rebuild, and I'd never know.

So every fix ships with a check that proves it's still fixed. The daily health check audits the Proxmox security settings every run: root SSH by password, root keys nobody recognizes, privileged containers. A second check warns when a Pi takes SSH passwords again. A test refuses any commit that puts a secret in a URL. The weekly nuclei scan of my public sites only reports what's new since last week, so a finding never sits in a pile.

If you don't run your lab from code, you can still copy the idea. From outside your network, request each public hostname on a schedule and fail if anything answers without asking for a login.

My firewall had a pile of duplicate rules left from a migration. They weren't holes, but they hid the real rules, so a check now warns when a rule shows up twice. The checks catch plain bugs too: one found a weekly update job that matched no host and reported success while updating nothing.

## What I haven't fixed yet

Some gadgets still sit on the main network. Most of those scanner findings are still there, waiting on upstream updates. And 2FA is still missing on more accounts than I'd like. My own coding agent can still reach more than any single job needs. Neither path to root is open anymore. The rest I'll keep working down, and the checks will tell me if anything I've already fixed comes back.
