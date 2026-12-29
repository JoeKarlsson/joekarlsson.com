---
title: "Homelab network setup: how I started, every upgrade, and what's next"
seoTitle: 'Homelab Network Setup: My Upgrade Path'
date: 2026-12-17T05:00:00Z
slug: 'homelab-network-setup'
heroVideo: '/images/blog/homelab-network-setup/archival-7a4574cb.mp4'
mastheadImage: '/images/blog/homelab-network-setup/archival-7a4574cb.webp'
description: 'My homelab network setup, from a rented Comcast router to six VLANs and 10G: the questions that drove each upgrade, where I would start today, and what is next.'
categories: ['Homelab']
lane: 'story'
tldr: 'Start small, on the router you already have: DHCP reservations and a Pi-hole or AdGuard DNS server work on most ISP routers. When you have enough devices to want them split up, get a router that does VLANs and a managed switch, and put the gadgets on their own VLAN. After that, let a real question pick each upgrade: more access points, a PoE switch, a faster port for the NAS, a faster gateway, and 10G last. Prices as of December 2026: a UniFi Cloud Gateway Ultra is about $129 and a Flex Mini switch about $29.'
faq:
  - question: 'Do I need a managed switch for a homelab?'
    answer: 'Yes, once you want more than one network. A managed switch understands VLAN tags, so one cable can carry your trusted, gadget and guest networks. Small ones start around $29.'
  - question: 'Is 10G worth it in a homelab?'
    answer: 'Only between the machines that move a lot of data, like a NAS and the servers that back up to it. For streaming, browsing and most self-hosted apps, 1G or 2.5G is plenty. Buy 10G when a transfer you care about is visibly limited by a 1G port.'
  - question: 'Should I use UniFi, OPNsense or MikroTik for a homelab network?'
    answer: 'UniFi if you want one app for the router, switches and Wi-Fi. OPNsense if you want a free, deeply configurable firewall on hardware you already own. MikroTik if you want the most 10G ports for the money, but RouterOS is a second app to run next to everything else.'
  - question: 'How many VLANs should a homelab have?'
    answer: 'Start with three: trusted devices, smart-home gadgets and guests. Add cameras and a management network for server remote-control cards when you have them. More networks than that mostly adds firewall rules to maintain.'
  - question: 'What is a good homelab network setup for beginners?'
    answer: 'Start on the router you have, with DHCP reservations for your servers and a Pi-hole or AdGuard DNS server. When you want devices split up, add a router you control, one managed switch and three VLANs: trusted, IoT and guest, with one Wi-Fi network per VLAN.'
  - question: 'What does a homelab network diagram look like?'
    answer: 'The ISP box in bridge mode, then your own gateway, then a managed switch that carries separate VLANs for trusted devices, gadgets, guests, cameras and management. The servers and NAS hang off the switch.'
heroImage: '/images/blog/homelab-network-setup/thumb-b2f83042.webp'
heroAlt: 'A telephone operator in a headset working a switchboard through a tangle of crossed patch cords'
marginNotes:
  - type: 'aside'
    at: 'instead of remembering an address'
    text: "Why home.arpa? It's the one name set aside for home networks, so it can't clash with a real site."
    url: 'https://www.rfc-editor.org/rfc/rfc8375'
  - type: 'see'
    at: 'an empty quarantine network'
    text: 'A device that touches my decoy lands there on its own, and my phone tells me.'
    post: 'how-to-get-started-with-homelab-security'
  - type: 'see'
    at: 'My pixel-art frame is one of them'
    text: 'A 32x32 LED panel by my desk that turns into an ON AIR sign and a doorbell alert.'
    post: 'pixelpane-pixel-art-home-assistant'
  - type: 'aside'
    at: 'before anything needed it'
    text: 'The busiest minute either server has had was about 1.2Gbps, around 12% of one 10G link.'
---

My homelab network started the way most people's do: a modem and a router rented from Comcast. Today it's six separate networks, Wi-Fi in every room and 10G between two servers, and it keeps growing.

None of that was a plan. Every upgrade started with a question I couldn't answer with the gear I had, and almost all of them came down to two things: wanting more control over the network, and wanting to understand what it was doing. So my advice is to start small and buy things when a question you actually have points at them.

