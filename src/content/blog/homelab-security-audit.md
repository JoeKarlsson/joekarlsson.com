---
title: "I ran a security audit on my homelab. Here's what I found and what to check on yours."
seoTitle: 'Homelab Security Audit: What to Check'
shareTitle: "I ran a security audit on my homelab. Here's what to check on yours."
date: 2026-12-09T15:00:00Z
slug: 'homelab-security-audit'
description: 'A homelab security audit in ten questions: what each one turned up in my lab, and a read-only Claude prompt that asks the same question about your own setup.'
heroVideo: '/images/blog/homelab-security-audit/archival-4c005c8e.mp4'
categories: ['Homelab']
tldr: 'My audit found two paths to root, each made of settings that looked harmless alone: gadgets beside servers that took root passwords, and an internet-facing app in a privileged container. A path to root is often a few small misconfigurations lined up, so check what each one connects to, and give every fix a check that warns if it comes back.'
faq:
  - question: 'Is a small homelab really a target for hackers?'
    answer: "Yes. Scanners don't pick targets by size; they try every address. In Unit 42's 2021 study, 80% of 320 cloud honeypots with weak passwords were compromised within 24 hours."
  - question: 'How do I start a homelab security audit?'
    answer: 'Start with what can reach your lab from the internet, then which apps skip logins, then how you log in to your servers. Those three cover the ways in. After that, check what a compromised container or gadget could reach next.'
  - question: 'Can I use Claude or another AI agent to audit my homelab?'
    answer: 'Yes, for reading configs and logs and pointing out problems. Tell it to change nothing, and check what it reports, because it makes confident mistakes. Think about what the agent itself can reach before you hand it your repo.'
  - question: 'How long does a homelab security audit take?'
    answer: 'Mine took three weeks, with Claude reading configs and logs. The first three questions (what the internet can reach, which apps skip logins, how your servers accept SSH) fit in a weekend.'
  - question: 'Which CVEs should I fix first in a homelab?'
    answer: 'Fix the ones on services that face the internet first, then the ones on a path from an untrusted device to root. A scanner will list thousands; most sit on packages nothing exposes.'
heroImage: '/images/blog/homelab-security-audit/thumb-69d3f73f.webp'
mastheadImage: '/images/blog/homelab-security-audit/archival-4c005c8e.webp'
heroAlt: 'A factory worker in overalls lowers a gauge into each cylinder of an engine block, one after another'
---

My homelab had two easy paths to root.

- Cheap smart-home gadgets sat on the same network as servers that let root log in with a password.
- A media server I reach from outside the house ran in a privileged container, so one bug in it would have been root on its host.

None of those settings looked dangerous on its own, but lined up they were a way in. I found both in a three-week homelab security audit of my own setup, with Claude helping me run it. Both are closed now, and a daily check warns me if either comes back.

