---
title: 'Self-Hosted Music Still Sucks in 2026'
seoTitle: 'Self-Hosted Music Still Sucks: Lidarr & *arr'
date: 2026-03-22
updatedDate: 2026-12-17
updateNote: 'Moved the Lidarr alternatives to their own post, and updated how I listen today: my playlists live in Deezer, SoulSync pulls them into my library, and I play them through Plexamp.'
slug: 'self-hosted-music-still-sucks-in-2026'
description: "There's no Sonarr for music. The *arr stack perfected video, but Lidarr makes you grab a whole album for one track. Why that's so hard to fix."
categories: ['Homelab']
heroImage: '/images/blog/self-hosted-music-still-sucks-in-2026/thumb-4713b68a.webp'
heroAlt: 'A record spinning on a phonograph'
contentNotice: false
tldr: 'The *arr ecosystem nailed video automation, but self-hosted music is still stuck in album-centric workflows that ignore how we actually listen to music. I lay out why the problem is so hard and what a track-first tool like Songarr would need to look like. Navidrome 0.60 added some nice features like Instant Mix and a plugin system, but the core problem remains unsolved.'
corrections:
  - date: 2026-11-12
    note: "I said Navidrome's multi-library support was coming in the next version. It landed in 0.58."
  - date: 2026-11-12
    note: 'I left out that Spotify cut back 30-second previews for new apps in November 2024, before I wrote this.'
marginNotes:
  - type: quote
    at: complete albums that exist as indivisible units
    text: It can monitor multiple RSS feeds for new tracks from your favorite artists and will grab, sort and rename them.
    by: Lidarr's README, which pitches tracks while its database is built on albums
    url: https://github.com/Lidarr/Lidarr
  - type: quote
    at: The same track can exist across dozens of MusicBrainz releases
    text: A MusicBrainz release represents the unique release (i.e. issuing) of a product containing at least one audio medium
    by: MusicBrainz's own definition
    url: https://musicbrainz.org/doc/Release
  - type: term
    at: impedance mismatches
    text: two systems model the same thing differently, so every handoff needs a translation. Here it's albums on one side and single tracks on the other.
    term: Impedance mismatch
  - type: see
    at: Lidarr has had a rough year
    text: It also ran out of memory on me in May. The fix was one memory limit in OpenTofu and a commit saying why.
    post: opentofu-proxmox-immutable-homelab
  - type: quote
    at: cut back even the 30-second previews
    text: To increase security we are limiting access to certain Web API endpoints for new applications.
    by: Spotify for Developers, November 27, 2024
    url: https://developer.spotify.com/blog/2024-11-27-changes-to-the-web-api
  - type: see
    at: I deeply miss the full album experience
    text: My 50 favorite records, the ones I play most, from Loveless to Kind of Blue.
    post: my-top-50-records
heroVideo: '/images/blog/self-hosted-music-still-sucks-in-2026/archival-bd614a55.mp4'
mastheadImage: '/images/blog/self-hosted-music-still-sucks-in-2026/archival-bd614a55.webp'
---

Look, I need to get something off my chest. After fifteen years of curating seasonal playlists and being a power Spotify user since 2011 (recently migrated to Apple Music for reasons we won’t get into here), I’m having a technical existential crisis about self-hosted music solutions. And frankly, it’s driving me insane.

![A Spotify playlist on a phone called Fall 2021, by Joe Karlsson, with a cover of orange trees and mountains](/images/blog/self-hosted-music-still-sucks-in-2026/fall-2021-playlist.webp)

_One of my seasonal playlists, Fall 2021._

Video automation is solved. Sonarr and Radarr grab the files, Overseerr takes requests, and it all runs from a Compose file.

But music? Music is where technical elegance goes to die a slow death.

## The \*arr ecosystem

**Sonarr and Radarr succeed because they solve a fundamental data modeling problem**. The content structure maps perfectly to distribution methods and API endpoints. Episodes and movies are naturally atomic units that correspond directly to torrent files, release groups, and user requests. You want “Breaking Bad S01E05”? That’s exactly one file with standardized scene naming conventions (`Breaking.Bad.S01E05.Gray.Matter.1080p.WEB-DL.DD5.1.H.264-KiNGS`), predictable release schedules, and clean hierarchical metadata.

