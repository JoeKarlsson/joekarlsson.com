---
title: 'How to get started with homelab security in 2027'
seoTitle: 'Homelab Security for Beginners: 2027 Guide'
date: 2026-12-22T09:00:00Z # set at publish, a week after the audit post
slug: 'how-to-get-started-with-homelab-security'
description: 'How to get started with homelab security, in order: alerts you will see, VLANs, scans, traffic inspection, and a one-tap quarantine on your phone.'
categories: ['Homelab']
lane: 'story'
tldr: "Start with alerts, not security tools: an uptime checker that reaches your phone. Then put your gadgets on their own VLAN, scan what you expose, turn on your router's IPS, and set one tripwire. My version ends in a push with a Face ID Quarantine button that moves a misbehaving device onto an empty network."
faq:
  - question: 'What should I set up first for homelab security?'
    answer: 'Alerts that reach your phone, before any security tool. Every scanner, IDS or tripwire you add later needs somewhere to send what it finds, and a finding nobody sees does nothing.'
  - question: 'Do I need VLANs for homelab security?'
    answer: 'Not on day one, but they are the easiest big win. Putting smart-home gadgets on their own network means a compromised plug cannot reach your NAS. With no VLAN-capable router, a guest Wi-Fi network for the gadgets is a start.'
  - question: 'Do I need a security agent on every device?'
    answer: "No. Most of a smart home can not run one. Watch the network instead (your router's IPS, or Suricata on a mirror port) and put agents only on the servers that can take them."
  - question: 'Is a Cloudflare tunnel enough to secure a homelab?'
    answer: 'A tunnel closes inbound ports, which is the right first step. It does nothing about a device that is already inside your network, which is what the rest of this guide is for.'
  - question: 'How much RAM does homelab security monitoring take?'
    answer: 'My Wazuh, Suricata, OpenCanary and responder containers use about 5.5 GB together, most of it Wazuh. Security Onion asks for 24 GB minimum for a standalone install.'
  - question: 'Should I run a honeypot at home?'
    answer: 'Run one inside your network, not on the internet. An internal decoy that nothing legitimate touches is a high-signal alarm. An internet-facing honeypot invites attackers to your home IP.'
---

I can't keep everything in my homelab patched, and bots probe anything public. What I can do is find out fast. When a device on my network acts strange, or one I don't recognize shows up, my phone tells me, and one tap quarantines it. This is the order I'd build that in, starting with alerts.

It works on one mini PC as well as a rack. Each step has a beginner version and the version I run, and you can stop at any step and still be better off than before.

## Why I started worrying about my homelab

I host public websites from my house, and bots sweep every public address looking for admin pages, leaked `.env` files and default passwords. AI is making that sweep cheaper. CrowdSec bans about 30 addresses a day for poking at my sites. <!-- data: cscli alerts Dec 2-8, 16-39/day Dec 2-7 = 33,40,25,26,25,29 (25-40/day) after removing the Dec 5 18:00 UTC log replay -->

