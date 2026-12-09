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

## Break one hop and the whole path breaks

None of my SSH was open to the internet. The risk was the first hop of my first path: anything already on the network, like a hacked plug, can guess passwords as fast as it likes.

Asking what a hacked container could reach is what turned my list of separate problems into paths. Breaking one hop breaks the whole path, so the gadgets have their own network now, SSH takes keys only, and the media server's container runs unprivileged.

## The old tunnels around my proxy

All my public sites go through one Cloudflare tunnel into one reverse proxy. CrowdSec reads that proxy's logs and bans scanners. That's the design.

![How my public traffic is meant to flow: from the internet through one Cloudflare tunnel into one reverse proxy, then to the apps, with CrowdSec reading the proxy's logs and banning scanners. Two old tunnels, now deleted, went from the internet straight to the apps, around the proxy, where nothing watched or banned anyone.](/images/blog/homelab-security-audit/exposure-map.svg)

The first time I asked what could reach my lab from the internet, I found two standby tunnels left from old experiments. They went straight to their apps, around the proxy, so nothing banned anyone who came in that way. My monitoring watched the proxy, so that traffic never showed up anywhere I looked. I deleted both.

Ask that again after every experiment.

## How I keep the fixes fixed

My containers get rebuilt from code all the time ([why I run them that way](/blog/opentofu-proxmox-immutable-homelab/)). A fix I made by hand would be gone at the next rebuild, and I'd never know. So every fix ships with a check that proves it's still fixed.

![How I keep a fix fixed: fix it in code, not by hand; rebuild from that code; a daily check asks if it's still fixed; if not, warn me and fix it in code again. A fix made by hand vanishes at the rebuild. The checks look for root SSH by password, root keys nobody recognizes, privileged containers, and a Pi taking SSH passwords again, and a test refuses any commit that puts a secret in a URL.](/images/blog/homelab-security-audit/fixes-stay-fixed.svg)

The weekly nuclei scan only reports what's new since last week, so a finding never sits in a pile.

The checks catch plain bugs too. One found a weekly update job that matched no host and reported success while updating nothing.

No lab-as-code? You can still copy the idea: from outside your network, request each public hostname on a schedule and fail if anything answers without asking for a login.

## What's in the full post

[The full post](/blog/homelab-security-audit/) has all ten questions, each with what it turned up in my lab and a prompt to paste into Claude Code (or any coding agent) and ask about your own. It also has what I cut from this email: a media app with no login whose settings page handed out its API key to anyone who asked, the cheap remote still calling servers that no longer exist, the research showing LG and Samsung TVs send fingerprints of what's on screen, and how I sorted thousands of CVEs down to a short list. The prompts only read and report. The agent will also be confidently wrong sometimes, so treat what it tells you as a lead to check.

<a class="button" href="/blog/homelab-security-audit/">Read all ten questions and their prompts</a>
