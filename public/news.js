// The news, newest first. The strip on the home page, /news and /feed.xml are all made from this list.
// id: its address, /news#id, so do not change it later. at: when it happened. to: the piece or project it is about.
// show: the pieces whose pictures it shows; without it, the picture of `to`. Two or more become a row of small ones.
// big: a big picture. fix: something we got wrong, in a dark box. The home page shows the first three that have a `to`.
const NEWS=[
{id:"bloodman",at:"2026-12-28T00:45+01:00",to:"bloodman",big:true,name:"Bloodman: a duel with drops",text:"One hit ends it, against the computer or a friend. The computer beat us in the first round."},
{id:"pulse-ui",at:"2026-12-28T00:45+01:00",to:"pulse-ui",name:"Pulse UI has 219 parts that move",text:"Buttons, charts, inputs and chat for apps in Blood. It drew four of its pages for us."},
{id:"bloodgres",at:"2026-12-28T00:45+01:00",to:"bloodgres",name:"Bloodgres puts PostgreSQL in a web page",text:"Written from scratch in Blood. All 522 tests pass, and our own queries came out right."},
{id:"hemorrhage",at:"2026-12-28T00:45+01:00",to:"hemorrhage",name:"Hemorrhage cleans a full Mac",text:"It shows what can go and deletes only what you pick. We tried it on a home folder we made up."},
{id:"blood-web",at:"2026-12-28T00:45+01:00",to:"blood-web",name:"The makers of Blood have a web framework",text:"blood-web makes plain pages without JavaScript, and live parts in Blood. It is two days old and says not to rely on it."},
{id:"bloodcast",at:"2026-12-28T00:45+01:00",to:"bloodcast",name:"Bloodcast films your screen",text:"It zooms in on every click. It builds and passes 566 of 567 tests; we did not record with it."},
{id:"pi-blood",at:"2026-12-28T00:45+01:00",to:"pi-blood",name:"pi-blood brings the coding agent Pi to Blood",text:"One 15 MB program. It builds and starts here; we did not sign in to a model."},
{id:"blood-aws",at:"2026-12-28T00:45+01:00",to:"blood-aws",name:"blood-aws talks to Amazon’s cloud",text:"A client for every service. 1,306 tests pass here, and we made no call to Amazon."},
{id:"bloodvm",at:"2026-12-28T00:45+01:00",to:"bloodvm",name:"BloodVM runs small machines",text:"It takes the same commands as Firecracker. It builds here; we did not start a machine."},
{id:"bloodify",at:"2026-12-27T22:45+01:00",to:"bloodify",big:true,name:"Bloodify, a Spotify player in 6.4 MB",text:"It drew this screen for us, with a made-up library. We did not sign in or play a song."},
{id:"bgit",at:"2026-12-27T22:45+01:00",to:"bgit",name:"bgit reads your history on every core",text:"The same output as git on 13,529 commits, up to 6.3 times faster. We killed it 80 times, and it lost nothing."},
{id:"artery",at:"2026-12-27T22:45+01:00",to:"artery",name:"Artery puts Blood on Cloudflare",text:"A framework for Workers. It refused all 46 of the broken examples it should refuse."},
{id:"llms",at:"2026-12-27T22:01+01:00",name:"Agents can read this site",text:"Point yours at bloody.work/llms.txt: every project, how it did, and our logs, as plain text."},
{id:"illustrations",at:"2026-12-27T21:54+01:00",show:["dracula","llama-blood","bloodjs","thermite","blood-mail","bloody-tsc"],name:"19 projects get a picture",text:"They run in the dark: databases, servers, tools for agents. So we had them drawn."},
{id:"bloodcount-dashboard",at:"2026-12-27T21:41+01:00",to:"bloodcount",big:true,name:"Bloodcount shows its dashboard",text:"Its author added the MIT licence six minutes after we asked. Now you can see the numbers."},
{id:"bloodylaravel-again",at:"2026-12-27T21:27+01:00",to:"bloodylaravel",name:"BloodyLaravel, second try: it works",text:"The author read our log and fixed two things. Twenty slow requests at once now take as long as one."},
{id:"discord-blood",at:"2026-12-27T21:26+01:00",to:"discord-blood",name:"Sent in: discord.blood",text:"A few lines of code become a Discord bot. We ran two, without going online."},
{id:"bloodql",at:"2026-12-27T20:27+01:00",to:"bloodql",name:"BloodQL draws our numbers",text:"We gave it our own list of projects, and it made a dashboard of this site."},
{id:"orc-blood",at:"2026-12-27T20:17+01:00",to:"orc-blood",big:true,name:"Orc Blood is here to play",text:"Slipstream and Sun Court, its two sample games. Both need a keyboard."},
{id:"napkin-canvas",at:"2026-12-27T20:16+01:00",to:"napkin-canvas",name:"Napkin Canvas comes in",text:"One board for all the designs your agent makes."},
{id:"bgpu",at:"2026-12-27T09:59+01:00",to:"bgpu",name:"bgpu, with a landscape to look at",text:"One way to draw on any graphics card."},
{id:"swipe",at:"2026-12-27T08:32+01:00",name:"Swipe to vote",text:"Open this site on a phone, and the pieces come as a stack of cards. The rules for a vote are written in Blood."},
{id:"twelve",at:"2026-12-27T01:05+01:00",show:["bloody-mary","bloodsweeper","dropet","heme","diffglass","shunt"],name:"Twelve new pieces, nine of them from the Blood Discord",text:"A drink to pour, a minefield with an eye, and a pet that wants to be fed."},
{id:"llama-speed",at:"2026-12-27T00:37+01:00",to:"llama-blood",fix:true,name:"We take one back",text:"We had written that llama.blood is faster than llama.cpp. New runs on the same Mac show no clear winner, so the claim is gone."},
{id:"heroui",at:"2026-12-26T23:42+01:00",to:"heroui",name:"BloodHeroUI comes in",text:"Buttons and menus from a library for apps, and you can press them here."},
{id:"open",at:"2026-12-26T23:05+01:00",to:"aquarium",big:true,name:"Bloody Work opens",text:"64 projects on the first evening."}
];
// What the studio published gets its line by itself, from its entry (pages.mjs).
NEWS.push(...SENT);NEWS.sort((a,b)=>Date.parse(b.at)-Date.parse(a.at)||(b.issue||0)-(a.issue||0));
