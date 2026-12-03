---
title: "I ran 3,711 movie scripts through the Bechdel test. Fans' favorite movies fail it. Critics' don't."
shareTitle: "I ran 3,711 movie scripts through the Bechdel test. Fans' favorites fail it"
seoTitle: 'Bechdel test results for 3,711 movie scripts'
date: 2026-11-28T12:57:56Z
slug: 'bechdel-test-movie-scripts'
description: "Bechdel test results for 3,711 movie scripts: the films IMDb fans rate highest fail more often, and critics' favorites don't. By genre, decade and director."
categories: ['Web Dev']
tags: ['bechdel', 'digital-humanities', 'data-analysis', 'film', 'screenplays']
tldr: "Of 3,711 movie scripts I checked in November 2026, the films fans rate highest fail the Bechdel test (two women, talking to each other, about something other than a man) more often than the films fans rate lowest. Critics' favorites don't. Part of it is genre: the fan canon leans on war and crime films from the 1970s to the 2000s. Part of it is how fans rate: on the same films, the ones fans like more than critics do pass least. Films directed by women pass far more often, but there are too few to move the list. The gap between fans' top and bottom films closed in the 2010s."
heroImage: '/images/blog/bechdel-test-movie-scripts/thumb-b87e8f15.webp'
heroAlt: 'Teenage girls sitting in a circle on a lawn, talking with each other'
heroVideo: '/images/blog/bechdel-test-movie-scripts/archival-a9b07147.mp4'
faq:
  - question: 'How many movies pass the Bechdel test?'
    answer: "About half to 60%, depending on who's counting. My parser passes 62% of 3,711 screenplays. bechdeltest.com's readers pass 53% of the 2,314 of those films they've rated, and 57.5% of the 11,032 films on their site. A 2023 study of the 1,200 top-grossing films from 1980 to 2019 found 49.6%."
  - question: 'Do good movies fail the Bechdel test?'
    answer: "Movies fans rate highly do. Among films rated 8 or higher on IMDb, 41% pass by bechdeltest.com readers' verdicts, against 61% of films rated under 6. On bechdeltest.com's own list of the IMDb Top 250, 34% pass. TMDB and Letterboxd ratings show the same slope. Critics' favorites don't: films scoring 80 or more on Metacritic pass 55%, against 47% of films under 50."
  - question: "Why do IMDb's top-rated movies fail the Bechdel test?"
    answer: "Two reasons show up in the data. Genre: IMDb's top-rated films lean on war, crime and westerns, and matching lower-rated films to that genre mix explains about 10 points of a 16-point gap. And how fans rate: among films where IMDb voters and Metacritic critics disagree, the ones fans like more pass 44% of the time and the ones critics like more pass 59%, a gap genre doesn't explain."
  - question: 'Do films directed by women pass the Bechdel test more often?'
    answer: "Yes. In 3,711 scripts, films with a woman credited as director pass 86% of the time by bechdeltest.com readers' verdicts, against 50% for films directed only by men. Women also get 53% of the spoken words in films women direct, against 24% in films men direct."
  - question: 'Does the Bechdel test measure whether a movie is good?'
    answer: 'No. It only asks whether two women talk to each other about something other than a man. Moonlight and Fargo both fail it, and both are among the best-reviewed films of their years. Across thousands of films, it shows who gets to talk on screen, not which films are good.'
  - question: 'Has the Bechdel test pass rate gone up over time?'
    answer: "Yes. By bechdeltest.com readers' verdicts on 3,711 scripts, the pass rate climbed from 36% for films of the 1970s to 63% for the 2020s, and women's share of the dialogue rose from about a quarter in the 1980s through the 2000s to 37% in the 2020s."
---

Among the films IMDb voters rate 8 or higher, 41% pass the Bechdel test. Among the films they rate under 6, 61% do. Critics' favorites go the other way. I ran the scripts through my own parser and checked every verdict against the people who rate films by hand on [bechdeltest.com](https://bechdeltest.com/).