Here are the questions I asked, in the order I asked them, what each piece of gear or software does, and what I'd buy today (prices as of December 2026). Here's the short version:

![How my homelab network grew, in four stages. First, a modem and router rented from Comcast ran one network for every device. Second, a Pi-hole, a Plex server, my first server and then a rack joined, and a basic router of my own replaced the rented one, all still on one network. Third, the ISP box went into bridge mode behind a router that can do VLANs, a UniFi Cloud Gateway Ultra, and a managed switch split the house into trusted, IoT, guest and camera networks. Today there are six networks, three Wi-Fi access points and 10G between the two servers.](/images/blog/homelab-network-setup/journey.svg)

## Start with the router you already have

The box your ISP gives you is usually three things in one: a **modem** (it talks to your ISP's line), a **router** (it hands out addresses and moves traffic between your devices and the internet) and a **Wi-Fi access point**. At first, that one rented box was my whole network, and it's a fine place to start. The first two things I learned work on almost any router.

### "How do I keep this device at the same address?"

Every device on your network gets an **IP address**, a number other devices use to find it. Your router hands these out automatically through something called **DHCP**, and by default a device can get a different address the next time it reconnects.

That's fine for a phone. It's a problem for a server or a smart-home device, because everything pointing at it (an app, a bookmark, a Home Assistant integration) breaks when its address changes. I hit this as soon as I started setting up servers and smart-home gear.

![Why a server needs a DHCP reservation. Without one, the router can give the Plex server a new address when it reconnects, and Home Assistant, still pointing at the old address, can no longer find it. With a reservation, the router gives Plex the same address every time, so Home Assistant always finds it.](/images/blog/homelab-network-setup/dhcp.svg)

The fix is a **DHCP reservation**: you tell the router "always give this device this address". It lives in your router's settings, usually next to the list of connected devices. Every ISP router I've had supported it, so this is something you can do today, before you buy anything.

![The list of reserved addresses on an OpenWrt router: plex-server and printer each have a MAC address, a fixed IPv4 address and a lease time of infinite.](/images/blog/homelab-network-setup/dhcp-reservation-openwrt.webp)

_Two reservations on a test router running OpenWrt. Yours will look different, but it asks for the same two things: which device, and which address._

### "How can I block ads on the whole network?"

I'd heard about [Pi-hole](https://pi-hole.net/) and wanted to see if I could block ads for every device in the house at once, including the TV and phones where you can't install an ad blocker.

Pi-hole works through **DNS**, the system that turns names like `google.com` into IP addresses. Every time a device loads anything, it asks a DNS server where that name lives. Pi-hole is a DNS server you run yourself, usually on a Raspberry Pi. When a device asks for an ad server's name, Pi-hole answers with an address that leads nowhere (0.0.0.0), so the ad never loads. You point your router's DHCP settings at the Pi-hole, and every device in the house starts using it.

![How a Pi-hole blocks ads for the whole house. Every device asks the Pi-hole where a name lives. For a normal name like google.com, the Pi-hole asks an internet DNS server and passes the answer back. For an ad server's name, it answers with an address that leads nowhere, so the ad never loads.](/images/blog/homelab-network-setup/dns.svg)

That Pi-hole turned out to be my way into building a smart home. Running my own DNS also means I can give my own services names, so I type `plex.home.arpa` instead of remembering an address ([here's how to set that up](/blog/adding-custom-domain-names-on-your-internal-network-using-nginx-proxy-manager-and-pi-hole/)). I run [AdGuard Home](https://github.com/AdguardTeam/AdGuardHome) now, which does the same job.

![AdGuard Home's query log. Requests from a living room TV and a phone for ad domains like ads.roku.com are marked Blocked, while github.com, wikipedia.org and netflix.com go through.](/images/blog/homelab-network-setup/adguard-home-query-log.webp)

_AdGuard Home on a test copy with made-up devices. The ad servers get blocked and everything else goes through, even on the TV._

Then came a Plex server, then my [first real server](/blog/how-to-get-started-building-a-homelab-server/), then a whole rack of them. Along the way I swapped the rented router for a basic one of my own. Even then, networking wasn't a big deal. Everything still sat on one network, and it worked. If you don't have a server yet, [start there first](/blog/how-to-get-started-building-a-homelab-server/).

![A wooden shelf under a row of records holding a NAS, a Raspberry Pi, a small switch, a router and a modem](/images/blog/homelab-network-setup/network-shelf-2021.webp)

_My whole network in May 2021, under the records._

## "How do I keep devices I don't trust away from the things that need to stay secure?"

This is the question that made networking click for me. Once the house filled up with devices, I started thinking about what could reach what. My NAS holds my photos, documents and backups. On the same network sat smart plugs, speakers, a TV and cameras, all cheap gadgets running software I can't see or update, talking to servers I don't control. On one flat network, any of them can reach the NAS. Gadgets sitting next to your servers are exactly where my [security audit](/blog/homelab-security-audit/) found its first path in.

![Archer meme. Top: Smart plugs on the same network as your NAS? Bottom: That's how you get a botnet.](/images/blog/homelab-network-setup/meme-botnet.webp)

The answer is **VLANs** (virtual LANs). A VLAN is a separate network that runs over the same cables and Wi-Fi as your other networks. Devices on one VLAN can't talk to devices on another unless your router's **firewall rules** allow it. So you put the things you don't trust on one VLAN, the things that need to stay secure on another, and decide exactly which connections are allowed between them.

Splitting your network up takes two pieces of gear:

- **A router that understands VLANs.** Many ISP and basic home routers don't, which is where my next question came from.
- **A managed switch.** A switch gives you more Ethernet ports. A cheap **unmanaged** switch just passes everything along. A **managed** switch understands VLAN tags, so one cable can carry several separate networks at once, and each port can be assigned to the right one. UniFi's [Flex Mini](https://store.ui.com/us/en/products/usw-flex-mini) is about $29 and handles basic VLANs. Unmanaged switches are still fine for adding ports later, but the first switch next to your router should be managed.

![A small blue Netgear 8-port network switch on a wooden table](/images/blog/homelab-network-setup/netgear-switch.webp)

_An unmanaged switch. It passes everything along and has no opinions._

If you already know you'll want this, set it up before the homelab grows. Adding VLANs to my running homelab meant updating every service that had an IP address hardcoded somewhere, a weekend I'd rather have spent on anything else.

## "How do I get more control over my network?"

Until a year or two ago, a basic router still ran my entire network: first the rented one, then one I'd bought myself. Routers like that are built for consumers, not for advanced networking. Changing anything meant digging through a slow, clunky web page, even for something as simple as a DHCP reservation, and the things I wanted (VLANs, my own firewall rules, a way to see what every device was doing) weren't there at all.

So I [tore the network down and rebuilt it](/blog/homelab-two-years-later/) around a [UniFi Cloud Gateway Ultra](https://store.ui.com/us/en/products/ucg-ultra) (about $129). It's a router, a firewall and the controller for UniFi switches and Wi-Fi in one small box, all managed from one app. That's when things took off.

Three common ways to get a router you control:

- **UniFi Cloud Gateway Ultra.** What I run. You buy the box and manage everything (router, switches, Wi-Fi) from one app, with no software to maintain yourself.
- **[OPNsense](https://opnsense.org/).** Free, open-source firewall and router software you install on a small PC with two network ports, like a used mini PC. It's flexible, but you're the one installing updates and fixing it when it breaks.
- **[OpenWrt](https://openwrt.org/).** Free, open-source software that replaces the software a consumer router came with. If your router is on its supported list, it can do VLANs and much more for no extra money.

I haven't run OPNsense or OpenWrt myself. I picked UniFi because I wanted the router, the switches and the access points in one place.

### Turn your ISP's box into a bridge

Whichever router you pick, don't just plug it in behind the ISP's box. Both boxes would then be doing **NAT**, the trick a router uses to share one public internet address among all your devices. Two routers doing it, one inside the other, is called **double NAT**, and it causes port forwards that break in odd ways, two firewalls to debug and game consoles complaining about "strict NAT".

![Double NAT next to bridge mode. With double NAT, the ISP's box and your own router both act as routers doing NAT, one inside the other, before traffic reaches your devices. In bridge mode, the ISP's box only passes the connection through, and your router is the only one doing NAT.](/images/blog/homelab-network-setup/double-nat.svg)

Instead, put the ISP's box in **bridge mode**. In bridge mode it acts as just a modem: it passes the internet connection straight through and lets your router do everything else. Look for "bridge mode" in its settings, or call your ISP. If they won't allow it, look for "IP passthrough" or a DMZ setting pointed at your router. My current ISP gives me a fiber box (an ONT) that's a plain bridge already.

### If I were starting today

A starter network, with prices as of December 2026:

| What                                                                          | Why                                                                |    Price |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------ | -------: |
| [UniFi Cloud Gateway Ultra](https://store.ui.com/us/en/products/ucg-ultra)    | Router and firewall                                                |     $129 |
| [UniFi Switch Lite 8 PoE](https://store.ui.com/us/en/products/usw-lite-8-poe) | Managed switch that also powers the access point                   |     $109 |
| [UniFi U7 Lite](https://store.ui.com/us/en/products/u7-lite)                  | Wi-Fi access point                                                 |     $109 |
| AdGuard Home or Pi-hole                                                       | DNS and ad blocking, on a Raspberry Pi or a server you already run |     Free |
| **Total**                                                                     |                                                                    | **$347** |

If your ISP router's Wi-Fi is fine for now, skip the access point and get the $29 Flex Mini instead of the PoE switch: $158 total.

## Setting up the split

With a router and a managed switch in place, here's how I'd split a home network.

**Start with three networks:**

- **Trusted:** your computers, phones and servers, including the NAS.
- **IoT** ("internet of things"): smart plugs, speakers, TVs and other gadgets.
- **Guest:** visitors' phones and laptops.

Add **cameras** and a **management** network (for the remote-control cards built into servers) when you have them. I'm at six now. December's two were the management network and an empty quarantine network that a misbehaving device gets moved into automatically.

**Then write the firewall rules.** Block the IoT network from everything, then let each gadget earn its exceptions. My living room TV can reach Plex and Immich and nothing else on the trusted network. Guests can reach the internet, the speakers and the printer. Here's what each of my networks can reach:

![My home networks and what each one can reach. The main network holds the servers, computers, Home Assistant and the DNS server, and it can reach every network below it. Gadgets such as the TV, speakers and plugs can reach Home Assistant, DNS, a few media apps and the internet. Cameras can reach the video recorder, Home Assistant and DNS. Visitors can reach the internet, DNS, the speakers and the printer. The server management cards let in only my admin machines. The quarantine network holds nothing until a device trips the alarm, and anything on it can reach DNS only.](/images/blog/how-to-get-started-with-homelab-security/vlan-map.svg)

**Then test.** Don't assume a new network is walled off just because it exists. After you write the rules, connect a device to the IoT network and try to open your NAS. It shouldn't load.

**Give each network its own Wi-Fi name.** Each Wi-Fi network you broadcast (its name is called an **SSID**) maps to one VLAN: trusted, IoT, guests, and cameras if they're wireless. Keep the 2.4 GHz band turned on for the IoT network, because a lot of cheap smart-home hardware can't connect over 5 GHz. My pixel-art frame is one of them. Four Wi-Fi networks is plenty, since every one you add uses up a little airtime on every access point.

**Catch gadgets that skip your DNS.** A lot of gadgets ignore the DNS server your router hands them and ask Google's directly, which also skips your ad blocking. My router rewrites any DNS request leaving the IoT network so it lands on AdGuard anyway.

If you'd rather not sort 60 devices by hand, my [homelab security guide](/blog/how-to-get-started-with-homelab-security/) has a prompt that turns your router's device list into a VLAN plan.

![Ten white smart plugs lined up in a row on a wooden table](/images/blog/homelab-network-setup/smart-plugs.webp)

_How you end up with 60 devices. April 2024._

## The questions that come next

After the split, the questions get narrower. My rule for each one: **buy for the bottleneck**. Don't buy anything until you can point at the problem it fixes. I've only had to answer two of these myself so far.

| The question                                   | What answers it           |
| ---------------------------------------------- | ------------------------- |
| Why is Wi-Fi bad in that room?                 | More access points        |
| How do I power a camera with no outlet nearby? | A PoE switch              |
| Why do copies to the NAS crawl?                | A faster port for the NAS |
| Is my router slowing my internet down?         | A faster gateway          |
| Do I need 10G?                                 | Probably not yet          |

### "Why is Wi-Fi bad in that room?"

An **access point** is the part that broadcasts Wi-Fi. One in the middle of each floor works better than one powerful one at the far end of the house, which is why I have three. If you can, run an Ethernet cable to each one instead of relying on a wireless mesh, which spends some of its Wi-Fi capacity talking to itself. Mine are all wired.

![A hand holding a coiled yellow network cable in front of a staircase](/images/blog/homelab-network-setup/yellow-cable.webp)

_The boring answer to bad Wi-Fi. June 2021._

### "How do I power a camera with no outlet nearby?"

**Power over Ethernet (PoE)** sends power down the same network cable as the data, so a camera on the porch or an access point on the ceiling needs one cable and no outlet. A PoE switch provides that power. Before you buy one, add up what your devices draw and check it against the switch's total PoE budget. I haven't needed one yet.

<figure>
<video controls playsinline muted loop data-autoplay-in-view data-phone-still preload="none" data-poster="/images/blog/homelab-network-setup/outdoor-outlet-poster.webp" width="720" height="1280" src="/images/blog/homelab-network-setup/outdoor-outlet.mp4" aria-label="A new outdoor outlet on white siding, with the words Successfully installed an outdoor outlet without killing myself"></video>
<figcaption>The other way to power something outside. June 2022.</figcaption>
</figure>

### "Why do copies to the NAS crawl?"

Most home gear runs at **1G** (one gigabit per second, roughly 115 megabytes per second for a file copy). In a homelab, the NAS moves more data than anything else, and mine is still on two 1G ports. **2.5G** is two and a half times faster and [runs on the Cat5e or Cat6 cable](https://en.wikipedia.org/wiki/2.5GBASE-T_and_5GBASE-T) you probably already have, so 2.5G to the NAS and one or two servers is enough for most homelabs. This is the question I'm on now (more below).

### "Is my router slowing my internet down?"

Only if your internet plan is faster than your router can handle with its security features on. The Cloud Gateway Ultra inspects traffic at up to [1 Gbps](https://store.ui.com/us/en/products/ucg-ultra), so a 2 Gbps fiber plan needs something bigger. I haven't needed this one yet either.

### "Do I need 10G?"

Probably not yet. **10G** is ten times faster than 1G, and it's for links that carry a lot of data between a few machines: backups, moving virtual machines between servers, a NAS feeding a video editing machine. It doesn't make Plex, browsing or your internet connection faster, unless your ISP sells you more than 1G. Buy it when a transfer you care about is visibly stuck on a 1G port.

This is the one I answered too early. When a second server arrived, I added a 10G switch between the two servers before anything needed it, and [those links have barely been used since](/blog/homelab-two-years-later/). The lesson I'd pass on: speed up the whole path a transfer takes, not one link. 10G between two servers doesn't help if the NAS and everything else still reach them through a 1G switch, so find the slowest link a transfer crosses and fix that first.

If you do buy 10G, the cheap way is switches and network cards with **SFP+** ports (a slot you plug a module or cable into) connected by **direct-attach copper cables** (DACs), which are short, cheap and run cool. 10G over regular Ethernet cable (10GBASE-T) works with the cables in your walls, but the ports run hot and cost more.

## Where I'm going next

The NAS is next. It moves more data than anything else in my house and it's still on 1G ports, so it gets a faster port before anything else does. For me that means 10G, because the servers it talks to already have it.

And if I were buying the 10G part again, I'd stay in one ecosystem. I run UniFi for the router, the Wi-Fi and most of the switching, plus a MikroTik switch for 10G, and that means two apps for one network. A single UniFi switch with 10G ports, like the [UniFi Pro HD 24](https://techspecs.ui.com/unifi/switching/usw-pro-hd-24) ([about $599](https://store.ui.com/us/en/products/usw-pro-hd-24)), would have done the same job in the app I already use. If you can, pick one ecosystem and grow inside it. One place to manage everything is worth paying a little more for. The MikroTik works fine, so it stays for now.

![A MikroTik switch above a UniFi switch and a small UniFi gateway in a rack, lit blue](/images/blog/homelab-network-setup/switches-in-rack.webp)

_MikroTik on top, UniFi below. Two apps for one network. March 2026._
