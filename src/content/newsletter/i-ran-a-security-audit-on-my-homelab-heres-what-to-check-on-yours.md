---
title: "I Ran a Security Audit on My Homelab. Here's What to Check on Yours"
seoTitle: 'What to Check in a Homelab Security Audit'
date: 2027-01-21T08:00:00Z
slug: 'i-ran-a-security-audit-on-my-homelab-heres-what-to-check-on-yours'
description: 'It found two easy paths to root. Neither needed anything clever, only the next hop being open, and both are closed now.'
recapOf: 'homelab-security-audit'
cardPhoto: '/images/blog/homelab-security-audit/archival-4c005c8e.webp'
cardPhotoAlt: 'an archival film still of a factory worker lowering a gauge into each cylinder of an engine block'
heroImage: '/images/newsletter/i-ran-a-security-audit-on-my-homelab-heres-what-to-check-on-yours/card-5b3e95e7.webp'
heroAlt: 'Works on My Machine card for I Ran a Security Audit on My Homelab. Here’s What to Check on Yours, with an archival film still of a factory worker lowering a gauge into each cylinder of an engine block framed in a pink crayon box'
---

Cheap smart-home gadgets sat on the same network as servers that let root log in with a password. And a media server I reach from outside the house ran in a privileged container, so one bug in it would have been root on its host.

None of those settings looked dangerous on its own, but lined up they were a way in. I found both in a three-week homelab security audit of my own setup, with Claude helping me run it.

![My two paths to root, both broken now. Path one: a smart plug with no patches, on a flat network beside the servers, where SSH took root passwords, leading to root on a host. Now the gadgets have their own network and SSH takes keys only. Path two: anyone on the internet, a media server open to it, running in a privileged container, leading to root on its host. Now the container runs unprivileged.](/images/blog/homelab-security-audit/two-paths.svg)

If you run a homelab, two habits from the audit carry over: check what each weak spot connects to before you decide how much it matters, and give every fix a check that warns you if it comes back.

