---
title: 'How to get started with homelab security in 2027'
seoTitle: 'Homelab Security for Beginners: 2027 Guide'
date: 2026-12-09T15:01:00Z
updatedDate: 2026-12-16
updateNote: 'My quarantine is automatic now: a device that touches the tripwire gets cut off on its own, and I release it from my phone if it was a false alarm.'
slug: 'how-to-get-started-with-homelab-security'
description: 'Homelab security for beginners, in five steps: phone alerts, VLANs, vulnerability scans, traffic inspection and auto-quarantine. A Claude prompt for each.'
heroVideo: '/images/blog/how-to-get-started-with-homelab-security/archival-6085bfb3.mp4'
mastheadImage: '/images/blog/how-to-get-started-with-homelab-security/archival-6085bfb3.webp'
categories: ['Homelab']
lane: 'story'
tldr: "Start with alerts, not security tools: an uptime checker that reaches your phone. Then put your gadgets on their own VLAN, scan what you expose, turn on your router's IPS, and set one tripwire. My version moves a misbehaving device onto an empty network on its own, and a push lets me release it if it was a false alarm."
faq:
  - question: 'What should I set up first for homelab security?'
    answer: 'Alerts that reach your phone, before any security tool. Every scanner, IDS or tripwire you add later needs somewhere to send what it finds, and a finding nobody sees does nothing.'
  - question: 'Do I need VLANs for homelab security?'
    answer: 'Not on day one, but they are the easiest big win. Putting smart-home gadgets on their own network means a compromised plug cannot reach your NAS. With no VLAN-capable router, a guest Wi-Fi network for the gadgets is a start.'
  - question: 'Do I need a security agent on every device?'
    answer: "No. Most of a smart home can't run one. Watch the network instead (your router's IPS, or Suricata on a mirror port) and put agents only on the servers that can take them."
  - question: 'Is a Cloudflare tunnel enough to secure a homelab?'
    answer: 'No. A tunnel closes inbound ports, which is the right first step. It does nothing about a device that is already inside your network, which is what the rest of this guide is for.'
  - question: 'How much RAM does homelab security monitoring take?'
    answer: 'As of December 2026, my Wazuh, Suricata, OpenCanary and responder containers use about 5.5 GB together, most of it Wazuh. Security Onion asks for 24 GB minimum for a standalone install.'
  - question: 'Should I run a honeypot at home?'
    answer: 'Run one inside your network, not on the internet. An internal decoy that nothing legitimate touches is a high-signal alarm. An internet-facing honeypot invites attackers to your home IP.'
heroImage: '/images/blog/how-to-get-started-with-homelab-security/thumb-8f47e84a.webp'
heroAlt: 'A night watchman in a cap walks under a wall clock and checks his wristwatch'
---

I can't keep everything in my homelab patched. What I can do is find out fast when something goes wrong. When a device on my network pokes at something it shouldn't, it gets quarantined on its own and my phone tells me. If it was a false alarm, one tap lets it back.

This homelab security guide builds that in five steps, starting with alerts. It works on one mini PC as well as a rack ([no homelab yet? start here](/blog/how-to-get-started-building-a-homelab-server/)). Each step has a beginner version, the version I run, and a prompt you can paste into Claude to help you set it up. Stop at any step and you're still better off than before.

## Why I started worrying about my homelab

For years I figured I was too small to be a target. Who would bother with one guy's home server?

But bots don't pick targets. They sweep every address on the internet, looking for admin pages, leaked passwords and old software, and they hit whatever answers. When Unit 42 put weakly protected services on cloud servers, ["80% of the 320 honeypots were compromised within 24 hours"](https://unit42.paloaltonetworks.com/exposed-services-public-clouds/ 'cite: Unit 42, Palo Alto Networks, November 2021 | quote: 80% of the 320 honeypots were compromised within 24 hours').

