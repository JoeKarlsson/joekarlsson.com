---
title: 'I compared 2,112 movie scripts with what was actually said on screen. Films that went off script rated a bit worse.*'
shareTitle: 'I compared 2,112 scripts with the screen. Off-script films rated a bit worse'
seoTitle: 'How much of a movie script ends up on screen?'
date: 2026-11-24
updatedDate: 2026-12-03
slug: 'script-vs-screen'
description: 'I lined up 2,112 screenplays with what was said on screen. Movies that stray further from their scripts tend to be rated a little worse. Jaws strayed anyway.'
categories: ['Web Dev']
tags: ['bechdel', 'digital-humanities', 'data-analysis', 'film', 'screenplays']
tldr: "I lined up 2,112 screenplays, word for word, with the subtitles of the films they became. Films rated under 6 on IMDb kept 30% of their scripts, and films rated 8 or more kept 50%. Some of the best movies ever made threw their scripts out anyway. It's a weak link: how much a film kept explains about 7% of the spread in ratings. My read: going off the page is a gamble with slightly worse odds, and the wins need a rare kind of director."
corrections:
  - date: 2026-12-03
    note: "I said the pattern holds inside every big genre. It holds in most, but in biopics and history films better-rated films kept slightly less. I also flipped the rating chart so rating is on the vertical axis, added a chart of the link inside each genre, and added how I checked subtitle quality. The genre chart's title said action movies rewrite the most; sport and war films sit lower, so it now says what it shows, with film counts."
  - date: 2026-12-03
    note: "The title said bad movies threw their scripts out, which oversold a weak link: how much a film kept explains about 7% of the spread in ratings. The title now says what the data shows, and every chart says what it measures, how many films are in each group and where the data comes from. The Interstellar script in the study turned out to be Jonathan Nolan's 2008 draft, so its 9% measures a rewrite before the shoot, and the Blade Runner chart no longer strikes out stage directions, which the score never counted."
faq:
  - question: 'How much of a movie script actually ends up in the film?'
    answer: "Less than half, word for word. Across 2,112 screenplays lined up with the English subtitles of the released films, the median film keeps 42% of its script's dialogue exactly as written. The middle half of films keep between 26% and 61%. A reworded line counts as lost, so this measures exact wording, not plot."
  - question: 'Do better movies stick closer to their scripts?'
    answer: "On average, yes. Films rated under 6 on IMDb kept a median 30% of their scripts word for word, and films rated 8 or higher kept 50% (Spearman correlation 0.26). It's a weak link: how much a film kept explains about 7% of the spread in ratings. The pattern holds within shooting scripts and within early drafts. There are famous exceptions: Jaws kept 26% and Apocalypse Now 10%."
  - question: 'Why do animated movies keep so much of their script?'
    answer: 'Because they are edited before they are animated. Animated films keep a median 88% of their scripts, the most of any genre. As Toy Story 3 editor Ken Schretzmann put it, "In animation, you edit first and shoot later." Dialogue is recorded and the story is reworked in storyboard reels before a scene is animated, and changing lines after that is expensive. The scripts that get published are usually written after the reels, which is why they match: the 13 animated shooting scripts in the study keep 90%, and the 4 early drafts 19%.'
  - question: 'Why do action movies change their scripts so much?'
    answer: 'Because the script often is not finished when shooting starts. Action films keep a median 33% of their scripts, among the lowest of any genre. Big action productions often start shooting before the script is done and write around stunts and locations. Christopher McQuarrie, who directed Mission: Impossible - Fallout, said, "I''m not going to start writing until I know where I''m shooting."'
  - question: 'Was "You''re gonna need a bigger boat" improvised?'
    answer: 'Probably, though it is disputed. The line is not in the Jaws script draft by Carl Gottlieb and Peter Benchley. Gottlieb has said Roy Scheider ad-libbed it on set, though the origin is disputed. Jaws as a whole kept 26% of its script word for word, and Gottlieb rewrote scenes during the shoot, often the night before they were filmed.'