I've always wanted to point what I do as a software engineer at my other love, which is film. My sister Laurel and I built [Bechdel Script Test](https://bechdel.joekarlsson.com/) in [2015](/blog/bechdel-test-script-parser-works/), and I rebuilt it in 2026: it reads a screenplay and checks the test's [three rules](https://dykestowatchoutfor.com/the-rule/ 'cite: Alison Bechdel, Dykes to Watch Out For, 1985'), two women, who talk to each other, about something other than a man. I'm the first to admit a computer is a clumsy way to read something as subjective as the Bechdel test. I hand-checked a lot of these results, and it's hard. I still think it's worth using what technology lets us do to look at art in new ways, especially around gender, both in front of the camera and behind it.

![Dot chart: the share of films that pass the Bechdel test by bechdeltest.com readers' verdicts, for the films each rating site rates lowest and highest. IMDb (fans, 2,313 films): 61% of films rated under 6, 41% of films rated 8+. TMDB (fans, 2,256 films): 59% of films rated under 6, 47% of films rated 7.6+. Letterboxd (fans, only the 174 films I've reviewed, drawn dashed): 65% of films rated under 3.3, 43% of films rated 4.0+. Metacritic (critics, 2,260 films): 47% of films rated under 50, 55% of films rated 80+. Rotten Tomatoes (critics, 2,257 films): 49% of films rated under 40%, 55% of films rated 90%+.](/images/blog/bechdel-test-movie-scripts/chart-five-sources.svg)

## How many movies pass the Bechdel test

By the script, 62% of the films pass. By the readers, who've rated 2,314 of them, 53% do, which is about where everyone else lands.[^benchmarks]

My parser is more generous than people are. Readers judge whether a real conversation happened between two named women;[^readers] my parser counts any exchange it can find between two women's characters. So I give both numbers where they differ, and when I quote one, it's the readers'.

## Fans' favorites fail most