Then AI made the sweep cheaper. In November 2025, Anthropic reported an attack where ["the threat actor was able to use AI to perform 80-90% of the campaign"](https://www.anthropic.com/news/disrupting-AI-espionage 'cite: Anthropic, November 13, 2025 | quote: the threat actor was able to use AI to perform 80-90% of the campaign'), and warned that ["Less experienced and resourced groups can now potentially perform large-scale attacks of this nature."](https://www.anthropic.com/news/disrupting-AI-espionage 'cite: Anthropic, November 13, 2025')

And I host public websites from my house. Add the headlines about quantum computers someday breaking the encryption we all rely on, and I stopped feeling small and started feeling exposed.

I'm not a security person, and I'm still learning. What scared me most was that I had no idea what was happening inside my own network.

## What I wanted out of it

Three things:

- **See it.** Notice weird activity, and devices I don't expect.
- **Hear about it.** Right away, somewhere I actually look.
- **Cut it off.** Move a device somewhere it can't hurt anything, even while I'm asleep, and undo it from my phone.

Here's how the whole setup fits together. Don't worry about the names yet; each step below adds one piece.

![How my homelab security setup connects, in three columns. What watches: Wazuh agents on the servers, the router logs and IPS, Suricata reading a copy of the traffic, OpenCanary as a fake NAS tripwire, health checks (Prometheus, Loki, Gatus, Healthchecks) and scanners (nuclei, Trivy, testssl). Where it collects: the agents, router and Suricata feed Wazuh; the tripwire and health checks feed Alertmanager; the scanners feed a daily report. What happens: CrowdSec bans scanners it sees in the reverse proxy’s logs, and attackers Wazuh flags; Alertmanager emails me and has Home Assistant push to my phone, and a device that touches the tripwire is moved onto an empty network through UniFi on its own, with a Release button on the push; the daily report lands in email.](/images/blog/how-to-get-started-with-homelab-security/setup-map.svg)

| Tool                                                                                                         | What it does                                          | Step | Free?  |
| ------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------- | ---- | ------ |
| [Uptime Kuma](https://github.com/louislam/uptime-kuma) or [Gatus](https://github.com/TwiN/gatus)             | Checks that each service answers                      | 1    | Yes    |
| [Home Assistant](https://www.home-assistant.io/)                                                             | Sends the push to your phone, runs the Release button | 1, 5 | Yes    |
| Your router ([UniFi](https://ui.com/), [OPNsense](https://opnsense.org/), [OpenWrt](https://openwrt.org/))   | VLANs, firewall rules, intrusion prevention           | 2, 4 | Mostly |
| [AdGuard Home](https://github.com/AdguardTeam/AdGuardHome) or [Pi-hole](https://pi-hole.net/)                | Your own DNS, so you see what every device looks up   | 2    | Yes    |
| [nmap](https://nmap.org/), [nuclei](https://github.com/projectdiscovery/nuclei), [Trivy](https://trivy.dev/) | Scan for open ports and known holes                   | 3    | Yes    |
| [Suricata](https://suricata.io/)                                                                             | Reads network traffic, flags attacks                  | 4    | Yes    |
| [Wazuh](https://wazuh.com/)                                                                                  | Collects the security alerts, decides what's serious  | 4    | Yes    |
| [CrowdSec](https://www.crowdsec.net/)                                                                        | Bans scanners hitting your public sites               | 4    | Yes    |
| [Canarytokens](https://canarytokens.org/) or [OpenCanary](https://github.com/thinkst/opencanary)             | A tripwire nothing legitimate touches                 | 5    | Yes    |

One assumption before step 1: the front door is shut. Nothing port-forwarded that doesn't need to be. Remote access goes over [Tailscale](https://tailscale.com/), [WireGuard](https://www.wireguard.com/) or a [Cloudflare Tunnel](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/). All my public sites go through one tunnel, so my router has zero open ports. If yours has a pile of forwards, close them tonight. Tunnels pile up too: [my audit found two old ones going around my proxy](/blog/homelab-security-audit/#1-what-can-reach-my-homelab-from-the-internet).

![A white fiber internet box with a green cable plugged in and its lights glowing](/images/blog/how-to-get-started-with-homelab-security/fiber-box.webp)

_Where the internet comes into my house._

## Step 1: Set up alerts before any security tool

Every later step finds something and has to tell you about it. A scanner that finds a hole and tells nobody hasn't helped you. So build the pipe the alerts travel through first.

The smallest version takes an afternoon:

1. Install an uptime checker: [Uptime Kuma](https://github.com/louislam/uptime-kuma) if you want a web page, [Gatus](https://github.com/TwiN/gatus) if you like config files.
2. Point it at your services.
3. Send its alerts to [Home Assistant's](/blog/how-to-get-started-with-home-assistant/) [phone notifications](https://companion.home-assistant.io/docs/notifications/notifications-basic/) or to email.

When something goes down, your phone buzzes.

![The smallest alert setup: an uptime checker such as Uptime Kuma or Gatus asks each of your services whether it is up. When one stops answering, it emails you and tells Home Assistant, which sends a notification to your phone.](/images/blog/how-to-get-started-with-homelab-security/alert-pipe.svg)

Mine is bigger, but it's the same shape. [Prometheus](https://prometheus.io/) collects metrics, [Loki](https://grafana.com/oss/loki/) collects logs, Gatus checks every service answers, and [Healthchecks](https://healthchecks.io/) watches the cron jobs. All of them feed [Alertmanager](https://prometheus.io/docs/alerting/latest/alertmanager/), which emails me and pushes to my phone through Home Assistant.

One rule keeps this bearable: **only page for what needs you now.** Ask of every alert, "would I get up at 3 a.m. for this?" If not, it goes in a daily report instead of your pocket.

![A night camera view of a cat walking up a front path](/images/blog/how-to-get-started-with-homelab-security/doorbell-night-cat.webp)

_A visitor on my doorbell camera, March 2026. Not worth a 3 a.m. page._

**Prompt: set up alerts that reach my phone**

```text
I run a homelab and want an alert on my phone when a service goes down.
Here's what I run: [list your services and where they run].
Walk me through setting up Uptime Kuma (or Gatus) in Docker, pointed at each
service, with notifications through Home Assistant's mobile app. Explain each
step, show me the config before I apply it, and ask before running anything.
```

## Step 2: Split your network into VLANs

A VLAN is a separate network on the same hardware, with firewall rules between them. Put the gadgets on their own, and a hacked smart plug can't reach your NAS.

[OPNsense](https://opnsense.org/), [pfSense](https://www.pfsense.org/) and [OpenWrt](https://openwrt.org/) all do VLANs for free on hardware you might already own. No VLANs on your router? Put the gadgets on a guest Wi-Fi network. It's cruder, but they still can't reach your other devices. If you need the gear first, my [homelab network setup guide](/blog/homelab-network-setup/) covers the router and managed switch that VLANs need.

![My home networks and what each one can reach. The main network holds the servers, computers, Home Assistant and the DNS server, and it can reach every network below it. Gadgets such as the TV, speakers and plugs can reach Home Assistant, DNS, a few media apps and the internet. Cameras can reach the video recorder, Home Assistant and DNS. Visitors can reach the internet, DNS, the speakers and the printer. The server management cards let in only my admin machines. The quarantine network holds nothing until a device trips the alarm, and anything on it can reach DNS only.](/images/blog/how-to-get-started-with-homelab-security/vlan-map.svg)

I use UniFi. I put the gadgets on an IoT network, wrote the firewall rules, then tested them from a device on the IoT network: can I reach the servers? You shouldn't be able to.

![The front of a network switch with 18 ethernet ports and a small VLAN light](/images/blog/how-to-get-started-with-homelab-security/switch-ports.webp)

_A network switch. The VLAN light is on the far left._

Then cut the internet off anything that doesn't need it. My rule: **if Home Assistant can control it on the LAN, it doesn't need the internet.**

Running your own DNS with [AdGuard Home](https://github.com/AdguardTeam/AdGuardHome) or [Pi-hole](https://pi-hole.net/) shows you how much the gadgets talk. Mine look things up all day, and a cheap IR remote out-talks my phone in my DNS log. That's the case for walling them off first: they talk constantly, and you can't see inside any of them.

![Dot chart of DNS lookups in 24 hours, one dot per device, for the 11 gadgets I could identify among my 40 busiest DNS clients, with my phone as a dashed reference line at 10,886. A cheap IR remote: 26,634. A streaming projector: 5,643. A soundbar: 3,834. Five music streamers: 3,588, 3,512, 2,501, 2,236, 2,164. A smart-light hub: 1,913. Two cameras: 1,563, 1,108. Only the IR remote passes the phone, but even the quietest gadget shown looks something up every 78 seconds.](/images/blog/how-to-get-started-with-homelab-security/gadget-lookups.svg)

Two more things while you're in the router:

- **Make an empty Quarantine network.** It reaches DNS and nothing else. You'll use it in step 5.
- **Ask for a daily list of new devices.** It's the cheapest "see it" there is. On its first day, mine listed a container my coding agent had made an hour before.

**Prompt: plan my VLANs**

```text
Here's every device on my home network: [paste your router's client list].
Group them into VLANs (trusted, IoT, cameras, guest, quarantine), and write the
firewall rules between them as a table: what each network can reach. Mark which
devices look like they don't need the internet at all. My router is [model].
Don't change anything; give me the plan to apply myself.
```

## Step 3: Scan for known vulnerabilities

From outside your network (your phone's hotspot works), run [nmap](https://nmap.org/) against your public IP once. Anything that answers and surprises you is your first fix.

Then scan on a schedule:

- [nuclei](https://github.com/projectdiscovery/nuclei), weekly, against every public hostname. It checks for thousands of known holes.
- [Trivy](https://trivy.dev/), monthly, on your container images. It lists outdated packages with known holes.
- [testssl.sh](https://testssl.sh/) on your certificates.

<figure>
<video controls playsinline muted loop data-autoplay-in-view data-phone-still preload="none" data-poster="/images/blog/how-to-get-started-with-homelab-security/trivy-old-vs-current-nginx-poster.webp" width="1280" height="720" src="/images/blog/how-to-get-started-with-homelab-security/trivy-old-vs-current-nginx.mp4" aria-label="A terminal runs Trivy on two public nginx images. The old one, 1.14, has 31 critical vulnerabilities and the current one, 1.31, has 1"></video>
<figcaption>Trivy on two public nginx images, one from 2019 and a current one: 31 critical holes against 1.</figcaption>
</figure>

The findings go in the daily report from step 1, never to your phone. An old version string at 3 a.m. can wait for coffee. What a scan turns up in a real lab, and which of it matters, is in [my audit post](/blog/homelab-security-audit/#8-which-of-my-outdated-software-actually-matters).

**Prompt: scan what I expose**

```text
I want to scan my homelab for known vulnerabilities. Here are my public
hostnames: [list] and my Docker images: [list]. Give me the exact commands to
run nmap from outside my network, nuclei against each hostname, and Trivy
against each image, plus a weekly cron job that saves the results to a file.
Explain each flag. Don't run anything yourself.
```

## Step 4: Watch your network traffic

This is phase two. Skip it for a while if you like.

Most of a house is gadgets that can't run security software: the TV, the speakers, the plugs. So you watch them from the network. A network intrusion detection system reads a copy of the traffic and matches it against public rules for malware check-ins and attacks.

![A robot vacuum on the wood floor of a small room, its green light on](/images/blog/how-to-get-started-with-homelab-security/roomba-in-office.webp)

_I can’t install a security agent on this._

**The beginner version:** turn on your router's IPS. UniFi has one, [OPNsense's is built on Suricata](https://docs.opnsense.org/manual/ips.html 'cite: OPNsense documentation, Intrusion Prevention System'), and pfSense has Suricata and [Snort](https://www.snort.org/) packages.

**Mine:** my switch copies its traffic onto a spare port, a cable carries that copy to a server, and [Suricata](https://suricata.io/) reads it. Suricata sends its alerts to [Wazuh](https://wazuh.com/), which also watches my servers, my router's logs and CrowdSec's bans. Wazuh is the one place security alerts collect, and it decides what's serious. Attackers from outside get banned on their own. Of the security tools, only the tripwire in step 5 pages me.

So you don't need an agent on every machine. The gadgets never get one; the network watches them instead.

Steps 4 and 5 together use about 5.5 GB of RAM, most of it Wazuh. The all-in-one alternative, [Security Onion](https://securityonionsolutions.com/), [asks for 24 GB minimum](https://docs.securityonion.net/en/2.4/hardware.html 'cite: Security Onion 2.4 documentation, Hardware Requirements').

Give any new tool a quiet week or two before it's allowed to wake you. Most of the early noise is you: your logins, your updates, your backups.

**Prompt: turn on network intrusion detection**

```text
I want to watch my home network's traffic for attacks. My router is [model]
and my switch is [model]. Tell me whether to use my router's built-in IPS or
Suricata on a mirror port, and walk me through the one you pick: settings,
which rule sets to enable, and how to send its alerts to [Wazuh / email /
Home Assistant]. Ask before running or changing anything.
```

## Step 5: Add a tripwire and an automatic quarantine

![A mining foreman in a helmet lamp and breathing gear holds up a small cage with a canary in it.](/images/blog/how-to-get-started-with-homelab-security/miners-canary.webp 'margin: A canary for detecting carbon monoxide, 1928. George McCaa, US Bureau of Mines; Wikimedia Commons, public domain.')

A tripwire is something nothing legitimate ever touches. If anything touches it, something on your network is looking around. It's the alert I trust most: no tuning, and so far no false alarms from my own backups.

**The beginner version** is [Canarytokens](https://canarytokens.org/), free from Thinkst: a fake file, URL or API key that emails you when someone opens it. Drop one named `passwords.xlsx` on your NAS and you have a tripwire in five minutes. For the button, block the device in your router, Pi-hole or AdGuard by hand.

![The Canarytokens form for a Microsoft Excel token, asking for an email address and a reminder note](/images/blog/how-to-get-started-with-homelab-security/canarytokens-excel-form.webp)

_The form for a fake Excel file. An email address and a note to yourself, and that’s it._

**Mine** is [OpenCanary](https://github.com/thinkst/opencanary) posing as a backup NAS, with tempting file names, a login page, and SSH that never lets anyone in. It sits on the main network and the IoT network, since the gadgets are the likeliest thing to get hacked.

![A dark login page titled DiskStation with username and password boxes and a clock](/images/blog/how-to-get-started-with-homelab-security/opencanary-fake-nas-login.webp)

_Not a NAS. This is OpenCanary’s stock fake login page on a test copy, and it logs every login attempt._

![The quarantine loop. A device touches the OpenCanary tripwire, a fake backup NAS. Wazuh flags the touch and hands it to a short responder script, which asks UniFi to move that device onto the Quarantine network, where it can reach DNS and nothing else. No one has to be awake for that part. Then Home Assistant pushes it to my phone, and a Release button puts the device back if it was a false alarm.](/images/blog/how-to-get-started-with-homelab-security/quarantine-loop.svg)

Here's how mine ends an alert:

- **From the internet:** Wazuh flags the attacker, and [CrowdSec](https://www.crowdsec.net/) bans the address for four hours. No button; it happens on its own.
- **From inside the house:** the device moves onto the empty Quarantine network from step 2 on its own, and then my phone gets a push. It can still look things up, so I see what it tries to reach, and it can reach nothing else. If it was a false alarm, a Release button on the push puts it back.

![Paper collage on pink: an old TV rocks as if acting up, a candlestick telephone rises beside it, a finger taps the phone, and a glass cloche drops over the TV, which keeps rocking inside. YOUR CALL.](/images/blog/how-to-get-started-with-homelab-security/your-call.svg)

![An iPhone lock-screen notification from Home Assistant: a Telnet connection touched the decoy, and the device that touched it should be treated as compromised. Held down, it offers Details, Silence 1hr, a red Quarantine button and It was me. The decoy's name and the device's address are blacked out.](/images/blog/how-to-get-started-with-homelab-security/quarantine-push.webp)

_My own laptops and phone still get this push and wait for my tap, since quarantining my phone would cut off the Wi-Fi I'd release it over. This one is from a test where I touched the tripwire from my laptop. I blacked out the decoy's name and my laptop's address._

I started with a button I had to tap before anything moved, because I was still tuning it and an automatic quarantine that guesses wrong turns off your cameras or your lights. But I'm not always awake, home or on the VPN when an alert comes in. After a week with no false alarms, I switched it to quarantine first and let me undo it from my phone.

I tested the move and the release on my own laptop: it drops off Wi-Fi, comes back on the Quarantine network and can't load a website. Tap Release and it's back within a minute.

You don't need an automation platform for this. The open-source ones I looked at, Shuffle and Tracecat, wanted 8 to 16 GB of RAM to do two jobs, so mine is a short Python script that calls tools I already run.

**Prompt: build a tripwire and a quarantine button**

```text
I want a tripwire on my home network that quarantines whatever touches it.
I run [Home Assistant / router model / Wazuh or not]. Help me: (1) set up
OpenCanary in Docker posing as a NAS, alerting me when anything touches it;
(2) a script that moves any device that touches it onto my empty quarantine
VLAN through my router's API, then a Home Assistant notification with a
Release button that undoes it. Show every config before I apply it, and ask before
running anything.
```

## Where to start this weekend

1. **Alerts (hear about it).** One uptime check that reaches your phone.
2. **A wall for the gadgets.** Their own VLAN, or a guest Wi-Fi network, plus the daily new-device list (see it).
3. **One tripwire (cut it off).** A Canarytoken on your NAS, and know which button you'd press to cut a device off.

No Wazuh, no Suricata yet. Those come later, if you'll read what they send you.

I went in that order too, years apart. One of the first things I set up in my homelab was Uptime Kuma (I've since moved off it), watching the services I depend on. Prometheus and Loki came next, and when I started on security, I built it into the alert pipeline I already had.

What I found when I pointed all this at my own lab, and the questions to ask of yours, is in [my homelab security audit](/blog/homelab-security-audit/).

## Resources

- [Wazuh documentation](https://documentation.wazuh.com/)
- [Suricata documentation](https://docs.suricata.io/)
- [CrowdSec](https://www.crowdsec.net/): bans scanners from your reverse proxy's logs
- [Canarytokens](https://canarytokens.org/) and [OpenCanary](https://github.com/thinkst/opencanary)
- [nuclei](https://github.com/projectdiscovery/nuclei) and [Trivy](https://trivy.dev/)
- [Unit 42 on exposed services in public clouds](https://unit42.paloaltonetworks.com/exposed-services-public-clouds/)
- [Anthropic on an AI-run attack campaign](https://www.anthropic.com/news/disrupting-AI-espionage)
- [My homelab security audit, and the questions to ask of yours](/blog/homelab-security-audit/)