marginNotes:
  - type: 'term'
    at: 'English subtitles'
    text: "from OpenSubtitles. A word counts as said only when most of a film's subtitle versions (up to nine) have it, so one sloppy subtitler can't make a line look cut."
    term: 'The subtitles'
  - type: 'aside'
    at: 'plenty of exceptions'
    text: "Measured as a Spearman correlation between IMDb rating and the share of the script kept, it's 0.26 on a scale from -1 to 1 (95% interval 0.22 to 0.30): real, but modest. On the 127 films I've reviewed it's 0.21 for IMDb ratings and 0.14 for mine."
  - type: 'quote'
    at: 'the losses are forgotten'
    text: '[S]urvivorship bias is your tendency to focus on survivors instead of whatever you would call a non-survivor depending on the situation.'
    by: 'David McRaney, You Are Not So Smart, 2013'
    url: 'https://youarenotsosmart.com/2013/05/23/survivorship-bias/'
  - type: 'quote'
    at: 'rewrite a scene the night before'
    text: 'He was on set every day and would literally rewrite a scene the night before they shot it.'
    by: 'Edwin Cannistraci on Carl Gottlieb, Final Draft, 2025'
    url: 'https://www.finaldraft.com/blog/jaws-masterpiece-created-collaboration-deadline'
  - type: 'aside'
    at: 'Who came up with it is disputed'
    text: "Gottlieb has also said the line started as a crew joke about the producers' undersized support boat."
    url: 'https://www.mentalfloss.com/entertainment/movies/youre-gonna-need-bigger-boat-jaws-line-origin'
  - type: 'aside'
    at: 'called the scripted speech opera talk'
    text: "Hauer told the story in Channel 4's On the Edge of Blade Runner and in his 2007 autobiography, titled All Those Moments. David Peoples, who rewrote Fancher's draft, confirms in the documentary Dangerous Days that Hauer changed the speech."
    url: 'https://openlibrary.org/isbn/9780061133893'
  - type: 'term'
    at: 'shooting scripts'
    text: 'the version a production films from, usually with numbered scenes and colored revision pages. The final edit can still change a lot of it.'
    term: 'Shooting script'
  - type: 'aside'
    at: 'probably a transcript'
    text: 'Studios post "For Your Consideration" scripts during awards season, and fan sites post transcripts typed from the film. Both match the screen almost perfectly, which is why the top of every list here is suspect.'
  - type: 'quote'
    at: 'months on one scene'
    text: 'You can have two animators working for three and half months to animate a scene.'
    by: 'Pierre Perifel, director of The Bad Guys, in TV Tech, 2022'
    url: 'https://www.tvtechnology.com/news/the-making-of-dreamworks-animations-the-bad-guys'
  - type: 'quote'
    at: "until I know where I'm shooting"
    text: "If we sat around and waited for the script to be finished, we'd still be developing this movie."
    by: 'Christopher McQuarrie on Mission: Impossible - Fallout, Collider, 2018'
    url: 'https://collider.com/christopher-mcquarrie-interview-mission-impossible-fallout-top-gun-2/'
  - type: 'see'
    at: 'checks 3,711 movies against the Bechdel test'
    text: 'how the script parser behind the site started, in 2015'
    post: 'bechdel-test-script-parser-works'
heroImage: '/images/blog/script-vs-screen/thumb-5167b29f.webp'
heroAlt: 'A steam engine turning its flywheel'
heroVideo: '/images/blog/script-vs-screen/archival-f79c57a3.mp4'
mastheadImage: '/images/blog/script-vs-screen/archival-f79c57a3.webp'
---

I lined up 2,112 movie scripts, word by word, with the English subtitles of the films they became, to see how much of the plan survives. The typical movie keeps 42% of its script's dialogue word for word. And the less of its script a movie kept, the worse people tend to rate it, though only by a little.