Scanners sweep every address, whoever owns it, and [AI is making it cheaper to exploit what they find](https://www.anthropic.com/news/disrupting-AI-espionage 'cite: Anthropic, November 13, 2025'). I wanted to find my own mistakes before one did.

Most of this I learned in those three weeks, and you don't need a security background to follow along.

## The ten questions

What I asked, what each question turned up, and where it stands as of December 2026. Each question below has the full story and a prompt to ask it about your own lab.

| #   | Question                                                                                                                  | What I found                           | Now                |
| --- | ------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- | ------------------ |
| 1   | [What can reach my homelab from the internet?](#1-what-can-reach-my-homelab-from-the-internet)                            | Two old tunnels around my proxy        | Deleted            |
| 2   | [Which apps let a stranger in without a password?](#2-which-of-my-apps-would-let-a-stranger-in-without-a-password)        | An app with no login; demo users       | Fixed              |
| 3   | [Could someone guess their way onto my servers?](#3-could-someone-log-in-to-my-servers-with-a-guessed-password)           | Root logins by password                | Keys only          |
| 4   | [If one container gets hacked, what can it reach?](#4-if-one-container-gets-hacked-can-it-reach-the-rest-of-my-homelab)   | Two paths to root                      | Both broken        |
| 5   | [Where are my passwords and keys lying around?](#5-where-are-my-passwords-and-keys-lying-around)                          | Old copies holding keys                | Cleaned up         |
| 6   | [What could an AI agent do here?](#6-what-could-an-ai-agent-do-with-access-to-my-homelab)                                 | My agent could reach almost everything | Guarded by hooks   |
| 7   | [What can the cheap gadgets reach?](#7-what-can-the-cheap-iot-gadgets-on-my-network-reach)                                | Gadgets beside my servers              | Own network        |
| 8   | [Which outdated software matters?](#8-which-of-my-outdated-software-actually-matters)                                     | Thousands of findings                  | Exposed apps first |
| 9   | [What would a stolen login get someone?](#9-if-someone-stole-my-github-cloudflare-or-tailscale-login-what-would-they-get) | Accounts I'd never audited             | Daily change check |
| 10  | [Would I notice a break-in?](#10-would-i-even-notice-if-something-got-in)                                                 | No                                     | Yes, now           |

### How to use the prompts

Each question ends with a prompt. Open Claude Code (or any coding agent) in the folder where your homelab's config lives, paste the prompt, and read what it reports. No config repo? Each prompt says what to paste in instead.

The prompts only read and report. Every one ends by telling the agent to change nothing, because a prompt gets copied on its own. The agent will also be confidently wrong sometimes, so treat what it tells you as a lead to check.

## 1. What can reach my homelab from the internet?

All my public sites go through one Cloudflare tunnel into one reverse proxy. CrowdSec reads that proxy's logs and bans scanners. That's the design.

![How my public traffic is meant to flow: from the internet through one Cloudflare tunnel into one reverse proxy, then to the apps. CrowdSec reads the reverse proxy’s logs and bans scanners. Two old standby tunnels, now deleted, went from the internet straight to their apps and around the proxy, so nothing watched or banned anyone who came in that way.](/images/blog/homelab-security-audit/exposure-map.svg)

The first time I asked this question, I found two standby tunnels left from old experiments. They went straight to their apps, around the proxy, so nothing banned anyone who came in that way. My monitoring watched the proxy, so that traffic never showed up anywhere I looked. I deleted both.

Ask this one again after every experiment.

**A good answer:** you can say what every public hostname, tunnel and port-forward is for, and everything public goes through the one place you watch.

**Prompt: map everything the internet can reach**

```text
List every service in this repo that is reachable from the internet: public
hostnames, tunnels, port-forwards, and anything listening on a public address.
For each one, say how it's exposed and what it's for. Flag anything that
bypasses the reverse proxy or that you can't explain.
Read only: don't change, restart or connect to anything.
```

No repo? Paste your router's port-forward list and your tunnel config into the chat instead.

## 2. Which of my apps would let a stranger in without a password?

One of my media apps had no login. Its settings page handed out its own API key and my media server's token to anyone who asked, and it could delete files. Now it's behind my single sign-on, and its port only answers a short list of machines.

The tool I installed for the audit had the same problem out of the box. Its Docker setup shipped four demo users with passwords anyone can look up. I deleted them on day one, but only because I read the compose file line by line.

**A good answer:** every app asks for a login, or sits behind something that does, and no default or demo accounts exist.

**Prompt: find apps with no login or default accounts**

```text
From the config in this repo, tell me for each web app: does it have its own
login, do any default or demo accounts exist, and what would it show someone
who isn't logged in? Answer from the config, not by sending requests.
Read only: don't change, restart or connect to anything.
```

No repo? Paste your `docker compose` files.

## 3. Could someone log in to my servers with a guessed password?

Machines at the heart of my lab let root log in over SSH with a password. Wazuh's hardening checklist flagged them, and they take keys only now. A few smaller boxes took SSH passwords too, until the same week.

None of that SSH was open to the internet. The risk was the first hop of my first path: anything already on the network, like a hacked plug, can guess passwords as fast as it likes.

**A good answer:** your servers only accept SSH keys, never passwords; root can't log in with a password at all; and you know who or what every key in `authorized_keys` belongs to.

**Prompt: check how my servers accept SSH logins**

```text
Here's each host's sshd_config and authorized_keys. Tell me whether password
logins or root logins are allowed, and list each key with what it might belong
to. Flag any key you can't match to a person or a job.
Read only: don't change, restart or connect to anything.
```

No easy way to grab the files? Run `sshd -T` on each host and paste the output.

## 4. If one container gets hacked, can it reach the rest of my homelab?

This is the question that turned my list of separate problems into paths. Neither path needed anything clever, only the next hop being open.

![My two paths to root, each a chain of settings that looked harmless alone, and both broken now. Path one: a cheap smart plug, on the same flat network as my servers, which let root log in over SSH with a password, so a hacked plug could have guessed its way to root on a host. Now the gadgets have their own network and SSH takes keys only. Path two: a media server open to the internet, running in a privileged container, so one bug in it was root on its host. Now the container runs unprivileged.](/images/blog/homelab-security-audit/two-paths.svg)

A few other containers ran privileged too. All but one run unprivileged now, so an escape from them no longer lands as root on the host, and the last one has its reason written down.

![Paper collage on black: a power plug tips a row of five dominoes that fall all the way into a rack server. They stand back up, a hand plucks the middle one, and the next run stops at the gap. ONE PATH.](/images/blog/homelab-security-audit/one-path.svg)

When you find a weak spot, check what it connects to before you decide how much it matters, since breaking one hop breaks the whole path.

**A good answer:** containers run unprivileged, nothing mounts the Docker socket it doesn't need, and each container reaches only what its job needs.

**Prompt: trace the paths to root**

```text
From the config alone, tell me which containers run privileged or as root,
which mount the Docker socket, and what each one could reach on the network if
it were compromised. Then describe the shortest path from the least trusted
device on my network to root on a server. Don't attempt any step.
Read only: don't change, restart or connect to anything.
```

No repo? Paste the output of `docker inspect` for each container, plus your compose files.

## 5. Where are my passwords and keys lying around?

The secrets I'd put in the right place were fine. Copies of them were lying around:

- Two services still had hand-made copies of their settings files, holding API keys and logins.
- An old copy of a script had a network password typed into it.
- One health check sent an API key in a URL, so it landed in logs.

Anyone who got onto one of those boxes would have found keys to others.

**A good answer:** secrets live in one place, and nothing readable holds a copy.

**Prompt: find secrets lying around**

```text
Find every secret in this folder that sits in a plain file, an old or backup
copy, a URL or a log. Report the file and line for each. Don't print the
secret values.
Read only: don't change, restart or connect to anything.
```

No agent handy? [gitleaks](https://github.com/gitleaks/gitleaks) does most of this on its own.

## 6. What could an AI agent do with access to my homelab?

Claude Code helped me run this audit from my infrastructure repo, and it's the reason three weeks was enough. During the audit it had more access than anything else in the house: from that repo it could SSH into my hosts and read the credential files the services use, because reading everything was the job.

What keeps it in line is hooks that refuse risky commands, and a rule that every change goes through code and tests.

An attacker's agent that lands in one of your containers does the same thing mine does: reads everything it can reach. Ask this question about both.

**A good answer:** the agent has only what the job needs, and nothing it can read hands it more.

**Prompt: ask your agent what it can reach**

```text
With the access you have right now, list what you could read, change or reach:
hosts, credentials, accounts and services. Don't try any of it.
Read only: don't change, restart or connect to anything.
```

## 7. What can the cheap IoT gadgets on my network reach?

I can't vet the firmware in a cheap smart plug, and I can't update most of it. Some of mine sat on the main network beside my servers, which is where my first path to root started.

The question runs the other way too: what do they send out?

A cheap IR remote of mine asked for its maker's servers every few seconds, all day. Those names don't exist anymore, so every lookup failed and it asked again. If a name like that ever answers again, whoever controls it gets every gadget still asking.

Name-brand gear isn't much better. Researchers at IMC 2024 found smart TVs from LG and Samsung sending traffic that matches fingerprints of what's on screen, and [LG's own documentation says its content recognition "captures frames every 10ms"](https://arxiv.org/html/2409.06203 'cite: Anselmi et al., IMC 2024, quoting LG | quote: LG’s official documentation mentions that its ACR captures frames every 10ms').

![Two traffic charts of an LG TV's traffic to its content-recognition servers over ten minutes. Watching broadcast TV or an HDMI input, it sends a burst of up to about 6,000 bytes every 15 seconds. Idle, or on free streaming channels, apps or screen casting, it sends a small blip about once a minute.](/images/blog/homelab-security-audit/lg-acr-traffic.webp)

_An LG TV's traffic to its content-recognition servers, ten minutes per panel, in the UK with tracking opted in. Top: broadcast TV and an HDMI input. Bottom: idle, free streaming channels, apps and casting. Figure 4a from [Anselmi et al., IMC 2024](https://arxiv.org/abs/2409.06203), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)._

**A good answer:** gadgets live on their own network, reach only what they need, and the ones [Home Assistant](/blog/how-to-get-started-with-home-assistant/) controls locally get no internet. [How to get started with homelab security in 2027](/blog/how-to-get-started-with-homelab-security/) shows how to set that up.

**Prompt: find gadgets talking where they shouldn't**

```text
Here's my DNS query log. Which devices talk to domains I wouldn't expect, and
which of them look like they don't need the internet at all?
Read only: don't change, restart or connect to anything.
```

No DNS log? Export your router's client list, or Pi-hole's or AdGuard's query log.

## 8. Which of my outdated software actually matters?

My first Trivy scan of my running images found thousands of fixable high and critical findings. A number like that is useless until you sort it.

![Beeswarm on a log scale of fixable high and critical findings per app, one dot per app, Docker images only. 6 scanned apps that answer the internet held 742 findings (15%); 36 apps reachable only from home held 4,358 (85%). The internet-facing row is the short list to fix first. A finding is one fixable CVE in one package of one image.](/images/blog/homelab-security-audit/findings-by-exposure.svg)

Two sorts did most of the work:

1. **What faces the internet, or sits on a path to root, goes to the top.**
2. **Remove what nothing uses.** Purging unused packages cleared about two thirds of the critical CVEs inside my containers. One small box I use for one job had a whole printer stack it never needed.

**A good answer:** you fix internet-facing and on-the-path findings first, remove what you don't use, and leave the long tail for the next round of updates.

**Prompt: rank my scanner findings**

```text
Here's my vulnerability scanner output and the list of services I expose to
the internet. Rank the findings: internet-facing first, then anything on a
path to root, then the rest. Point out packages that look unused.
Read only: don't change, restart or connect to anything.
```

No scanner yet? Run `trivy image <name>` on each image you expose and paste the results.

## 9. If someone stole my GitHub, Cloudflare or Tailscale login, what would they get?

A lot. My GitHub holds the code that builds every container. Cloudflare holds my DNS and the tunnel. Tailscale is the way into the house. These accounts are part of the lab, and I'd never audited them like it.

Those three already had 2FA.

A daily check also compares those three accounts against a baseline and warns me about new keys, devices or webhooks, which is what a takeover would add.

**A good answer:** 2FA on every account that controls the lab, and a way to notice when one changes.

**Prompt: rank the accounts my lab depends on**

```text
Here's the list of accounts my homelab depends on. For each one, tell me what
it controls and what an attacker could do with it. Rank them by damage.
Read only: don't change, restart or connect to anything.
```

## 10. Would I even notice if something got in?

Before this audit, no. CrowdSec banned scanners at the edge and every container sent its logs to Loki, but nothing watched what happened on each machine or inside my network. A hacked gadget scanning its neighbors would have gone unnoticed.

The other nine questions keep people out; this one assumes they got in. Now a tripwire, a decoy device nothing legitimate touches, pages me the moment anything touches it, and one tap on my phone moves a misbehaving device onto an empty Quarantine network. How I built that, step by step, is in [How to get started with homelab security in 2027](/blog/how-to-get-started-with-homelab-security/).

**A good answer:** something tells you within minutes, somewhere you'll see it, and you can cut the device off.

**Prompt: check whether I'd notice an intruder**

```text
From the config, what on this network would alert me if a device started
scanning the others? Where would that alert go, and how fast?
Read only: don't change, restart or connect to anything.
```

## How I keep the fixes fixed

My containers get rebuilt from code all the time ([why I run them that way](/blog/opentofu-proxmox-immutable-homelab/)). A fix I made by hand would be gone at the next rebuild, and I'd never know.

So every fix ships with a check that proves it's still fixed.

![How I keep a fix fixed: I make the fix in code, never by hand, and my containers rebuild from that code, so a fix made by hand would vanish at the next rebuild. Daily checks then test that the fix still holds: no root SSH by password, no root keys nobody recognizes, no privileged containers, no Pi taking SSH passwords. If one comes back, it warns me and I fix it in code again. A test also refuses any commit that puts a secret in a URL.](/images/blog/homelab-security-audit/fixes-stay-fixed.svg)

- The daily health check audits root SSH by password, root keys nobody recognizes, and privileged containers.
- A second check warns when a Pi takes SSH passwords again.
- A test refuses any commit that puts a secret in a URL.
- The weekly nuclei scan only reports what's new since last week, so a finding never sits in a pile.

No lab-as-code? You can still copy the idea: from outside your network, request each public hostname on a schedule and fail if anything answers without asking for a login.

The checks catch plain bugs too. One found a weekly update job that matched no host and reported success while updating nothing.

## What's next

I'm not done. Neither path to root is open anymore, and the checks will tell me if anything I've fixed comes back.