Every fan rating site I could check slopes the same way. bechdeltest.com keeps its own list of the [IMDb Top 250](https://bechdeltest.com/top250/ 'cite: bechdeltest.com, Movies in the IMDb Top 250, August 2026'), and only a third of it passes, 84 of 246 films. TMDB's users and Letterboxd's show the same slope, though my Letterboxd numbers only cover films I've reviewed.

The gap was widest for films from the 1980s and had closed by the 2010s.

The films I review fail more often than most. By the readers' verdicts, 46% of the 174 films I've reviewed pass, against 53% across all the films, and my stars barely sort them: my 4.5- and 5-star films pass about as often as my 3-star ones. Each title below links to my review, and each score, how many of the test's three rules the film passes, to the film's page on Bechdel Script Test and on bechdeltest.com.

| Film                                                  | My rating |                                                              Parser |                                                   Readers |
| ----------------------------------------------------- | --------: | ------------------------------------------------------------------: | --------------------------------------------------------: |
| [Fargo](/reviews/fargo-1/) (1996)                     |     ★★★★★ |            [1/3](https://bechdel.joekarlsson.com/films/fargo-1996/) |           [2/3](https://bechdeltest.com/view/1852/fargo/) |
| [Moonlight](/reviews/moonlight-2016/) (2016)          |     ★★★★★ |        [1/3](https://bechdel.joekarlsson.com/films/moonlight-2016/) |       [1/3](https://bechdeltest.com/view/7421/moonlight/) |
| [The Shining](/reviews/the-shining/) (1980)           |     ★★★★★ |      [1/3](https://bechdel.joekarlsson.com/films/the-shining-1980/) |      [2/3](https://bechdeltest.com/view/930/the_shining/) |
| [Citizen Kane](/reviews/citizen-kane/) (1941)         |     ★★★★★ |     [2/3](https://bechdel.joekarlsson.com/films/citizen-kane-1941/) |    [1/3](https://bechdeltest.com/view/1266/citizen_kane/) |
| [Toy Story 2](/reviews/toy-story-2/) (1999)           |     ★★★★★ |      [1/3](https://bechdel.joekarlsson.com/films/toy-story-2-1999/) |       [1/3](https://bechdeltest.com/view/88/toy_story_2/) |
| [Michael Clayton](/reviews/michael-clayton-2/) (2007) |     ★★★★★ |  [2/3](https://bechdel.joekarlsson.com/films/michael-clayton-2007/) | [2/3](https://bechdeltest.com/view/1889/michael_clayton/) |
| [The Big Lebowski](/reviews/the-big-lebowski/) (1998) |     ★★★★½ | [1/3](https://bechdel.joekarlsson.com/films/the-big-lebowski-1998/) | [1/3](https://bechdeltest.com/view/505/the_big_lebowski/) |

I'm from Minnesota, so of course I think _Fargo_ is a perfect movie. It also fails. Marge Gunderson has more lines than anyone else in the script, 214 of them, and every time she talks with another woman, it's about a man: she questions two sex workers about the guys they were with. That's why the readers give it 2 of 3.

![Frances McDormand as Marge Gunderson, alone in a snowy wood in her police parka and fur hat, aiming her revolver.](/images/reviews/fargo-1/backdrop.webp)

_Marge Gunderson in Fargo (1996): the lead, and every talk with another woman is about a man._

That's the kind of film the test is good at catching. _Fargo_ is built around a woman, and my parser still finds 23 conversations between men in the script and none between two women.

![Waiting Skeleton meme: a skeleton slumped on a park bench, captioned "Marge Gunderson waiting for another woman to talk to".](/images/blog/bechdel-test-movie-scripts/meme-waiting-skeleton.webp)

## Where the top films fail

A film can fail at any of the test's three rules, and the top-rated films fail at every one of them more often. The biggest jump is the first rule: films rated 8 or higher are almost three times as likely to have fewer than two named women in them at all.

![Stacked bar chart: which Bechdel test rule films fail on, by IMDb rating, by bechdeltest.com readers' verdicts. Under 6 (248 films): fewer than two named women 5%, women don't talk to each other 25%, they only talk about a man 8%, passes 61%. 6 to 7 (813 films): fewer than two named women 8%, women don't talk to each other 26%, they only talk about a man 13%, passes 53%. 7 to 8 (1031 films): fewer than two named women 7%, women don't talk to each other 28%, they only talk about a man 13%, passes 52%. 8+ (221 films): fewer than two named women 14%, women don't talk to each other 31%, they only talk about a man 14%, passes 41%. IMDb Top 250 (246 films): fewer than two named women 18%, women don't talk to each other 35%, they only talk about a man 13%, passes 34%. The last row is bechdeltest.com's own list of the IMDb Top 250, as of August 2026.](/images/blog/bechdel-test-movie-scripts/chart-failure-stages.svg)

![A train blowing up in the desert in Lawrence of Arabia.](/images/blog/bechdel-test-movie-scripts/lawrence-of-arabia-trailer.webp 'margin: Lawrence of Arabia (1962), from the trailer. Public domain, Wikimedia Commons')

Some of IMDb's most beloved films don't give a woman a single line, at least in the scripts I have: [12 Angry Men](https://bechdel.joekarlsson.com/films/12-angry-men-1957/), [Lawrence of Arabia](https://bechdel.joekarlsson.com/films/lawrence-of-arabia-1962/), [Paths of Glory](https://bechdel.joekarlsson.com/films/paths-of-glory-1957/), [The Great Escape](https://bechdel.joekarlsson.com/films/the-great-escape-1963/), [Dr. Strangelove](https://bechdel.joekarlsson.com/films/dr-strangelove-or-how-i-learned-to-stop-worrying-and-love-the-bomb-1964/), [The Bridge on the River Kwai](https://bechdel.joekarlsson.com/films/the-bridge-on-the-river-kwai-1957/), [Platoon](https://bechdel.joekarlsson.com/films/platoon-1986/), [The Thing](https://bechdel.joekarlsson.com/films/the-thing-1982/) and [The Revenant](https://bechdel.joekarlsson.com/films/the-revenant-2016/). They're war movies, prison-camp movies and men-on-a-mission movies, and they're the backbone of a lot of "greatest films" lists.

![A 1957 newspaper ad for 12 Angry Men: Henry Fonda's face in front of a row of eleven more men's faces, over the line "Watch them... and hold your breath!"](/images/blog/bechdel-test-movie-scripts/12-angry-men-1957-ad.webp)

_A 1957 newspaper ad for 12 Angry Men, from The New Leader. [Public domain, Wikimedia Commons](https://commons.wikimedia.org/wiki/File:12_Angry_Men_in_The_New_Leader.jpg)._

The yes-or-no verdict hides how big the difference is. Count who gets the most lines, or how many words women get, and the fans' favorites fall away from everyone else, while the critics' favorites barely move. A woman has the most lines in about a third of the films IMDb voters rate under 6, and in one in eight of the films they rate 8 or higher.

![Slope chart, two panels, from each site's lowest-rated films to its highest-rated (IMDb: under 6, 6 to 7, 7 to 8, 8 and up; Metacritic: under 50, 50 to 65, 65 to 80, 80 and up). A woman has the most lines: IMDb 34%, 29%, 22%, 12%; Metacritic 27%, 27%, 26%, 25%. Women's share of the words: IMDb 30%, 26%, 24%, 17%; Metacritic 26%, 26%, 24%, 26%.](/images/blog/bechdel-test-movie-scripts/chart-who-talks.svg)

In the average script, women are 32% of the speaking characters, a little under the 34.6% USC Annenberg counted on screen in the [100 top-grossing films of 2022](https://annenberg.usc.edu/sites/default/files/2023/08/17/1600pop.pdf 'cite: Smith et al., Inequality in 1,600 Popular Films, USC Annenberg Inclusion Initiative, August 2023'). In the films fans rate highest, it's closer to a quarter, and the longest stretch with no woman speaking runs 12% of the dialogue, against 7% in the films fans rate lowest.

## Critics vs fans

Stephen Follows [found in 2014](https://stephenfollows.com/how-good-are-movies-passing-bechdel-test/ 'cite: Stephen Follows, April 2014 | quote: By all four measures, films that fail the Bechdel Test score higher than those that pass.') that films that fail the test score higher than films that pass, across four rating measures that included critics' scores. On critics, my data disagrees with him. By the readers' verdicts, films that score 80 or more on Metacritic pass 55% of the time, against 47% of the films critics score under 50, and Rotten Tomatoes critics land the same way. My parser is flatter, but it shows no fan-sized drop either.

Brian Keegan found the same split in 2014, in a replication FiveThirtyEight [wrote up](https://web.archive.org/web/20231206042442/https://fivethirtyeight.com/features/the-bechdel-test-checking-our-work/ 'cite: Walt Hickey, FiveThirtyEight, April 8, 2014 (archived) | quote: 1.8 more Metacritic points by professional reviewers and 0.12 fewer stars by IMDb reviewers'): passing films had about 1.8 more Metacritic points and a little less on IMDb. So Follows and FiveThirtyEight weren't contradicting each other: fans and critics reward different films.

![Dorothy Comingore smiling at a desk under a sign that reads Silence, in Citizen Kane.](/images/blog/bechdel-test-movie-scripts/citizen-kane-dorothy-comingore.webp 'margin: Dorothy Comingore in Citizen Kane (1941), from the trailer. Public domain, Wikimedia Commons')

At the top, the two lists look alike. Three of IMDb's ten highest-rated films pass, and three of Metacritic's (ties broken by vote count). The critics' top ten is mostly black-and-white classics like [Citizen Kane](https://bechdel.joekarlsson.com/films/citizen-kane-1941/) and Casablanca, and old films fail on every list. The split shows up as the lists get longer: of each site's 250 highest-rated films that readers have rated, 42% of IMDb's pass and 55% of Metacritic's.

![IMDb's ten highest-rated films as posters marked pass or fail by bechdeltest.com readers: The Shawshank Redemption fails, The Godfather fails, The Dark Knight passes, The Return of the King fails, Schindler's List passes, The Godfather Part II fails, 12 Angry Men fails, The Fellowship of the Ring fails, Inception passes, Fight Club fails.](/images/blog/bechdel-test-movie-scripts/top-10-imdb.webp "IMDb's top 10 · fans")
![Metacritic's ten highest-rated films as posters marked pass or fail by bechdeltest.com readers: The Godfather fails, Casablanca fails, Rear Window passes, Citizen Kane fails, Vertigo fails, Boyhood passes, Lawrence of Arabia fails, Sweet Smell of Success fails, Moonlight fails, Singin' in the Rain passes.](/images/blog/bechdel-test-movie-scripts/top-10-metacritic.webp "Metacritic's top 10 · critics")
_Posters from TMDB. Pass or fail by bechdeltest.com readers' verdicts._

## Genre

Genre explains most of why IMDb's top films fail more than its bottom ones: about 10 points of the 16-point gap between films rated 8 or higher and films rated under 6.5, a wider low band than the intro's under-6 so each group has enough films. The era, the director and the writer explain 2 or 3 points each.

Fans put war, crime and westerns at the top far more than critics do (30% of IMDb's 8+ films, 24% of Metacritic's 80+), and they rarely give an 8 to horror or romance, the two genres that pass most. Browse any of them on Bechdel Script Test: [war](https://bechdel.joekarlsson.com/genres/war/), [crime](https://bechdel.joekarlsson.com/genres/crime/), [horror](https://bechdel.joekarlsson.com/genres/horror/), [romance](https://bechdel.joekarlsson.com/genres/romance/) or [every genre's pass rate](https://bechdel.joekarlsson.com/genres/).

Genre isn't all of it. In most genres the top-rated films still fail more: dramas, comedies and romances rated 8 or higher all pass far less than the rest of their genre. Action and thrillers go the other way, and the top cells are small (19 romances, 36 action films), so every cell shows how many films it holds.

![Heatmap: share of films that pass the Bechdel test by bechdeltest.com readers' verdicts, by genre and IMDb rating. War: Under 6 too few films, 6 to 7 too few films, 7 to 8 45% of 22, 8+ 13% of 15. Crime: Under 6 48% of 31, 6 to 7 39% of 153, 7 to 8 37% of 199, 8+ 33% of 46. Action: Under 6 47% of 91, 6 to 7 34% of 224, 7 to 8 35% of 204, 8+ 58% of 36. Drama: Under 6 61% of 85, 6 to 7 59% of 389, 7 to 8 54% of 684, 8+ 38% of 150. Thriller: Under 6 74% of 50, 6 to 7 48% of 170, 7 to 8 36% of 159, 8+ 48% of 29. Comedy: Under 6 61% of 82, 6 to 7 57% of 329, 7 to 8 61% of 332, 8+ 32% of 38. Romance: Under 6 65% of 26, 6 to 7 62% of 125, 7 to 8 74% of 171, 8+ 32% of 19. Horror: Under 6 78% of 81, 6 to 7 76% of 131, 7 to 8 64% of 86, 8+ too few films.](/images/blog/bechdel-test-movie-scripts/chart-genre-heatmap.svg)

Genre explains which films fans put at the top. It doesn't explain the rest.

## How fans rate

Plot every film by its Metascore and its IMDb rating, and the films above the diagonal are the ones fans like more than critics do. I split the films into quarters by that gap. The quarter fans like most over critics, films like [The Prestige](https://bechdel.joekarlsson.com/films/the-prestige-2006/), [Fight Club](https://bechdel.joekarlsson.com/films/fight-club-1999/), [Se7en](https://bechdel.joekarlsson.com/films/seven-1995/), [Gladiator](https://bechdel.joekarlsson.com/films/gladiator-2000/), [Joker](https://bechdel.joekarlsson.com/films/joker-2019/) and [The Green Mile](https://bechdel.joekarlsson.com/films/the-green-mile-1999/), passes 44% of the time. The quarter critics like most over fans, like [The Godfather](https://bechdel.joekarlsson.com/films/the-godfather-1972/), [Schindler's List](https://bechdel.joekarlsson.com/films/schindler-s-list-1994/), [GoodFellas](https://bechdel.joekarlsson.com/films/goodfellas-1990/), [The Truman Show](https://bechdel.joekarlsson.com/films/the-truman-show-1998/), [WALL·E](https://bechdel.joekarlsson.com/films/wall-e-2008/) and [No Country for Old Men](https://bechdel.joekarlsson.com/films/no-country-for-old-men-2007/), passes 59%.

Fight Club isn't the typical film in that first group, though. The typical one is closer to [Armageddon](https://bechdel.joekarlsson.com/films/armageddon-1998/), a 6.7 on IMDb and a 42 on Metacritic. Most of the films fans like more are films critics didn't like at all, which makes this look like the critics' split from the last section counted twice. Sorting by Metascore first rules that out. Inside every band, the third of films fans like most over critics passes less than the third critics like most: 43% against 59% under 50, 45% against 62% from 50 to 65, 48% against 62% from 65 to 80, and 50% against 59% at 80 and up.

![Scatter chart of 2,260 films: Metascore across, IMDb rating up, each dot colored by whether bechdeltest.com readers say it passes the Bechdel test (1,187 pass). A diagonal marks where fans and critics agree. Two more lines mark the post's groups: the 536 films fans rate furthest above critics pass 44% of the time, the 563 films critics rate furthest above fans pass 59%. Named: Fight Club and The Prestige above the line, WALL·E and Parasite below it.](/images/blog/bechdel-test-movie-scripts/chart-fans-vs-critics.svg)

_Hover or tap a dot to see the film. Every film's verdict is also on [Bechdel Script Test's film list](https://bechdel.joekarlsson.com/films/)._

This one isn't genre. The films fans like more aren't heavier on war and crime than the ones critics like more, and inside dramas with no war or crime in them the gap holds, 48% against 63%. It also hasn't closed. Among films from 2010 on, the ones fans like more pass 47% of the time and the ones critics like more pass 66%.

Men do most of the rating on IMDb. When IMDb still showed who voted, its page for [12 Angry Men](https://web.archive.org/web/20220912113448/https://www.imdb.com/title/tt0050083/ratings/ 'cite: IMDb, 12 Angry Men user ratings, archived September 12, 2022') said 86% of the voters who gave a gender were men, and 82% of the voters who gave an age were 18 to 44.

![Pictogram: who rated 12 Angry Men on IMDb, from IMDb's ratings page archived on September 12, 2022. Of voters who gave a gender, 451,336 were men and 76,496 women, 86% men, drawn as 17 of 20 figures. By age: Under 18 0%, 18 to 29 23%, 30 to 44 60%, 45 and over 17%.](/images/blog/bechdel-test-movie-scripts/chart-imdb-voters.svg)

It's the same across the site. When FiveThirtyEight counted in March 2018, [97 of the 4,377 films](https://web.archive.org/web/20240310132555/https://fivethirtyeight.com/features/what-if-online-movie-ratings-werent-based-almost-entirely-on-what-men-think/ 'cite: Walt Hickey, FiveThirtyEight, March 6, 2018 (archived)') eligible for IMDb's Top 250 had more ratings from women than from men. A [2024 study of 383 million IMDb ratings](https://doi.org/10.1002/smj.3575 'cite: Stroube and Waguespack, Strategic Management Journal, 2024') found men rate films with a woman in the lead lower than films with a man in the lead, and women's ratings depend far less on the lead's gender. IMDb has since [removed the age and gender breakdowns](https://help.imdb.com/article/imdb/track-movies-tv/ratings-faq/G67Y87TFYYP6TWAV).

But critics are mostly men too. USC Annenberg found that [men wrote 78% of the reviews](https://today.usc.edu/usc-study-finds-film-critics-like-filmmakers-are-largely-white-and-male/ "cite: USC Annenberg Inclusion Initiative, Critic's Choice?, June 2018") of 2017's top 100 films on Rotten Tomatoes. So who rates doesn't explain it on its own. I suspect it's why they're rating. A critic is paid to watch whatever comes out that week, including the films fans skip. A fan rates the movies they chose to see and loved enough to log, and I'd guess a crowd of mostly young men keeps choosing stories about men.

![Jim Halpert Pointing to Whiteboard meme: Jim points at a whiteboard reading "Film critics are mostly men too", then looks at the camera beside the same words.](/images/blog/bechdel-test-movie-scripts/meme-jim-whiteboard.webp)

## Women directors and writers

Who directs changes whether a single film passes. With a woman credited as director, 86% of films pass, against 50% of films directed only by men, and women get about half the words in the films women direct against a quarter in the films men direct. You can look up [every director's pass rate](https://bechdel.joekarlsson.com/directors/) on Bechdel Script Test.

A woman anywhere in the writing credits does the same: 73% pass, against 46% without one. The Pudding found the same direction in 2017, with [all-male writing teams failing about half the time](https://pudding.cool/2017/03/bechdel/ "cite: The Pudding, Hollywood's Gender Divide and its Effect on Films, March 2017").

It barely moves the fans' list, though, because there are so few of those films. Women directed 4 of the 245 scripts I have that IMDb rates 8 or higher. They still direct few big films: 13% of 2025's 250 top-grossing films, by the [Celluloid Ceiling report](https://womenintvfilm.sdsu.edu/wp-content/uploads/2025/12/2025-Celluloid-Ceiling-Report.pdf 'cite: Martha Lauzen, The Celluloid Ceiling, 2026 edition').[^money]

## The gap closed in the 2010s

For the decade-by-decade cut I compared 8+ films with everything under 6.5, so each decade has enough films ([pass rates by decade](https://bechdel.joekarlsson.com/decades/) are on Bechdel Script Test):

| Released |  Rated 8+ pass | Rated under 6.5 pass |
| -------- | -------------: | -------------------: |
| 1980s    | 24% (21 films) |       63% (52 films) |
| 1990s    | 33% (42 films) |       51% (91 films) |
| 2000s    | 33% (45 films) |      52% (170 films) |
| 2010s    | 63% (43 films) |      56% (193 films) |

By the 2010s the gap between IMDb's top and bottom films is gone. Only 43 films from that decade reach an 8, so their 63% could be off by about 14 points either way, but there's no sign of the 1980s gap. That gap is shaky too: its 24% is 21 films and could be off by about 18 points, though even then it's far below the 63%. I left out the 1970s and 2020s because one side is too thin to compare, 9 films under 6.5 in the 1970s and 11 at 8 or higher in the 2020s.

Pass rates climbed across the board too, from 36% for films of the 1970s to 63% for the 2020s. That disagrees with Duke's finding that the pass rate had been [flat near 50% since the mid-1990s](https://web.archive.org/web/20190202152340/https://researchblog.duke.edu/2017/08/04/sizing-up-hollywoods-gender-gap/ 'cite: Duke Research Blog, August 2017, archived February 2019'), and agrees with Appel and Gnambs, who found it rising through the 2010s, though my scripts aren't the same sample as either.

What women get to say moved later. Their share of the words sat at about a quarter from the 1980s through the 2000s, then rose to 37% in the 2020s. Some of that is more women directing, 21% of my 2020s scripts against 1% in the 1970s. More of it is the men's films changing: in films men directed, women's share of the words went from 23% in the 2000s to 30% in the 2020s.

![Line chart by release decade, 1970s to 2020s. Pass rate, my parser: 46%, 57%, 59%, 62%, 66%, 76%. Pass rate, readers: 36%, 45%, 49%, 50%, 59%, 63%. Women's share of words: 19%, 25%, 24%, 24%, 28%, 37%. Scripts per decade: 1970s 189, 1980s 481, 1990s 721, 2000s 821, 2010s 888, 2020s 375.](/images/blog/bechdel-test-movie-scripts/chart-decades.svg)

Take the 2020s with some salt. The scripts that go online from recent years lean toward awards-season releases, and the Celluloid Ceiling's 13% for women directors is well under my 21%.

![Stonks meme: the suited "Meme Man" in front of a rising stock chart, captioned "Women's share of the dialogue: 24% for three decades" and "2020s: 37%".](/images/blog/bechdel-test-movie-scripts/meme-stonks.webp)

## Parasite, a fans' favorite that passes

I liked [Parasite](/reviews/parasite-2019/)'s themes of climate change and the wealth gap, and it's what a fans' favorite looks like after the gap closed: an 8.5 on IMDb, and a [pass by my parser](https://bechdel.joekarlsson.com/films/parasite-2019/) and by the readers, though they mark it disputed. Women speak 46% of its words, and its script has 40 conversations between women against 39 between men. The passing scenes are about money. The mother, Chung-sook, argues with the pizza shop owner who wants to dock her family's pay for badly folded boxes. In the script she says, "Still, you can't cut ten percent from my pay."

![Chung-sook walks beside the young pizza shop owner in an alley, with a subtitle asking whether the shop is docking 10% of the family's pay](/images/blog/bechdel-test-movie-scripts/parasite-docking-pay.webp)

_Parasite (2019), from the opening Universal Pictures posted on [YouTube](https://www.youtube.com/watch?v=ZNFdGfouBh0). On screen, the line became a question._

## Where I land

Film has been dominated by male directors for a hundred years, and a lot of those men told amazing stories that resonate with me as a cis white man. Some of the films that fail tell stories nobody else was telling. [Moonlight](/reviews/moonlight-2016/), one of the most important films of my life, shows a queer Black experience of masculinity, and it [fails by my parser](https://bechdel.joekarlsson.com/films/moonlight-2016/). I'm not surprised, and it doesn't make _Moonlight_ bad.

The test isn't a judgment call on any one movie. As I put it in a [2020 talk](https://www.youtube.com/watch?v=7az78FYgwx4&t=223s 'cite: Joe Karlsson, Bechdel.io, DevFest Wisconsin, October 2020 | quote: this is a lens for us to view film'), it's "a lens for us to view film," and "not a dictation of its quality." What it shows, across thousands of films, is who gets to be on screen, what they're given to do, and what they're allowed to talk about.

What I want to know next is whether the all-time list changes. Fans' favorites from the 2010s pass at least as often as the rest. But the canon people hand you, IMDb's Top 250 and the movies you have to see, is still mostly war and crime from the 1970s to the 2000s, and new films have to push those off the list. And genre was only part of it. On the same films, fans and critics split further apart in the 2010s, not closer, and I don't know why yet.

## How I counted

The parser splits a screenplay into scenes and speakers, matches each character to the cast list to get their gender, and checks the three rules scene by scene. The details are in the [2015 post](/blog/bechdel-test-script-parser-works/), on the [project page](/work/bechdel-script-test/) and in [my 2020 talk](/talks/bechdel-io-how-we-used-javascript-to-help-make-film-more-inclusive/), and the site's [Oscar case study](https://bechdel.joekarlsson.com/case-study/) walks through how a verdict gets made:

https://www.youtube.com/watch?v=7az78FYgwx4

Women's share of the words counts the dialogue of characters the parser could gender. "Most lines" means the character with the most lines of dialogue in the script.

The readers' verdicts are bechdeltest.com ratings for 2,314 of the films. IMDb, Metacritic and Rotten Tomatoes scores come from OMDb, TMDB scores from TMDB for films with 200 or more votes, vote counts from IMDb, and director and writer credits from TMDB. Letterboxd blocks AI crawlers in its robots.txt (as of November 2026), so the Letterboxd numbers only cover the 174 films I've reviewed that have a reader verdict, using the average I already store with each review: 43% of the ones Letterboxd rates 4 or higher pass, against 65% of the 20 it rates under 3.3.

My parser and the readers agree on 77% of films. Of the rest, my parser passes 371 films the readers fail and fails 151 they pass. Some of those are scenes that aren't in the script I have: [Jaws](https://bechdel.joekarlsson.com/films/jaws-1975/) and [Interstellar](https://bechdel.joekarlsson.com/films/interstellar-2014/) pass with readers and fail by the script. (I reviewed both: [Jaws](/reviews/jaws/) and [Interstellar](/reviews/interstellar/).) Films change a lot between the page and the screen: the median film keeps [42% of its script word for word](/blog/script-vs-screen/).

The genre breakdown is a simple reweighting: I matched the lower-rated films to the 8+ films' mix of genre, era, director and writer, one at a time. The fans-versus-critics split uses the IMDb rating times ten minus the Metascore, with the quarter boundaries at minus 4 and plus 14. Small groups carry wide margins; the war and sports genres are about 45 films each. The scripts online skew toward famous films, some are drafts, and matching characters to the cast list misses some of them. The data and code are on [GitHub](https://github.com/JoeKarlsson/bechdel-test) with a [DOI on Zenodo](https://doi.org/10.5281/zenodo.24451276).

Look up your favorite film on [Bechdel Script Test](https://bechdel.joekarlsson.com/films/), or start with [the numbers behind this post](https://bechdel.joekarlsson.com/numbers/), and see where it lands.

[^benchmarks]: bechdeltest.com's whole list of [11,032 films](https://bechdeltest.com/statistics/ 'cite: bechdeltest.com statistics, November 2026') passes 57.5%, and a study of the [1,200 top-grossing films from 1980 to 2019](https://doi.org/10.1037/ppm0000436 'cite: Appel and Gnambs, Psychology of Popular Media, 2023') found 49.6%. The reverse test, two men talking to each other about something other than a woman, is barely a test at all: 96% of my scripts pass it, and Appel and Gnambs found 95%.

[^readers]: bechdeltest.com lists the rules as "At least two [named] women in it", "Who talk to each other" and "About something besides a man". The bracketed "named" is part of why readers fail more films than my parser does.

[^money]: Films that pass are cheaper, too. By the readers' verdicts, the median passing film had a $23 million budget against $30 million for the median failing film, and grossed 3.2 times its budget against 2.8 times. FiveThirtyEight [found the same thing in 2014](https://web.archive.org/web/20240103075705/https://fivethirtyeight.com/features/the-dollar-and-cents-case-against-hollywoods-exclusion-of-women/ 'cite: Walt Hickey, FiveThirtyEight, April 2014 (archived)'), and Brian Keegan's [replication](https://nbviewer.org/github/brianckeegan/Bechdel/blob/master/Bechdel_test.ipynb 'cite: Brian Keegan, 2014') found the return gap goes away once you control for budget. I didn't, so all my numbers show is that passing films are cheaper.
