---
type: article
title: Freising’s “Corona Rebels” and the AfD
date: 2020-11-27
summary: Who is behind the Telegram group “Corona-Rebellen Freising”? An analysis of the public chat data from November 2020.
draft: true
---

By now, most people in Germany will have heard of the so-called Querdenker (“lateral thinkers”) movement. They probably know it mainly from demonstrations that are ostensibly about criticising the coronavirus measures, but in practice often turn out to be a muddled mix of absurd conspiracy theories and right-wing slogans.

The other side of this phenomenon can be seen online. Groups of this kind are especially prominent on the (partly) anonymous chat platform Telegram, where they are used to organise events, but also to exchange ideological views.

The example that has drawn the most media attention is probably the Telegram group run by Attila Hildmann, which has now even become a case for the Verfassungsschutz, Germany’s domestic intelligence service.

But there are now also plenty of smaller groups, often regional ones, which are no less absurd and, in terms of the content shared there, no less repulsive.

The district of Freising in Bavaria has had such a group since May 2020. To find out a bit more about this “community”, I used all the concentrated wisdom of five semesters of computer science to analyse the group’s data.

## First things first

At the time of writing, all the data used here can be viewed publicly at [t.me/coronarebellenfreising](https://t.me/coronarebellenfreising). Telegram itself offers chat histories in a machine-readable format, so no private data is being published. The participants must be aware that they are interacting in a public group.

The exported data sets I used can be viewed here: [github.com/firlus/corona-rebellen-freising](https://github.com/firlus/corona-rebellen-freising)

## The members

The group currently has between 120 and 130 members. Many of them take advantage of the fact that Telegram does not force users to display a username, a phone number or a real name.

Among the members identifiable by name is Johannes Huber, a member of the Bundestag for the AfD. Other names known from local politics in Freising as AfD members are represented as well.

In itself, this information is not very interesting. Johannes Huber could just as well be a member merely to observe the chat group. Criticising him for that alone would be a double standard, since I (unfortunately) had to join the group myself to export the data.

## The content

It would be wrong to conceal that the Corona-Rebellen also include members who are simply venting their frustration about certain coronavirus rules. Unfortunately, that is only one end of the spectrum of content to be found there.

It already becomes apparent here that the local AfD politicians involved are more than just silent observers.

The original content of the individual messages can be found here under the corresponding ID: [github.com/firlus/corona-rebellen-freising](https://github.com/firlus/corona-rebellen-freising)

Some examples:

- Johannes Huber (member of the Bundestag, AfD) shares an article from the American far-right platform “infowars.com” claiming that Israeli Prime Minister Netanyahu wants to implant microchips in all children. [Message ID: 29]
- Gerhard-Michael Welter (AfD) compares (once again) the policies of the democratic parties SPD and the Greens to the Nazi regime. [Message ID: 199]
- Gerhard-Michael Welter (AfD) thinks it is “größte[r] Quatsch” (“utter nonsense”) that the Querdenker register their events with the authorities (not because the events are nonsense, but because registering demonstrations is) and, in the same message, calls Germany a dictatorship. [Message ID: 113]
- An anonymous chat member (Alex S.) sends links to a Telegram blog spreading information about the “BRD GmbH” (the claim that the Federal Republic is merely a company) and the ongoing occupation of Germany by the Allies. So even the Reichsbürger, who deny the legitimacy of the German state, seem to be well represented in this group.

Other “topics of conversation” in the group include the conspiracy theorist Attila Hildmann and the “NWO” (a conspiracy theory about an alleged world government, which not infrequently goes hand in hand with antisemitism). Search terms such as “Gates” also return a high number of hits.

None of this makes the fairy tale that the Querdenker are just “concerned citizens” any more believable.

Given the content that the moderators at the very least tolerate, it is of course interesting to know who runs this group and who founded it.

## The administrators

Without any great data wizardry, you can see that three people currently have administrator rights:

The owner of the group is Clemens Koppe, an AfD member who also stood for the Freising AfD in this year’s district council election. Another administrator is Bernhard Kranich, a former state parliament candidate for – who would have guessed – the Freising AfD. The third is an account named Drazen Jakicic, which cannot be directly linked to the Freising AfD but has a logo of the party as its profile picture.

As it turns out, the AfD is apparently not only represented among the members, but also seems to be involved in organising the group.

Here too, however, it would be somewhat premature to attribute this Telegram group to the Freising AfD as a whole – it could, after all, simply be a project run by Koppe and Kranich as private individuals.

Nevertheless, we can now go one step further and analyse the metadata about the founding of the group. Who was there from the start?

## The founders

First, a brief digression into the technical details of Telegram’s data schema. The individual data points recorded are messages and so-called “actions”. An action can be, for example, someone joining the group, someone leaving it or a change to the group settings.

The first recorded data point is an action called `migrate_from_group`. This means that a private Telegram group was converted into a so-called “supergroup”, a publicly visible group that anyone can join.

Since the group was previously private, the interesting question is who was already involved during that phase. Initially, no data is recorded about this. What is recorded, however, is people joining and leaving. This means that everyone for whom no join event can be found was already a member before the group went public. If you now compare the joins and departures with the current member list, seven people remain who have therefore been there from the start. So besides the three administrators, there are five more users, none of whom remain anonymous: Thomas Kanzelsberger (head of the AfD’s constituency office), Johannes Huber (member of the Bundestag, district councillor, AfD), Gerhard-Michael Welter (treasurer of the AfD’s Freising district association, district councillor, Moosburg town councillor) and Bianca Csonka (2020 town council candidate for the AfD – in the group as “BBC”, but with a profile picture that clearly identifies her).

**6 of the 7 founders of “Corona-Rebellen Freising” can be directly linked to the AfD Freising.**

## What does this mean?

In my view, it is not wrong to claim that the AfD is responsible for this group. The fact that all of the founders can be linked to the party makes a coincidence or anything of the sort inconceivable.

This clearly shows that, at the local level too, the Querdenker movement has a large overlap with the far-right milieu.

It is also revealing that the AfD, which is responsible for the group, does not moderate the sometimes extremist statements made there. This shows once again that the party draws no line between itself and extremism and at the very least tolerates it, because it benefits from it. This is also made clear by the fact that Johannes Huber himself promoted the event on 27 November 2020 several times in the group.

It is also interesting that Johannes Huber is said to have only recently denied allegations that he was part of Attila Hildmann’s Telegram group. He was present in the Freising group under the same chat ID that was reported by netzpolitik.org (and later under a new one). But in this group, too, he and his party colleagues seem to have no qualms whatsoever about contact with Hildmann’s community. Numerous messages from Hildmann are forwarded to the group. You never see a negative reaction to them.

This fact shows once again that Huber has no problem at all with the extremist views of such people, since, when it comes down to it, he and his party even benefit from them.

More generally, it is important to stress once again that the Querdenker movement is making common cause with the far right. I understand that it can be difficult for people to cope with the current situation, and that the pandemic poses existential challenges for many. Constructive criticism is therefore right and important. Nevertheless, you have to be aware that taking part in events like these shows a complete lack of solidarity, because by ignoring distancing and mask rules you endanger those around you and the people close to them, and that you are accepting that you are making common cause with right-wing extremists and giving them a platform.

**If you march with Nazis, you march with Nazis!**