Going off script is a gamble with slightly worse odds. The famous wins, like <a href="/reviews/jaws/" target="_blank" rel="noopener"><em>Jaws</em></a> and _Blade Runner_, are why it looks like a better bet than it is.

![Scatter chart of 2,112 films: the share of the script's dialogue said word for word on screen, against IMDb rating, one dot per film. The dots form a wide cloud that tilts up a little. The median rating rises from 6.6 for films that kept under 20% of their script (352 films) to 7.3 for films that kept 80% or more (217 films), with 6.9 for 20% to 40%, 7.0 for 40% to 60% and 7.2 for 60% to 80%, but the middle half of every group spans 0.8 to 1.1 points of rating, and script kept explains about 7% of the spread in ratings. Big exceptions both ways: Interstellar kept 9% of an early 2008 draft and is rated 8.7, Battlefield Earth kept 17% and is rated 2.5, and The Princess Bride kept 97% and is rated 8.0.](/images/blog/script-vs-screen/chart-rating-by-kept.svg)

Movies rated under 6 on IMDb kept 30% of their scripts. Movies rated 8 or higher kept 50%. Seen the other way, the median rating climbs from 6.6 for films that kept under 20% of their script to 7.3 for films that kept 80% or more. Hover over or tap a dot to find a film. It's a real pattern, but a weak one with plenty of exceptions: how much of its script a film kept explains about 7% of the spread in ratings, and the shaded boxes, the middle half of each group, overlap from end to end.

## The odds of going off script

Put the films in groups by how much of their script they kept, and the gamble shows up as odds. Here's the share of each group IMDb voters rate as a flop (under 6) or a classic (8 or higher):

| Script kept | Films | Rated under 6 | Rated 8+ |
| ----------- | ----: | ------------: | -------: |
| Under 20%   |   352 |           20% |       5% |
| 20% to 40%  |   640 |           15% |       7% |
| 40% to 60%  |   578 |           12% |      10% |
| 60% to 80%  |   325 |            4% |      11% |
| 80% or more |   217 |            3% |      16% |

So a film that kept under 20% of its script is about seven times as likely to be a flop as one that kept 80% or more, and about a third as likely to be a classic. Most films in every group still land between 6 and 8. The top group is where some of the scripts online are transcripts of the finished film, but leave it out and the gap still holds: 15% flops among films that kept 20% to 40%, against 4% among films that kept 60% to 80%.

## Better movies keep more in every kind of draft

Famous movies might just have better scripts online: studios publish polished final versions of their prestige films, and those match the screen better than an early draft would. So I compared like with like.

The study has 640 shooting scripts and 131 early drafts, and better-rated films keep more of their scripts in both. It holds for films from before 1990, from 1990 to 2009, and from 2010 on, and inside most big genres, from dramas to action movies. Biopics and history films are the exceptions, with no link either way. Here's the share of the script kept word for word, as a median:

| IMDb     | Films | All | Shooting | Early drafts (n) |
| -------- | ----: | --: | -------: | ---------------: |
| Under 6  |   249 | 30% |      32% |         15% (28) |
| 6 to 7   |   768 | 38% |      38% |         23% (56) |
| 7 to 8   |   899 | 47% |      47% |         35% (36) |
| 8 and up |   196 | 50% |      51% |         45% (11) |

Inside most genres the link looks about the same. Dramas show less of it, and biopics and history films none. Here it is inside each genre with 60 or more films, with a 95% range around each:

![Dot chart: the correlation between how much of its script a film kept and its IMDb rating, by genre, with 95% intervals. All 2,112 films: 0.26. Family 0.49 (67 films, 0.29 to 0.64), Adventure 0.38 (379 films, 0.29 to 0.46), Fantasy 0.36 (170 films, 0.22 to 0.50), Action 0.30 (456 films, 0.22 to 0.39), Comedy 0.30 (704 films, 0.23 to 0.36), Crime 0.30 (440 films, 0.21 to 0.38), Thriller 0.29 (391 films, 0.19 to 0.38), Mystery 0.29 (261 films, 0.18 to 0.39), Sci-Fi 0.28 (191 films, 0.14 to 0.41), Animation 0.25 (70 films, 0.02 to 0.45), Horror 0.22 (265 films, 0.11 to 0.34), Romance 0.20 (303 films, 0.08 to 0.30), Drama 0.16 (1259 films, 0.10 to 0.21), Biography −0.11 (220 films, −0.23 to 0.02), History −0.11 (82 films, −0.32 to 0.11). Most genres' intervals overlap the all-films value; dramas sit a little lower, and biopics and history films are the only genres below zero, with intervals that cross it.](/images/blog/script-vs-screen/chart-rating-by-genre.svg)

## When rewrites sink a movie

The flops at the bottom of the rating chart left a trail.

_Inspector Gadget_ kept 7% of its script. Rupert Everett, who played the villain, wrote in his memoir, [_Red Carpets and Other Banana Skins_](https://openlibrary.org/works/OL4281847W) (2006), [quoted by Den of Geek](https://www.denofgeek.com/movies/1999-s-inspector-gadget-and-its-hugely-underappreciated-gag/), that "a string of writers had written version after version, each adding to our scripts on a different-colored paper," for "a panel of executives, each with their own theory and agenda." After bad test screenings, the film was cut from 110 minutes to 78.

_Battlefield Earth_ kept 17%, and IMDb voters rate it 2.5 out of 10. The script went through ten revisions before another writer was brought in. When the original writer, J.D. Shapiro, accepted its Razzie for Worst Picture of the Decade, he [thanked that writer](<https://en.wikipedia.org/wiki/Battlefield_Earth_(film)>) for rewriting his script in a way he "never, ever, ever" could have imagined.

## Why films leave the page

How much of the script survives depends a lot on what kind of movie it is. Comedies, for all their improvising, keep 42% of their scripts, right at the average. Action movies keep among the least, along with sport and war films (both small groups), and animation keeps by far the most.

![Bar chart: median share of the script said word for word on screen, by IMDb genre (genres with 30 or more films; those under 60 films are drawn faded), against 42% for all films. Animation 88% (70 films), History 52% (82 films), Biography 47% (220 films), Fantasy 47% (170 films), Romance 47% (303 films), Drama 46% (1259 films), Family 44% (67 films), Adventure 43% (379 films), Comedy 42% (704 films), Mystery 42% (261 films), Music 40% (57 films), Thriller 39% (391 films), Crime 39% (440 films), Sci-Fi 39% (191 films), Horror 35% (265 films), Action 33% (456 films), Sport 31% (47 films), War 31% (35 films).](/images/blog/script-vs-screen/chart-genres-kept.svg)

**The animated scripts online keep 88% of their dialogue on screen, because animation is made backwards.** Ken Schretzmann, who edited _Toy Story 3_, [put it this way](https://blog.frame.io/2019/07/15/animation-editing/): "In live-action, you shoot first and edit later. In animation, you edit first and shoot later." The rewriting happens in story reels: [Pete Docter has described](https://www.avclub.com/pete-docter-1798216800) filming the storyboards with temporary dialogue and music, and watching the story change again. Once a scene's real dialogue is recorded, it goes to the animators, and from then on changes are expensive, since two animators can spend months on one scene. Even [Robin Williams's famous improvising](https://www.yahoo.com/entertainment/aladdin-director-remembers-robin-williams-175618298.html) on _Aladdin_ happened in the recording booth, before anything was animated. It's also why the animated scripts online match the screen so well: most are written after the reels. The 13 animated shooting scripts in the study keep 90%, and the 4 early drafts keep 19%.

![Two pipelines. Live action: script, then the shoot, then the edit, and the dialogue changes during the shoot and the edit. Animation: script, then story reels with temporary voices, where the rewriting happens; then the real voices are recorded; then the scenes are animated, and by then changing a line means animating the scene again.](/images/blog/script-vs-screen/diagram-animation.svg)

**Action films keep 33% because the script often isn't finished when shooting starts.** McQuarrie [says](https://collider.com/christopher-mcquarrie-interview-mission-impossible-fallout-top-gun-2/) "Screenplays are the afterthought to the decision to make a movie," and on _Fallout_: "I'm not going to start writing until I know where I'm shooting." Kevin Feige [has said](https://www.cinemablend.com/news/2448060/why-reshoots-for-marvel-movies-arent-a-big-deal-according-to-kevin-feige) Marvel shoots additional material on all of its movies after the main shoot. When the stunts and locations come first, the dialogue gets written around them, late, with no finished script to fall back on.

**Comedies land in the middle because they keep the scripted take as insurance.** On Judd Apatow's productions, [the rule is](https://www.dga.org/craft/dgaq/issues/0902-summer-2009/apatow-and-friends) to shoot at least one take of a scene as scripted, then keep the cameras rolling for variations, and Adam McKay [says](https://www.pastemagazine.com/comedy/catching-up-with-adam-mckay) he makes sure "to have alts no matter what." The structure stays, and the jokes get swapped. _Bridesmaids_ kept [6% of its script](https://imsdb.com/scripts/Bridesmaids.html), which is what happens when the alternates win. Paul Feig [has said](https://www.cinemablend.com/new/Exclusive-Interview-Bridesmaids-Director-Paul-Feig-24650.html), "I like when they will just go off."

Who's in charge matters too. When the person who wrote the script also directs it, a film keeps 49% of its script (974 films), against 37% when someone else directs (1,138 films).

## \*The exceptions: classics that went off script

The wins are famous and the losses are forgotten. Nobody tells stories about what got rewritten on _Inspector Gadget_, so going off script looks a lot better than it is. It's survivorship bias, the same mistake as [studying only the planes that made it home](https://youarenotsosmart.com/2013/05/23/survivorship-bias/). And some of the best movies ever made do sit at the bottom of that first chart. _Apocalypse Now_ kept 10% of its script, [_Taxi Driver_](https://imsdb.com/scripts/Taxi-Driver.html) 27% and <a href="/reviews/the-truman-show/" target="_blank" rel="noopener"><em>The Truman Show</em></a> 19%. De Niro improvised "You talkin' to me?" in rehearsal, according to [his own annotated script](https://sites.utexas.edu/ransomcentermagazine/2016/10/13/you-talkin-to-me/).

![Travis Bickle in his army jacket, facing the mirror in his apartment, with the subtitle "You talking to me?"](/images/blog/script-vs-screen/taxi-driver-mirror.webp)
_Taxi Driver. Frame from Movieclips' official clip._

_Blade Runner_ is the clearest case. It kept 19% of its script. The one in the study is [Hampton Fancher's draft](https://imsdb.com/scripts/Blade-Runner.html), and in it Roy Batty never gives a speech. He pulls a nail out of the wall, hands it to Deckard, and tells him to stick it in his ear. Deckard shoots him a few lines later.

![Blade Runner's ending, script against screen. In Hampton Fancher's draft, Batty says "It's time to die," hands Deckard a nail ("Stick it in your ear and push"), and Deckard shoots him dead. In the film, Batty saves Deckard and says: I've seen things you people wouldn't believe. Attack ships on fire off the shoulder of Orion. I watched C-beams glitter in the dark near the Tannhäuser Gate. All those moments will be lost in time like tears in the rain. Time to die. Of the draft's dialogue, only "time to die" is said on screen; its stage directions aren't scored.](/images/blog/script-vs-screen/chart-blade-runner.svg)

Three words made it: "time to die." David Peoples rewrote Fancher's script and gave Batty a speech. Then [Rutger Hauer](https://en.wikipedia.org/wiki/Tears_in_rain_monologue) called the scripted speech opera talk, cut it down the night before they filmed, and added the line about tears in rain. It's one of the most quoted speeches in film.

https://www.youtube.com/watch?v=jvFYgELj2X0

I've reviewed 127 of these films on this site, and my favorites are full of these exceptions: _Jaws_, _The Truman Show_ and <a href="/reviews/alien/" target="_blank" rel="noopener"><em>Alien</em></a> all kept less than a third of their scripts, and I gave _Jaws_ and _The Truman Show_ five stars.

## The directors who can wrangle it

When going off script works, I suspect it takes a director who can hold a sprawling, improvised, constantly changing shoot together and still come out with a movie. Even they don't manage it every time.

_Jaws_ was written while it was shot. The mechanical shark kept breaking down ([American Cinematographer reported](https://theasc.com/article/on-location-with-jaws/) a week's delay during the shoot "while Bruce got a nose job"), and [Carl Gottlieb](https://www.finaldraft.com/blog/jaws-masterpiece-created-collaboration-deadline) would rewrite a scene the night before they shot it. Its most famous line isn't in [the script I have](https://imsdb.com/scripts/Jaws.html). [Gottlieb says](https://www.bostonmagazine.com/arts-entertainment/2015/08/14/9-amazing-jaws-facts/) Roy Scheider ad-libbed it on set. Who came up with it is disputed, but every version of the story has it coming from the set, not the page.

![Chief Brody backing away from the stern of the Orca, cigarette in his mouth, with the subtitle "You're gonna need a bigger boat."](/images/blog/script-vs-screen/jaws-bigger-boat.webp)
_Jaws. Frame from Universal Pictures' official clip._

On _Jaws_, Spielberg [called the shoot](https://theasc.com/article/on-location-with-jaws/) "a mathematician's dream and a filmmaker's horror," and came out with a classic. He doesn't every time. His films run from 7% of the script kept (_The Post_) to 96% (_War Horse_). Some of the ones that strayed furthest from the page are among his best, like _Saving Private Ryan_ (8% kept) and _Jaws_. Others, like _The BFG_ and _The Lost World: Jurassic Park_, are among his lowest rated.

https://www.youtube.com/watch?v=2DeOnb2DvdY

![Dot chart: the share of each film's script said word for word on screen, for six well-known directors I picked. Joel Coen (writes his own scripts), 19 films: median 73%, from Intolerable Cruelty at 27% to The Tragedy of Macbeth at 90%. Billy Wilder (writes his own scripts), 5 films: median 81%, from The Lost Weekend at 78% to The Private Life of Sherlock Holmes at 85%. Christopher Nolan (wrote 10 of these 11), 11 films: median 67%, from Interstellar at 9% (an early 2008 draft) to Dunkirk at 80%. Quentin Tarantino (writes his own scripts), 9 films: median 48%, from Django Unchained at 30% to Pulp Fiction at 74%. Martin Scorsese (mostly shoots other writers' scripts), 16 films: median 48%, from Raging Bull at 21% to Casino at 77%. Steven Spielberg (mostly shoots other writers' scripts), 21 films: median 37%, from The Post at 7% to War Horse at 96%. A dashed line marks all films, at 42%.](/images/blog/script-vs-screen/chart-directors-writers.svg)

The Coens and Billy Wilder stay close to the page almost every time: 17 of the Coens' 19 films keep more than 60% of their scripts. Spielberg's range is the widest of the six. I picked these six because they're well known. Among the 95 directors with five or more films in the study, the typical one keeps 47%; the Coens and Wilder are in the top ten, and Spielberg is 65th. Four of the six write their own scripts (Nolan wrote 10 of his 11 here, all but _Insomnia_). Across all 2,112 films, writer-directors keep 49% of their scripts and everyone else 37%. Tarantino is the exception, at the same 48% as Scorsese.

Christopher McQuarrie works the same way on the _Mission: Impossible_ films. On _Rogue Nation_ he told [Film Comment](https://www.filmcomment.com/interview-christopher-mcquarrie/), "I was constantly rewriting the script and trying to find the end of the movie," and it worked. Simon Pegg [described](https://ca.news.yahoo.com/mission-impossible-star-simon-pegg-210000097.html) the later films as "a fly by the seat of your pants way of working," and the last one, _The Final Reckoning_, didn't work for me.

## Where I land

When you hear that a movie was "found on set" or rewritten through the shoot, the odds are a little against it. What subtitles can't tell me is which way it runs: whether rewriting sinks films, or troubled productions both rewrite and turn out badly.

## How I counted

I didn't set out to study script rewrites. I run [Bechdel Script Test](https://bechdel.joekarlsson.com/), which checks 3,711 movies against the Bechdel test [by reading their scripts](/blog/bechdel-test-script-parser-works/) (as of November 2026), and the first thing anyone says about it is that the script isn't the movie. This was my way of checking. The words change a lot, but the verdict mostly doesn't: it holds for about 95% of the 1,699 films checked against [bechdeltest.com](https://bechdeltest.com/) readers who rated the released movies. The Bechdel results themselves are in their own post: [the movies fans rate highest fail the Bechdel test most](/blog/bechdel-test-movie-scripts/).

![How each film is scored, on one line from Blade Runner. The script has Pris say "I have some, but I have to find out where they are staying." The subtitles have "I have some, but I have to find them." Lined up word by word, in order, 8 of the script's 13 words are said; a word counts only if most of the film's subtitle versions have it. Blade Runner's whole script scores 19%.](/images/blog/script-vs-screen/diagram-counting.svg)

For each film I took the share of the script's dialogue words that turn up in the English subtitles in the same order. A reworded line counts as lost, so this measures exact wording, not plot. Subtitles shorten speech, so I listened to 100 lines my tool called cut or reworded, in the films themselves; about nine in ten were. Cheap films don't get sloppier subtitles here: the subtitle versions of better-rated films agree with each other slightly less, and on the 1,860 films whose versions agree 80% or more, the pattern is the same. Only dialogue counts, so cut action and description don't show up.

The limits: subtitles aren't a transcript, and "not in the script" means not in the draft I had. A single film's score depends on which version of its script is online: Judd Apatow's _Knocked Up_ kept 96% of its script and his _Funny People_ 11%, and the _Knocked Up_ script online is probably a transcript, so trust the patterns more than any one dot. I could date only 771 of the 2,112 scripts as shooting scripts or early drafts. _Interstellar_'s 9% is one of the undated ones, and it turns out to be Jonathan Nolan's 2008 draft, written when Spielberg was attached and rewritten before the shoot, so its score measures that rewrite rather than anything changed on set. Scripts online skew popular, American and recent. Ratings are IMDb's, as of November 2026. I couldn't find a good explanation for why war and sport movies sit at the bottom with action. The method and every check are in [METHODS.md](https://github.com/JoeKarlsson/bechdel-test/blob/main/docs/page-vs-screen/METHODS.md).

## The films in this post

<details>
<summary>Show all 17 films</summary>

| Film                      | Kept | IMDb | Year | My review                                                                                             |
| ------------------------- | ---: | ---: | ---: | ----------------------------------------------------------------------------------------------------- |
| Shrek                     |  97% |  7.9 | 2001 |                                                                                                       |
| The Princess Bride        |  97% |  8.0 | 1987 |                                                                                                       |
| Up                        |  96% |  8.3 | 2009 |                                                                                                       |
| The Dark Knight           |  77% |  9.1 | 2008 |                                                                                                       |
| The Shawshank Redemption  |  71% |  9.3 | 1994 |                                                                                                       |
| Taxi Driver               |  27% |  8.2 | 1976 |                                                                                                       |
| Jaws                      |  26% |  8.1 | 1975 | <a href="/reviews/jaws/" target="_blank" rel="noopener">5 stars</a>                                   |
| Alien                     |  22% |  8.4 | 1979 | <a href="/reviews/alien/" target="_blank" rel="noopener">4.5 stars</a>                                |
| Blade Runner              |  19% |  8.1 | 1982 |                                                                                                       |
| The Truman Show           |  19% |  8.2 | 1998 | <a href="/reviews/the-truman-show/" target="_blank" rel="noopener">5 stars</a>                        |
| Anchorman                 |  18% |  7.1 | 2004 | <a href="/reviews/anchorman-the-legend-of-ron-burgundy/" target="_blank" rel="noopener">4.5 stars</a> |
| Battlefield Earth         |  17% |  2.5 | 2000 |                                                                                                       |
| Step Brothers             |  15% |  6.9 | 2008 |                                                                                                       |
| Apocalypse Now            |  10% |  8.4 | 1979 |                                                                                                       |
| Interstellar (2008 draft) |   9% |  8.7 | 2014 | <a href="/reviews/interstellar/" target="_blank" rel="noopener">4.5 stars</a>                         |
| Inspector Gadget          |   7% |  4.2 | 1999 |                                                                                                       |
| Bridesmaids               |   6% |  6.8 | 2011 |                                                                                                       |

</details>

## Sources

<details>
<summary>Show all 13 sources</summary>

- American Cinematographer, ["On Location With Jaws"](https://theasc.com/article/on-location-with-jaws/), March 1975.
- Boston Magazine, [Carl Gottlieb interview](https://www.bostonmagazine.com/arts-entertainment/2015/08/14/9-amazing-jaws-facts/), 2015.
- Final Draft, ["Jaws: a masterpiece created by collaboration and deadline"](https://www.finaldraft.com/blog/jaws-masterpiece-created-collaboration-deadline), 2025.
- Harry Ransom Center, ["You talkin' to me?"](https://sites.utexas.edu/ransomcentermagazine/2016/10/13/you-talkin-to-me/), 2016.
- Wikipedia, [Battlefield Earth](<https://en.wikipedia.org/wiki/Battlefield_Earth_(film)>) and [Tears in rain monologue](https://en.wikipedia.org/wiki/Tears_in_rain_monologue), and the sources they cite.
- Rupert Everett, [_Red Carpets and Other Banana Skins_](https://openlibrary.org/works/OL4281847W) (Little, Brown, 2006), as quoted in Den of Geek, ["1999's Inspector Gadget"](https://www.denofgeek.com/movies/1999-s-inspector-gadget-and-its-hugely-underappreciated-gag/), 2017.
- Frame.io Insider, ["Edit First, Shoot Later"](https://blog.frame.io/2019/07/15/animation-editing/), 2019; A.V. Club, [Pete Docter interview](https://www.avclub.com/pete-docter-1798216800), 2009; TV Tech, ["The making of The Bad Guys"](https://www.tvtechnology.com/news/the-making-of-dreamworks-animations-the-bad-guys), 2022; Variety, [Ron Clements on Robin Williams](https://www.yahoo.com/entertainment/aladdin-director-remembers-robin-williams-175618298.html), 2021.
- Film Comment, [Christopher McQuarrie interview](https://www.filmcomment.com/interview-christopher-mcquarrie/), 2015; Variety, [Simon Pegg on the Mission: Impossible scripts](https://ca.news.yahoo.com/mission-impossible-star-simon-pegg-210000097.html), 2023.
- DGA Quarterly, ["Apatow & Friends"](https://www.dga.org/craft/dgaq/issues/0902-summer-2009/apatow-and-friends), 2009; Paste, [Adam McKay interview](https://www.pastemagazine.com/comedy/catching-up-with-adam-mckay), 2013; CinemaBlend, [Paul Feig interview](https://www.cinemablend.com/new/Exclusive-Interview-Bridesmaids-Director-Paul-Feig-24650.html), 2011.
- David McRaney, ["Survivorship Bias"](https://youarenotsosmart.com/2013/05/23/survivorship-bias/), 2013.

</details>