[CrowdSec](https://www.crowdsec.net/) handles that outside traffic on its own (it's free and reads your reverse proxy's logs). This post is about what gets past it, and about the things already inside: the cheap smart-home gadgets, the forgotten containers, the stuff you set up once and never looked at again. If you want the story of what I found when I looked, that's in [my homelab security audit](/blog/homelab-security-audit/).

## What I wanted out of it

I wanted three things:

- **See it.** Eyes on weird activity on my network, and on devices I don't expect.
- **Hear about it.** Right away, somewhere I look.
- **Cut it off.** Move the device somewhere it can't hurt anything, with me making the call.

Every step below serves one of those. They also assume the front door is already shut: nothing port-forwarded that doesn't need to be, and remote access over [Tailscale](https://tailscale.com/), WireGuard or a tunnel. All my public sites go through one Cloudflare tunnel, so my router has zero open ports. If yours has a pile of forwards, close them tonight, and turn on automatic updates wherever you can. The rest of this post is for what gets through anyway.

## Step 1: Set up alerts before any security tool

Start with a dumber question: **is this thing on?** Every later step finds something and has to tell you about it. A scanner that finds a hole and tells nobody hasn't helped you. So before installing a single security tool, build the pipe the alerts travel through. This is the hear-about-it part.

The rule I'd give anyone: **pick tools that plug into the alert chain you already read.** Most open-source monitoring tools talk to each other fine. What matters is that the alert lands where you look. For me that's email and my phone.

The smallest version is an afternoon. Install an uptime checker ([Uptime Kuma](https://github.com/louislam/uptime-kuma) is the easy one, Gatus if you like config files), point it at your services, and connect it to Home Assistant's phone notifications or to email. When something goes down, your phone buzzes. That's step 1 done.

Mine, for scale: Prometheus collects metrics, Loki collects logs, Gatus checks that every service answers, and Healthchecks watches the cron jobs. They all go through Alertmanager, which emails me and pushes to my phone through Home Assistant.

The other half of the rule is just as important: **only page for what needs you now.** I ask of every alert, "do I need to be woken up at 3 a.m. for this?" If not, it goes into a daily report instead of my pocket. Everything later in this post follows that. Scan findings go in the report. The tripwire pages.

## Step 2: Split your network into VLANs

VLANs are the easiest real step, and the one that makes you notice what's on your network. A VLAN is a separate network on the same hardware, with firewall rules between them. Put the gadgets on their own, and a compromised smart plug can't reach your NAS.

[OPNsense](https://opnsense.org/), pfSense and [OpenWrt](https://openwrt.org/) all do VLANs and firewall rules for free on hardware you might already own. If your router can't do VLANs at all, put the gadgets on a guest Wi-Fi network. It's cruder, but the gadgets still can't reach your other devices.

I use UniFi. I put the gadgets on an IoT network, wrote the firewall rules, and then tested that the rules held: from a device on the IoT network, can I reach the servers? (You shouldn't be able to.) I covered the basic layout in [my homelab two years later](/blog/homelab-two-years-later/), so I won't repeat it here.

Then I took devices offline that didn't need the internet. My rule: **if Home Assistant can control it on the LAN, it doesn't need the internet.** My projector's DNS lookups are refused for everything except the one media service it needs, so it's offline in every way that matters. My streaming box can reach the handful of home services it plays from, and nothing else on my network.

Splitting them out is also when you see how much the gadgets talk. Mine make DNS lookups all day, and in my DNS log a cheap IR remote out-talks my phone. That's the case for walling them off first: they talk constantly, and you can't see inside any of them.

![Dot chart of DNS lookups in 24 hours, one dot per device, for the 11 gadgets I could identify among my 40 busiest DNS clients, with my phone as a dashed reference line at 10,886. A cheap IR remote: 26,634. A streaming projector: 5,643. A soundbar: 3,834. Five music streamers: 3,588, 3,512, 2,501, 2,236, 2,164. A smart-light hub: 1,913. Two cameras: 1,563, 1,108. Only the IR remote passes the phone, but even the quietest gadget shown looks something up every 78 seconds.](/images/blog/how-to-get-started-with-homelab-security/gadget-lookups.svg)

Some gadgets fight you. My music streamers ask my DNS server and also Google's directly, so a redirect rule on the IoT network catches those lookups and hands them to mine. The speaker thinks it's talking to Google.

While you're in there, make one more network and leave it empty: Quarantine. It can reach DNS and nothing else, not even the router's admin page. You won't need it until step 5, when the quarantine button moves a device onto it.

Once the networks are split, ask your router for one more thing: a daily list of devices it has never seen before. That's the cheapest "see it" there is. On its first day mine listed a container my coding agent had created an hour before.

## Step 3: Scan for known vulnerabilities

The beginner move: from outside your network (your phone's hotspot works), run `nmap` against your public IP once and see what answers. Anything that answers and surprises you is your first fix.

After that, scan on a schedule. I run [nuclei](https://github.com/projectdiscovery/nuclei) weekly against every public hostname, Trivy monthly on my container images, and testssl on my certificates. If you'd rather have one tool that does it all, [OpenVAS/Greenbone](https://greenbone.github.io/docs/latest/) is the classic, though it's heavy and mostly re-finds the outdated packages other tools already report.

The findings go to the daily report from step 1. A finding never pages me. An exposed version string at 3 a.m. can wait for coffee.

What a scan actually turns up in a real lab, and which of it matters, is the second half of [my audit post](/blog/homelab-security-audit/).

## Step 4: Watch your network traffic

This is phase two. You can skip it for a while and come back.

Most of a house is gadgets that can't run security software: the TV, the speakers, the plugs. So you watch them from the network. A network intrusion detection system reads a copy of the traffic and matches it against tens of thousands of public rules for malware check-ins, exploit attempts and odd protocols.

The default path: turn on your router's IPS. UniFi has one, [OPNsense's is built on Suricata](https://docs.opnsense.org/manual/ips.html 'cite: OPNsense documentation, Intrusion Prevention System'), and pfSense has Suricata and Snort packages. If you don't have a switch with a mirror port (a port that gets a copy of the traffic), this is plenty.

For scale, mine: my switch copies the traffic between the access switch and the backbone onto a spare port, a cable carries that copy to a spare network card on a server, and [Suricata](https://suricata.io/) reads it. Suricata sends its alerts (alerts only, not every flow, which would bury everything) into [Wazuh](https://wazuh.com/). Wazuh also watches the servers that can run its agent, plus the router's logs and CrowdSec's bans, so it's the one place the security alerts collect. Wazuh decides what's serious: attackers from outside get banned on their own, and only the tripwire in step 5 pages me.

So you don't need an agent on every machine. The gadgets never get one, and the network watches them instead.

Everything in steps 4 and 5 uses about 5.5 GB of RAM, most of it Wazuh. The all-in-one alternative, Security Onion, [asks for 24 GB minimum](https://docs.securityonion.net/en/2.4/hardware.html 'cite: Security Onion 2.4 documentation, Hardware Requirements') and installs as its own operating system.

Give whatever you set up a quiet week or two before it's allowed to wake you. The first day is loud, mostly a one-time hardening checklist Wazuh runs on every new machine. After that, most of the noise is you: your own logins, your updates, your backups. Filter those out first, then decide what pages you.

## Step 5: Add a tripwire and a quarantine button

<!-- A9: a miner's canary (margin picture, to find) -->

This is the cut-it-off part. A tripwire is something nothing legitimate ever touches. If anything touches it, something on your network is looking around. That makes it the alert I trust most: no tuning, no false positives from my own backups.

The beginner version is [Canarytokens](https://canarytokens.org/), free from Thinkst: a fake file, URL or API key that emails you when someone opens it. Drop one named `passwords.xlsx` on your NAS and you have a tripwire in five minutes.

Mine is [OpenCanary](https://github.com/thinkst/opencanary) posing as a backup NAS, with a share full of tempting file names, a login page, and SSH that accepts connections and never lets anyone in. It sits on both the main network and the IoT network, because the cheap gadgets are the likeliest thing to get compromised.

The beginner version of the button: block the device in your router, Pi-hole or AdGuard. It's the same move, pressed by hand. Here's how mine ends an alert:

- **From the internet:** Wazuh flags the attacker, and CrowdSec bans the address at the edge for four hours. There's no button for this; it happens on its own.
- **From inside the house:** my phone gets a push with a Quarantine button that needs Face ID. One tap moves the device onto the empty Quarantine network from step 2. It can still look things up, so I can see what it tries to reach, and it can reach nothing else. A Release button puts it back.

![Paper collage on pink: an old TV rocks as if acting up, a candlestick telephone rises beside it, a finger taps the phone, and a glass cloche drops over the TV, which keeps rocking inside. YOUR CALL.](/images/blog/how-to-get-started-with-homelab-security/your-call.svg)

<!-- A8: the real push screenshot -->

I stay in the loop for anything inside the house on purpose. An automatic quarantine that guesses wrong turns off your cameras or your lights. I tested the whole thing on my own laptop: tap Quarantine, the laptop drops off Wi-Fi, comes back on the Quarantine network and can't load a website. Tap Release and it's back on its usual address within a minute.

You don't need an automation platform for this. I looked at the open-source ones and they wanted 8 to 16 GB of RAM to do two jobs, so mine is a short Python script that calls tools I already run.

## The order I went in

I started with VLANs and firewall rules, then cut the internet off gadgets that didn't need it, then added Wazuh, then the tripwire, then Suricata. The alerting came together along the way, and every new tool meant going back to decide where its alerts should go. Next time I'd put alerts first.

What's still open is in [my audit post](/blog/homelab-security-audit/#what-i-havent-fixed-yet).

## Where to start this weekend

1. **Alerts first (hear about it).** One uptime check that reaches your phone.
2. **A wall for the gadgets (see it).** Their own VLAN, or a guest Wi-Fi network.
3. **One tripwire (cut it off).** A Canarytoken on your NAS, and know which button you'd press to cut a device off.

No Wazuh, no Suricata. Those come later, if you'll read what they send you.

## Resources

- [CrowdSec](https://www.crowdsec.net/): bans scanners from your reverse proxy's logs
- [Wazuh documentation](https://documentation.wazuh.com/)
- [Suricata documentation](https://docs.suricata.io/)
- [Canarytokens](https://canarytokens.org/) and [OpenCanary](https://github.com/thinkst/opencanary)
- [nuclei](https://github.com/projectdiscovery/nuclei)
- [Unit 42 on exposed services in public clouds](https://unit42.paloaltonetworks.com/exposed-services-public-clouds/)
- [My homelab security audit, and the questions to ask of yours](/blog/homelab-security-audit/)