The technical architecture is elegant: **TVDb/TMDb APIs provide canonical metadata sources**, release profiles handle quality management through configurable scoring systems, and the download client integration abstracts away the underlying acquisition mechanisms. It’s RESTful, it’s scalable, and it just works.

Then there’s **Overseerr** (now [Seerr](https://github.com/seerr-team/seerr)): you search, click request, and it hands the job to Sonarr or Radarr and tells you when it’s ready.

But here’s where everything breaks down: **Lidarr operates in the same technical universe but feels like it was designed by completely different engineering teams with incompatible requirements**.

![A paper-collage animation on a blue field: two black-and-white desert buttes land on either side, a steel arch bridge builds out from the left butte and an iron truss bridge builds out from the right one, higher up, so the two halves pass each other without meeting. A vinyl record in color rolls along the higher bridge, drops off its end into the gap, and the words Same family set in above](/images/blog/self-hosted-music-still-sucks-in-2026/same-family-plain.svg)

## My music workflow for the past 15 years

Since 2011, my music consumption has been relentlessly focused on **track-level granular curation**. I’m the guy who loves carefully crafted seasonal playlists, “Winter 2024,” “Summer Road Trip Bangers”, all built from individual tracks.

This isn’t because I’m anti-album. I deeply miss the full album experience and the artistic cohesion of a complete work. But streaming services rewired how I discover and consume music.

<figure>
<video controls playsinline muted loop data-autoplay-in-view data-phone-still preload="none" data-poster="/images/blog/self-hosted-music-still-sucks-in-2026/the-cure-on-my-turntable-poster.webp" width="900" height="900" src="/images/blog/self-hosted-music-still-sucks-in-2026/the-cure-on-my-turntable.mp4" aria-label="A record spinning on my turntable next to the sleeve of The Cure's Greatest Hits"></video>
<figcaption>The Cure's Greatest Hits, September 2026.</figcaption>
</figure>

Now I want to self-host this workflow, and I keep running into the same technical brick wall: **current solutions are architected around release-centric data models that completely ignore modern consumption patterns**.

## The dream workflow that doesn’t exist yet

I’m sitting in a coffee shop, some incredible track comes on that I’ve never heard before. I pull out my phone, Shazam identifies it as “Midnight City” by M83. Perfect. Now, in my ideal world, I open my self-hosted music app (or even just a simple PWA), search for “Midnight City,” and hit “Add to Library.” Maybe I even specify which playlist I want it in.

![The Shazam app on a phone, a big blue screen reading Tap to Shazam](/images/blog/self-hosted-music-still-sucks-in-2026/shazam-ready.webp)

_Step one of the workflow I want._

That’s all I’d do.

Behind the scenes the request goes into a queue, my home server figures out the best way to acquire that track (maybe it downloads the entire “Hurry Up, We’re Dreaming” album, maybe it finds a high-quality single release, I don’t care), extracts the specific track I want, applies proper metadata tagging, adds it to both my general library and the specified playlist, and sends me a notification that it’s ready.

The next time I’m home and fire up my music app, “Midnight City” is just there, ready to play, properly tagged, with album art, integrated into my playlist. No manual intervention, no hunting through Lidarr’s interface, no complex import workflows. It just works like Spotify works, except it’s my server, my music, my control.

Compare this to the current reality: I hear a song, I have to remember it, go home, fire up Lidarr’s web interface, search for the artist (hope I remembered the name correctly), browse through their discography to find the right album, add the entire album to monitoring, wait for it to download, manually import it, then separately fire up Navidrome or whatever music server I’m using, find the specific track I wanted from the 12 tracks that got downloaded, and manually add it to a playlist.

![The workflow I want. All I do: Shazam names the song, and I search for it in my music app and tap Add to Library, maybe picking a playlist. Everything else happens on my home server: the request goes into a queue, the server gets the album or a single, whichever is best, extracts the one track, tags it, adds it to my library and the playlist, and pings me when it’s ready. No tool does this yet.](/images/blog/self-hosted-music-still-sucks-in-2026/dream.svg)

![Getting one song into a playlist today, every step by hand. Hear a song, remember it, and go home. In Lidarr: search for the artist, browse the discography, add the whole album, wait for the download, and import it. Twelve tracks land on disk. Then in Navidrome: find the one track you wanted and add it to a playlist.](/images/blog/self-hosted-music-still-sucks-in-2026/today.svg)

It's 2026. This workflow is barbaric for track-level music discovery and curation.

**The missing piece is a smooth request flow**. Overseerr nailed this for video content, beautiful search interface, one-click requests, automatic processing, notifications when ready. Music needs exactly the same pattern, but every current solution treats requesting music like you’re filing paperwork with the Department of Motor Vehicles.

I don’t care if my server downloads entire albums behind the scenes. Storage is cheap, bandwidth is plentiful, and disk space optimization is a solved problem. What I care about is **user experience that matches how humans actually discover and consume music in 2026**.

## Lidarr's album-first architecture

Lidarr, despite being part of the \*arr family, approaches music with an album-first data model that's misaligned with how humans actually consume music in 2026. The entire system is built around MusicBrainz releases, complete albums that exist as indivisible units in the database schema.

![Lidarr's Add New Album window for Hurry Up, We're Dreaming by M83, with Monitor and Monitor New Albums both set to All Albums](/images/blog/self-hosted-music-still-sucks-in-2026/lidarr-add-album.webp)

_Adding one M83 album on a clean test copy of Lidarr. The smallest thing I can add is an album, and it defaults to watching every M83 album._

**Update for 2026**: Lidarr has had a rough year. The metadata server has been unreliable, breaking core functions like adding artists and library imports. The team is working on it, but it's made an already frustrating tool even more painful to use. And no, track-level support still hasn't materialized - the fundamental architecture remains album-centric.

**The technical problems are architectural**:

**Database Design Issues**: Lidarr’s core entities are Artist → Album → Track, which mirrors traditional music industry structures but creates impedance mismatches with modern usage patterns. The primary keys and foreign key relationships assume you want complete releases, making track-level operations expensive and complex [[Lidarr GitHub](https://github.com/Lidarr/Lidarr)].

**API Contract Limitations**: The REST endpoints are structured around album operations (`/api/v1/album/{id}`), with tracks existing only as nested resources. There’s no first-class track endpoint that supports independent lifecycle management - you can’t request, monitor, or manage individual tracks outside of their parent album context [[Servarr Wiki](https://wiki.servarr.com/)].

**Release Profile Complexity**: Music metadata is infinitely more complex than video. The same track can exist across dozens of MusicBrainz releases: original album, remaster, compilation, single, live version, acoustic version, etc. Lidarr’s release profile system works well for albums but becomes a configuration nightmare when you want specific track variants [[MusicBrainz](https://musicbrainz.org/doc/MusicBrainz_XML_Meta_Data)].

**Download Client Integration**: The underlying torrent/Usenet ecosystem distributes complete albums, creating a fundamental mismatch where the acquisition layer delivers units that don’t match user requirements. Unlike video, where one torrent equals one desired content unit, music torrents contain 10-15 tracks when users often want just one.

## Current solutions

I've been deep in the weeds investigating every possible solution, and each one falls short in a different way.

**Navidrome has gotten better** - I'll give credit where it's due. Version 0.60 (February 2026) introduced a WebAssembly-based plugin system that lets developers extend functionality using Go, Rust, Python, or JavaScript. The plugins run in a sandbox, so you can add custom metadata sources and integrations without worrying about breaking your server. There's also a new "Instant Mix" feature that generates playlists of similar songs based on a selected track, pulling recommendations from Last.fm or Deezer.

![Navidrome's album page: a grid of colorful album covers beside a menu of albums, artists, songs and playlists](/images/blog/self-hosted-music-still-sucks-in-2026/navidrome-demo-albums.webp)

_Navidrome's public demo._

Earlier versions added multi-artist album support, composer/conductor metadata, and smart playlists that can use custom tags. The 0.59 release brought selective folder scanning and scrobble history. Multi-library support landed back in 0.58.

But **Navidrome is still architecturally a media server, not an automation system**. It's a Go-based application that implements the Subsonic API specification, provides a clean React frontend, and handles audio transcoding through FFmpeg integration. The technical execution is excellent - Docker deployment, SQLite/PostgreSQL backend options, LDAP authentication support [[Navidrome](https://www.navidrome.org/docs/overview/)]. But it's saying "bring your own music collection and I'll serve it beautifully," which completely sidesteps the workflow integration problem. Instant Mix is nice for discovery within your existing library, but it doesn't help you get music into that library in the first place.

**Music Assistant takes a different architectural approach**, designed as a Home Assistant app with focus on multi-room audio and streaming service integration. The technical innovation is in the provider system - it can connect simultaneously to Spotify, YouTube Music, local libraries, and physical audio equipment through a unified API abstraction layer [[Music Assistant](https://github.com/music-assistant)]. But again, it’s not solving the core problem of building local libraries - it’s assuming you’re either streaming everything or already have local files.

**Lyrion Music Server (formerly Logitech Media Server)** offers sophisticated playlist management and a plugin ecosystem, but it’s built on Perl architecture from 2001 that predates modern container orchestration and API design patterns [[Lyrion](https://lyrion.org/)]. While functionally capable, the technical debt makes integration with modern self-hosted stacks painful. (I still run it for multi-room audio, and my house [pauses every player when someone's at the door](/blog/best-home-assistant-automations/).)

![A tall bookshelf with two speakers, books and a row of records against a green wall](/images/blog/self-hosted-music-still-sucks-in-2026/speakers-and-records-great-room.webp)

_Speakers and records in my great room, August 2026._

**Every established solution has excellent technical execution within its domain, but the domains don’t overlap to solve the acquisition + automation + serving pipeline**.

## Lidarr alternatives

A few tools now go after the track problem directly, including SoulSync, DroppedNeedle (formerly MusicSeerr) and Aurral. I wrote up [which Lidarr alternative fits how you listen](/blog/lidarr-alternatives/), and why I run SoulSync next to Lidarr instead of replacing it, in its own post.

## Why music automation is harder

Video automation succeeds because of clean data modeling. One episode maps to one file maps to one torrent maps to one user request. The TMDb API provides canonical identifiers, release dates are predictable, and metadata relationships are hierarchical and stable. When someone requests “The Office S02E15,” every component in the stack knows exactly what that means and how to find it.

**Music fails because of data model complexity explosion**:

- **Entity Relationship Complexity**: Artists have complex many-to-many relationships (bands, collaborations, featuring credits). Albums have multiple release types (studio, live, compilation, single). Tracks can appear on multiple albums with different metadata.

- **Metadata Source Fragmentation**: Unlike video’s clean TMDb/TVDb duopoly, music has MusicBrainz, Last.fm, Discogs, AllMusic, and dozens of other sources with conflicting information and different coverage areas.

- **Version/Release Multiplicity**: The same song might have 20+ different releases in MusicBrainz - original single, album version, remaster, radio edit, acoustic version, live recordings, etc. The database complexity for handling all these variants is exponentially higher than video content.

- **Distribution/Consumption Mismatch**: Video torrents contain exactly what users want (complete episodes). Music torrents contain what labels release (complete albums), creating a fundamental architectural tension where the acquisition layer doesn’t match the consumption layer.

![MusicBrainz search results for Midnight City by M83, a long list of albums, singles and compilations that include it](/images/blog/self-hosted-music-still-sucks-in-2026/musicbrainz-midnight-city.webp)

_Searching MusicBrainz for M83’s “Midnight City” brings up 43 results._

## Technical barriers in the song-level automation dream

Building the dream scenario runs into real technical barriers, not just engineering work.

**API Limitations**: Streaming services provide discovery APIs but explicitly prohibit download functionality. Spotify’s Web API gives you track metadata but no way to get audio files, and since November 2024 it has cut back even the 30-second previews for new apps. Apple Music’s API is even more restrictive. Building automation requires finding alternative content sources with entirely different API contracts and reliability characteristics.

**Content Matching Complexity**: Implementing automated track acquisition requires solving the “same song, different source” problem. Audio fingerprinting through libraries like Chromaprint can identify tracks, but matching algorithms need to handle:

- Different audio quality/bitrates

- Slight timing variations

- Different mastering/remastering

- Various metadata formats and encoding standards

**Metadata Normalization**: Aggregating track information from multiple sources requires complex ETL pipelines to handle inconsistent data formats, different character encodings, and conflicting metadata. The same artist might be “Metallica,” “METALLICA,” or “Металлика” depending on the source.

![A paper-collage animation on a yellow field: a black-and-white vinyl record lands, then three HELLO my name is stickers slap onto it one at a time, reading Metallica, METALLICA, and last, in red, Металлика, and the words Same band set in above](/images/blog/self-hosted-music-still-sucks-in-2026/same-band-plain.svg)

**Quality Consistency**: Maintaining library coherence when acquiring from multiple sources becomes an engineering nightmare. Different audio formats (FLAC, MP3, AAC), bitrates (128kbps to lossless), and encoding parameters create a matrix of compatibility issues that video content rarely faces.

## Potential technical solutions

A few architectural approaches could solve this with tools and patterns that already exist.

**Microservice Extension of arr Architecture**: The most promising path involves extending the proven \*arr pattern with a new service focused on track-level operations. Let’s call it “Songarr” for discussion purposes.

The technical architecture would mirror existing \*arr services:

- **Core API Service**: RESTful endpoints for track management (`/api/v1/track/{id}`, `/api/v1/playlist/{id}/tracks`)

- **Metadata Provider Integration**: Adapters for MusicBrainz, Last.fm, and other sources following the same provider pattern as Prowlarr

- **Download Client Abstraction**: Integration with existing qBittorrent/SABnzbd instances, but with post-processing logic to extract specific tracks from complete album downloads

- **Media Server Integration**: APIs to update Navidrome, Jellyfin, and Plex libraries after track acquisition

**Database Schema Design**: The key innovation would be **track-first data modeling**:

```sql
CREATE TABLE tracks (
    id UUID PRIMARY KEY,
    title VARCHAR NOT NULL,
    artists JSONB, -- Many-to-many handled as JSON array
    isrc VARCHAR, -- International Standard Recording Code
    duration_ms INTEGER,
    acoustid_fingerprint VARCHAR,
    created_at TIMESTAMP,
    status VARCHAR -- wanted/snatched/downloaded/imported
);

CREATE TABLE track_sources (
    track_id UUID REFERENCES tracks(id),
    source_type VARCHAR, -- 'album', 'single', 'compilation'
    source_id VARCHAR, -- MusicBrainz release ID
    track_position INTEGER,
    metadata JSONB
);
```

**Smart Acquisition Logic**: Instead of handing me a whole album, the system could:

- Monitor for track requests via API or import from streaming playlists

- Find source albums containing desired tracks

- Download complete albums (leveraging existing infrastructure)

- Extract and tag specific tracks using FFmpeg

- Clean up unwanted files

- Update media server libraries

**Integration Bridges**: Building connector services between existing tools:

**Streaming → Local Bridge**: A service that monitors Spotify/Apple Music playlists through their APIs and automatically adds liked/starred tracks to the local acquisition queue. Implementation would use webhook triggers or scheduled polling to detect playlist changes.

**Request Interface Extension**: Extending Overseerr or building a similar interface specifically for music, with search integration across multiple metadata sources and the ability to request individual tracks rather than complete albums.

**Mobile App Integration**: Creating companion apps that can identify currently playing tracks (through Shazam-like audio fingerprinting) and add them to acquisition queues with a single tap.

## Wrap up

Here’s what frustrates me most about this entire situation from a technical perspective: **we have all the architectural components needed to build amazing self-hosted music workflows, but we’re stuck with impedance mismatches between systems designed for different data models**.

![A paper-collage animation on a purple field: three black-and-white jigsaw pieces land and sit together, then a red piece slides in from below, hits them at an angle and jams, and the words None of it fits set in above](/images/blog/self-hosted-music-still-sucks-in-2026/none-of-it-fits.svg)

**2026 Update**: I originally wrote this post last year hoping it might spark some discussion. Navidrome's plugins and Instant Mix are useful. The core problem is still unsolved, and Lidarr's metadata outages made automated music grabs worse.

Until someone tackles this integration challenge, I'll keep running my hybrid workflow - keeping my playlists in Deezer, letting SoulSync pull the tracks into my library one at a time, playing them through Plexamp, and muttering about database schema design decisions made by people who clearly never used streaming services. If you’re curious about self-hosting in general, I wrote about [how to get started building a homelab server](/blog/how-to-get-started-building-a-homelab-server/) where I run all of these services, and how the whole setup evolved in [My Homelab Two Years Later](/blog/homelab-two-years-later/). I also wrote about [replacing Alexa with a private voice assistant](/blog/i-replaced-my-smart-home-with-a-dumber-home-but-at-least-its-private/) - another area where self-hosting means trading convenience for control.