Scanners sweep every address, whoever owns it, and [AI is making it cheaper to exploit what they find](https://www.anthropic.com/news/disrupting-AI-espionage). I wanted to find my own mistakes before one did.

[The full post](/blog/homelab-security-audit/) has all ten questions I asked, what each one turned up, and a prompt for each to paste into Claude Code (or any coding agent) and ask about your own lab. The prompts only read and report. The agent will also be confidently wrong sometimes, so treat what it tells you as a lead to check.

## Break one hop and the whole path breaks

None of my SSH was open to the internet. The risk was the first hop of my first path: anything already on the network, like a hacked plug, can guess passwords as fast as it likes.

Asking what a hacked container could reach is what turned my list of separate problems into paths. Breaking one hop breaks the whole path, so the gadgets have their own network now, SSH takes keys only, and the media server's container runs unprivileged.

## The old tunnels around my proxy

All my public sites go through one Cloudflare tunnel into one reverse proxy. CrowdSec reads that proxy's logs and bans scanners. That's the design.

![How my public traffic is meant to flow: from the internet through one Cloudflare tunnel into one reverse proxy, then to the apps, with CrowdSec reading the proxy's logs and banning scanners. Two old tunnels, now deleted, went from the internet straight to the apps, around the proxy, where nothing watched or banned anyone.](/images/blog/homelab-security-audit/exposure-map.svg)

The first time I asked what could reach my lab from the internet, I found two standby tunnels left from old experiments. They went straight to their apps, around the proxy, so nothing banned anyone who came in that way. My monitoring watched the proxy, so that traffic never showed up anywhere I looked. I deleted both.

Ask that again after every experiment.

## The gadgets I can't patch

I can't vet the firmware in a cheap smart plug, and I can't update most of it. Some of mine sat on the main network beside my servers, which is where my first path to root started.

The question runs the other way too: what do they send out? A cheap IR remote of mine asked for its maker's servers every few seconds, all day. Those names don't exist anymore, so every lookup failed and it asked again. If a name like that ever answers again, whoever controls it gets every gadget still asking.

Name-brand gear isn't much better. Researchers at IMC 2024 found smart TVs from LG and Samsung sending traffic that matches fingerprints of what's on screen, and [LG's own documentation says its content recognition "captures frames every 10ms"](https://arxiv.org/html/2409.06203).

![Two traffic charts of an LG TV's traffic to its content-recognition servers over ten minutes. Watching broadcast TV or an HDMI input, it sends a burst of about 6,000 bytes every 15 seconds. Idle, or on free streaming channels, apps or screen casting, it sends a small blip about once a minute.](/images/blog/homelab-security-audit/lg-acr-traffic.webp)

_An LG TV's traffic to its content-recognition servers, ten minutes per panel, in the UK with tracking opted in. Watching broadcast TV or an HDMI input (top), it sends about 6,000 bytes every 15 seconds; idle, on free streaming channels, apps or casting (bottom), a blip about once a minute. Figure 4a from [Anselmi et al., IMC 2024](https://arxiv.org/abs/2409.06203), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)._

So gadgets belong on their own network, where they reach only what they need, and the ones Home Assistant controls locally don't need the internet at all.

## Thousands of CVEs, and the short list

My first Trivy scan of my running images found thousands of fixable high and critical findings. A number like that is useless until you sort it.

![Beeswarm on a log scale of fixable high and critical findings per app, one dot per app, Docker images only. 6 scanned apps that answer the internet held 742 findings (15%); 36 apps reachable only from home held 4,358 (85%). The internet-facing row is the short list to fix first.](/images/blog/homelab-security-audit/findings-by-exposure.svg)

Two sorts did most of the work. What faces the internet, or sits on a path to root, goes to the top. And remove what nothing uses: purging unused packages cleared about two thirds of the critical CVEs inside my containers.

## The agent with the most access

Claude Code helped me run this audit from my infrastructure repo, and it's the reason three weeks was enough. During the audit it had more access than anything else in the house: from that repo it could SSH into my hosts and read the credential files the services use, because reading everything was the job. What keeps it in line is hooks that refuse risky commands, and a rule that every change goes through code and tests.

An attacker's agent that lands in one of your containers does the same thing mine does: reads everything it can reach. Ask what your own agent can reach, and what an attacker's agent could reach from any of your containers.

## Would I notice a break-in?

Before this audit, no. A hacked gadget scanning its neighbors would have gone unnoticed.

The rest of the audit keeps people out; this question assumes they got in. Now a tripwire, a decoy device nothing legitimate touches, pages me the moment anything touches it, and one tap on my phone moves a misbehaving device onto an empty Quarantine network. [How to get started with homelab security in 2027](/blog/how-to-get-started-with-homelab-security/) walks through building that, step by step.

![An iPhone lock-screen notification from Home Assistant: a Telnet connection touched the decoy, and the device that touched it should be treated as compromised. Held down, it offers Details, Silence 1hr, a red Quarantine button and It was me. The decoy's name and the device's address are blacked out.](/images/blog/how-to-get-started-with-homelab-security/quarantine-push.webp)

_The real push, from a test where I touched the tripwire from my own laptop. I blacked out the decoy's name and my laptop's address._

## How I keep the fixes fixed

My containers get rebuilt from code all the time ([why I run them that way](/blog/opentofu-proxmox-immutable-homelab/)). A fix I made by hand would be gone at the next rebuild, and I'd never know. So every fix ships with a check that proves it's still fixed.

![How I keep a fix fixed: fix it in code, not by hand; rebuild from that code; a daily check asks if it's still fixed; if not, warn me and fix it in code again. A fix made by hand vanishes at the rebuild. The checks look for root SSH by password, root keys nobody recognizes, privileged containers, and a Pi taking SSH passwords again, and a test refuses any commit that puts a secret in a URL.](/images/blog/homelab-security-audit/fixes-stay-fixed.svg)

The weekly nuclei scan only reports what's new since last week, so a finding never sits in a pile.

The checks catch plain bugs too. One found a weekly update job that matched no host and reported success while updating nothing.

No lab-as-code? You can still copy the idea: from outside your network, request each public hostname on a schedule and fail if anything answers without asking for a login.

<a class="button" href="/blog/homelab-security-audit/">Read all ten questions and their prompts</a>
