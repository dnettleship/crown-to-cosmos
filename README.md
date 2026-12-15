# Crown to Cosmos

A turn-based nation-building game for 2 to 4 nations, played by up to 4 people with computer opponents filling any remaining seats. A campaign starts in 800 AD and ends in 2150. Choose Quick (81 rounds), Standard (121 rounds) or Epic (201 rounds). The map is generated and the nation roster uses familiar modern names. It is an alternate history, not a reconstruction of political borders in 800 AD.

## Play on this Mac

For solo or hotseat play, open **index.html** in your browser. No installation is needed.

You can also open **Play.command** in Finder. It starts a small local server and opens [the game](http://127.0.0.1:8770/) in your browser. Leave the Terminal window running while people play. It needs Node.js.

Choose **New Game**, which opens on Custom Nations, or switch to Real Nations, then set the total number of nations and how many are human. Every seat that is not human is an AI rival. The host chooses all nations, the campaign pace and a world type from Continents, Archipelago, Inland Sea and Pangaea. With any AI rivals in the game, also choose an **AI difficulty**. Easy rivals attack only when one march wins. Normal rivals pick a war target, gather their armies and besiege cities. They also invade by sea, shipping troops to rival cities they cannot reach overland, including in the New World. In space they gather rovers, crawlers or hoppers at the colony nearest their target. Hard rivals plan like Normal and also collect 25% more gold, industry and science, with 1 extra order a round. Games saved before difficulty levels existed load on Normal. On Normal and Hard, computer rivals also unite against a runaway leader, a nation whose legacy is at least 1.4 times the next nation's once armies may attack. It stays the runaway leader until its lead falls below 1.3 times. They refuse its pacts, break existing pacts with it once their army matches its army, and aim their wars at its cities. The journal announces when a coalition forms and when it dissolves. Computer rivals also stop funding a wonder that another nation will finish first. On Normal and Hard they also guard their cities. Each round they work out which enemy armies could reach each city within two marches, and how large a garrison would hold against that nation's armies attacking in turn, so that the city falls no more than one time in four. An army two marches away is assumed to spend about half its nation's orders getting there. Enemy fleets count too, but only when one assault or landing from a fleet near a coastal city would take it outright. A city below that garrison recruits, builds walls and draws in nearby armies, and no army marches out of a city if that would leave it too weak. Computer rivals are counted as a threat only from the round they may attack. Selecting a nation already in play swaps the seats in the real nation roster. Custom nations have editable names, capitals, colours, traditions and uniform styles. Their nation, capital and city names start from their culture: Western, Eastern, Asian or Islamic. **Starting era** opens a Real or Custom Nations campaign in any era from Early Medieval to Resilience, on that era's date with fewer rounds left. Every nation then starts with all earlier discoveries, a larger treasury, extra cities and people (up to six cities and 36 people in Resilience), a wider border and farms, sawmills and mines on its open land. Later starts also chart more of the world, nearest first: a quarter of Earth in High Medieval, two fifths in the Renaissance, over half in the Industrial era and three quarters in the Modern era, including every sea and coast. From the Digital era nothing is left as terra incognita, and all land on Earth is divided: each nation holds a port city on the New World coast nearest home, and borders spread from home and from those ports until every hex of the Old World, the New World and both poles has an owner. The premade scenarios below are under **Scenarios** on the main menu.

## Age of Ideologies · 1940

Choose **Scenarios → Modern · 1940 → Begin in 1940** for a solo campaign against three AI rivals. Click any of the four nations to play as it; the others become AI rivals. **Reroll nations** draws all four custom nations again. Each draw has one Western, Eastern, Asian and Islamic nation. The preview shows your capital, national tradition and rivals. Quick has 41 rounds left, Standard has 61 and Epic has 101.

The scenario uses a generated Continents world. The four nations divide every hex of the Old World between them. Both poles, every sea and most of the New World are charted, but the deepest inland parts of the New World continents remain terra incognita until an army or fleet goes to look. Each starts with four home cities and one overseas port, 30 population, a fleet, garrisons, working industries, a coal plant and one earlier wonder. All discoveries through Industrial are complete. Later resources still require their own discoveries. The three AI rivals each represent a different founding tradition, so any choice gives you a potential trade partner.

## Age of Spaceflight · 2030

Choose **Scenarios → Space · 2030**, pick one of four nations and select **Begin in 2030**. The other three become AI rivals. Compare each nation's tradition, Digital government and wonder without changing the map. **Reroll nations** generates a new world with one custom nation from each culture group (Western, Eastern, Asian and Islamic). Choose a Resilience government on your first turn. You can develop your inherited tradition or adopt Ecologism. Either choice has a potential trade partner. Quick has 21 rounds left, Standard has 31 and Epic has 51.

All land on Earth is charted and owned, including the New World, islands and both poles. Offshore oil platforms have owners and the seas remain open for navigation. Each nation starts with five cities, 46 population, a fleet, garrisons, one earlier wonder, developed land on two continents and working coal, oil, nuclear and wind power. All discoveries through Digital are complete. Coal and oil already cost food.

The Moon begins unsettled. Build one lunar programme stage per round, then use **Flights** to send an expedition from the capital. **Assets → Lunar programme** tracks all four nations from construction through arrival. Nations that found the first settlements in the same round share first place. The race leaves the usual victory rules intact. Mars and the Asteroid Belt open in the Solar era.

## The Expanse · 2075

Choose **Scenarios → The Expanse**. Select **Earth (Western)** to lead from Geneva and control the Moon, or **Mars (Eastern)** to lead from Zorya and control the Asteroid Belt. Hotseat lets two people play on one device. Choose Simultaneous to host a game on separate devices, or Solo vs AI to play either side against the computer.

All four worlds are open and charted. Each player starts with 100 population, five cities on their home planet, three settlements on their second world and three ships. Choose a Solar government, then use **Flights** to move between launchers or settle vacant territory on a rival world, including Earth. Land at least two hexes from any city. If the site is blocked when the crew arrives, they try a neighbouring site before returning home.

Earth and Mars cannot sign trade pacts. Take the rival capital or lead on legacy in 2150 to win. Quick gives you 11 rounds, Standard 16 and Epic 26.

## Government and diplomacy

In every campaign, each nation makes one free, permanent government choice on entering each era from Modern onwards. Select an option to see its next choices, then choose **Adopt**. You can close the panel to inspect the map before deciding. Open your government above **Research** to review your bonuses. Older saves prompt you to fill in any missing decisions in order.

| Era | Choices |
| --- | --- |
| Modern | Liberal Democracy improves gold and science. Communism improves industry and food. Autocracy adds an order and industry and reduces military upkeep. |
| Digital | Choose one of two developments within your family, or move to Technocracy. The three founding traditions lead to Civic Technocracy, Cybernetic Socialism and the Technocratic Directorate respectively. |
| Resilience | Develop your current family or adopt its form of Ecologism. All four environmental branches improve wind and hydro power and halve heat losses. |
| Solar | Pick one of your family's two final forms. For instance, Ecologists can develop Earth through Planetary Stewardship or settle other worlds through Biosphere Expansion. |

Earlier bonuses stay active. Percentage bonuses to the same yield add together. Space settlement discounts reduce the industry spent on the landing while preserving all 32 industry delivered to the new colony. The **Game Guide → Nation** lists the individual bonuses for all five families.

Open **Nations** to see government histories and propose trade. A pact lasts five rounds. Each partner gets 4 gold immediately and on each of the next four income collections. A shared current family adds 3 gold to each payment for both partners. Some governments add further trade bonuses. AI nations favour matching partners even overseas and require a larger military advantage to break a pact with them. Nations of different ideologies can still trade. Governments award no legacy points and leave the existing victory rules unchanged.

## Play together

* **Hotseat** uses one device. End your turn, pass the covered screen to the next person, and let them press Begin Turn.
* **Simultaneous** lets 2 to 4 people plan at the same time on separate devices on the same trusted local network. Start Play.command on one Mac, choose at least two human players, select Simultaneous, then Host Game. Copy each guest's private link from the room panel and give it only to that player. Guests open the link in a browser. No installation is required on guest devices.
* Each player previews orders locally and selects **Lock Orders**. Once everyone has locked, the server resolves plans in rotating seat order, then any AI nations act. Invalidated orders cost nothing. Check the journal for changes.
* The host must keep the server running. You can use **Load Game → Rejoin last network game** in the same browser, or reopen your own link. Only submitted orders survive a refresh. Rooms reside in memory and end when the server stops or after 24 hours without a connection. Keep your links private. The local server uses HTTP and is intended for trusted networks. Do not expose it to the internet.
* If another device cannot connect, check that it is on the same network and that the network allows peer connections. The Mac may ask about incoming connections. The server uses TCP port 8770. Stop it with Control-C in its Terminal window.

## First decisions

Select a coloured grassland beside your capital and build a farm. A mine in the highlands supplies industry. Market towns generate gold. Open Research and choose your first discovery. Every era offers at least six discoveries: eight in the Modern era and seven in the Digital and Resilience eras. Two discoveries move you into the next era on its start date. Three let you advance up to a third of an era early. A nation that finishes every discovery open to it before the era date keeps its science. It banks up to the price of one next-era discovery, ready for the new era. The rest becomes **scholarship**. Each discovery's worth of surplus, at the current era's price, publishes a treatise worth 10 legacy, the same as a discovery. In the Solar era, with nothing left to research, all science becomes treatises.

You start with 3 orders each turn. You gain 1 more for every 10 population (up to 2) and 1 more for every two eras you reach (up to 3). Some discoveries and a wonder add more.

Prices rise as your nation advances. Buildings, city buildings, armies and fleets cost 30% more for each era you reach. Spare gold and industry can buy up to 3 extra orders a round with **+1 order** beside End Turn. Each extra order costs more than the last, and all of them cost more in later eras.

Armies and fleets cost upkeep each round: 1 gold for every 3 points of strength. From the Modern era, each point of strength also costs 1 industry, so a large standing military competes with construction. A nation down to its last one or two cities can reinforce only while its income still pays the new upkeep: gold income must stay at 0 or more, and from the Modern era industry income too. In the last four eras, computer nations aim their wars at capitals and at rivals down to their last few cities. A nation with twice a rival's army will keep wearing down that rival's capital even when one round of attacks cannot take it.

From the Industrial era, **Industrial research** in the Research panel turns spare industry into science for your current project. Every 2 industry buys 1 science, once a round, up to your science income. It does not use an order.

Claim land next to your border. Found cities at least two tiles away from other cities. Edit the suggested city name before founding, or select a city you own and choose **Rename** at any time. Drag to pan, use the wheel to zoom or choose the globe to see the whole map.

Armies move with **March army**. Marching onto your own army merges the two stacks, and **Merge whole army** moves every soldier at once.

In battle, attack is the marching strength times its attack value and defence is the defending strength times its defence value, plus city, terrain, wall and fort bonuses. Terrain shelters defenders: troops in woodland or jungle defend with 25% more strength, and troops in highlands, mountains, crater rims, iron mesas or rift canyons with 50% more. Armies attacking from highlands or mountains onto lower ground attack with 20% more. Each side then fights at 80% to 120% of its strength, usually close to 100%, so close battles can go either way while a clear advantage almost always wins. The attack menu shows your chance to win. A tie goes to the defender. The loser's force is destroyed, and the winner always keeps at least 1 strength, so a battle never wipes out both sides. The rolls follow the campaign seed, so reloading a save or a network game gives the same result. Computer rivals attack only when they have at least a 75% chance to win.

Battles involving your nation play at the bottom of the map. Each side shows its starting and surviving strength. Use **×** to dismiss the replays or choose **Journal → Replay battle** to watch one again. Hotseat defenders see incoming attacks when they begin their turn. In simultaneous games, replays appear after orders resolve. If your device requests reduced motion, the result appears immediately.

In solo play, attacks by computer rivals replay at the start of your next turn. Each side uses the era it had when the battle took place. Arrows and sword clashes give way to musket smoke, rifle fire, artillery bursts, missile trails and finally lasers. The animation and sound share the same timing. **Settings → Sound** mutes all game audio. You can leave **Ambient music** off and still hear combat.

A castle on owned land has a base cost of 18 gold and 16 industry and adds 4 defence. It replaces the improvement on that tile. From City buildings, city walls add 4 defence, and from the Modern era city defences add 6 more. Every city also defends with +4 of its own, raised by 2 with Masonry and 3 more with Star forts. Walls share the city tile with its other buildings. Fort defence adds to the terrain, protects the tile with or without a garrison, and remains if the tile is captured. Forts produce no income.

Nuclear weapons are a Modern discovery. Each fission warhead needs its own uranium deposit, and a nation may hold only three. Assemble one at the capital or at a weapon silo, then launch it from a weapon silo or a nuclear submarine. Both launchers are built after that discovery: up to three weapon silos, on owned land or mountains, and up to two nuclear submarines from a port. The blast removes the city, army, fleet or building on the tile and leaves radioactive wasteland, which cannot be built on. In the Digital era, thermonuclear weapons use the same stockpile and also have an even chance to glass each neighbouring tile. Fallout reclamation, a Resilience discovery, restores a wasteland you own at great cost. Destroying a capital moves that nation to its largest remaining city. A nation with no city left collapses, and its wonders are lost. Trade partners cannot be targeted until the pact ends. Computer nations treat a first strike as taboo. They launch only at a nation that has already used nuclear weapons, or as a last resort at an unarmed rival that has recently taken one of their cities. In The Expanse, an unarmed rival's colony on their Earth also counts. They launch at most once per era's worth of rounds, and they keep a single warhead unless a rival has launched or holds more. The missile silo on a mountain is still only nuclear deterrence: rivals pay extra gold to attack you. It does not launch a warhead. Earth warheads cannot strike the Moon, Mars or the Asteroid Belt. There, the same discovery fields mass driver satellites: 46 gold and 58 industry from that world, four in orbit at a time. A strike destroys everything on one tile and leaves the ground fit to settle. They cost less than a warhead and do not need uranium, so a war in space can destroy more.

Research Shipbuilding to build port towns and fleets. A coastal city or port town lets you launch a fleet from an adjacent sea tile. Select the fleet, choose **Sail fleet**, select a dashed tile and confirm. A fleet sails up to three water tiles per order, and some discoveries extend this. Fleets can fight rival fleets and merge with your own fleets. To carry troops, select an army next to your fleet, choose **March army** and click the fleet: each point of ship carries one point of army. Sail, then select an adjacent shore and choose **Land troops**. The fleet stays at sea. Ships never go ashore themselves, but they can attack an adjacent enemy coastal city or army. A city taken from the sea is garrisoned by the troops aboard. A failed attack from the sea sinks the fleet and everyone aboard.

From the Industrial era you can claim mountains next to your land. Mountains hold deep mines and observatories, and later hydro dams, missile silos and ski resorts. A nation can have only one missile silo, which replaces the capital's nuclear deterrence project. Armies cannot march into unclaimed mountains or through any mountain, but a held mountain can be garrisoned, or attacked from a bordering tile, and defends with +3. Computer rivals use mountains too. See **Mountains** in the Game Guide.

Conquer every rival or lead in legacy at the end of 2150. The lunar programme awards 45 legacy per stage and unlocks a new destination. Your national score includes territories and settlements across all four maps.

Solo and hotseat sessions autosave in the current browser. You also have three manual save slots. For a portable backup use **Game menu → Save Game → Download save file**. Import it through **Load Game**. Browser storage is separate for each device and address, so a game saved while using index.html does not appear when using Play.command, and the reverse.

## An expanding world

Open **Game Guide → Worlds** from the main menu or the book button on the map. Choose **Your first space colony** for a walkthrough. The **Buildings** section lists oil platforms and terrain improvements. **Military** lists lunar rovers, Mars crawlers and Belt hoppers.

Each nation gains access as it advances. Select **Earth** above the map to jump between regions. Newly accessible territory still needs to be charted.

| Era | Where to go | What to do |
| --- | --- | --- |
| Renaissance | New World | Sail south across the ocean. Two-nation games have one new continent. Larger games have two. |
| Industrial | North and South Poles | Explore pack ice and tundra, then claim land for later resource discoveries. |
| Resilience | Moon | Complete the three-stage lunar programme and send a crew from Earth. |
| Solar | Mars | Launch an expedition from Earth, the Moon or the Asteroid Belt. |
| Solar | Asteroid Belt | Settle rocky asteroids and mine nearby metal deposits. |

On the southern continents, build sawmills in the jungle, farms on the plains and mines in the desert. Two independent tribes defend their home hexes with 2 or 3 defence. March or land troops there to defeat them, then claim the occupied tile. The poles have no city sites or building improvements.

### Spaceflight

Choose **Moon** or **Assets → Lunar programme**. Complete one stage per round with 4, 8 and 12 power capacity respectively. Finishing the programme opens the Moon and provides a launcher and one reusable spaceship at your capital. In simultaneous play the lunar chart arrives after orders resolve. Mars and the Asteroid Belt open when you reach Solar, even if you skipped the lunar programme.

1. Open **Flights**. Choose a departure city, then build a launcher and a spaceship if needed. Every colony comes with a launcher.
2. Choose a destination world and click a highlighted landing site. Lunar habitats can occupy regolith or basalt. Martian domes need red plains. Asteroid outposts need rocky asteroids.
3. Confirm the expedition. The base cost is 2 strength from the departure city and 60 industry from that world. The crew spends 28 on the settlement and delivers 32. Government bonuses can reduce the settlement cost. Your new city gets a name inspired by your culture and its destination. You can rename it on arrival.

Each launcher sends at most one flight per round. Each trip uses one order and must arrive by 2150. The ship docks at its destination. If another nation takes the landing site, the ship diverts to a friendly city.

| Route in either direction | Rounds | Gold |
| --- | ---: | ---: |
| Earth ↔ Moon | 1 | 20 |
| Earth or Moon ↔ Mars | 2 | 40 |
| Earth or Moon ↔ Asteroid Belt | 3 | 60 |
| Mars ↔ Asteroid Belt | 1 | 20 |

Choose a friendly launcher as the destination to transfer up to 5 strength, send 80 industry, or reposition an empty spaceship. Units convert to armies, lunar rovers, Mars crawlers or Belt hoppers on arrival. Regular movement stays on the current map.

Your nation shares orders, gold, food, research and legacy. Industry stays on its own world. Earth pays for national projects, upkeep and extra orders. Before government bonuses, each colony produces 8 local industry, 8 science and 5 gold per round. Build local modules, improve specialised terrain and use **Settle** on claimed land to grow beyond the first landing.

### Asteroid Belt

Choose **Flights → Asteroid Belt** and pick a dashed grey asteroid. Look for a landing site next to a gold-coloured metallic asteroid. Once the crew arrives, claim that neighbour and build a **Nickel-iron mine** for 22 extra local industry each round. Blue icy asteroids support ice gardens for 14 food, and purple carbonaceous asteroids support laboratories for 18 science. Spare rocky asteroids can hold rock crushers for 10 industry or additional outposts at least two hexes from another colony.

Use **City buildings** for an orbital smelter, ore exchange or sample laboratory. All your outposts share one Belt industry stockpile. A reusable ship can take 80 industry to another world.

**Open vacuum** fills about a third of the arc on newly generated Belt maps. A small blue star marks each vacuum hex. Belt hoppers can cross vacuum, spending one hex of their four-hex range per tile. They must end their move on an asteroid. Vacuum cannot be claimed, mined or settled. Unmarked space outside the arc remains impassable. Existing Belt maps keep their original terrain.

Older Solar-era saves gain the belt automatically when loaded. Existing cities and flights keep their original locations.

## Exploring and supplying cities

Every nation starts with its own chart. Move armies and fleets or expand your borders to reveal new hexes. Surveying extends all sight ranges by one. Discovered hexes stay visible. In simultaneous games new discoveries arrive after the round resolves. Only nations that reach the Digital era get worldwide satellite coverage.

Oil is most abundant along the equatorial coast and at sea. Uranium is concentrated near the poles, which also have oil. Both occur in smaller quantities in temperate regions. Electrification reveals offshore oil as well as land deposits. To extract it, station a fleet on the oil field or hold adjacent coastal land. Select the water tile and build an **Oil platform**. The platform supplies one oil plant even after your fleet sails away. Rivals outside trade pacts can capture a platform with a fleet on its hex.

Use the lightning bolt on the map to locate charted energy resources. Each resource stays hidden until you research the corresponding technology. That immediately reveals sites on previously charted land. Satellites reveal terrain while each resource still needs its own discovery. A claimed resource supports one plant anywhere on your ordinary land outside cities. Buildings on the resource tile leave it available. A military camp alone does not supply a plant. Lose a resource and one plant goes idle until supply returns.

| Map marker | Required discovery | Facility | Power | Gold per round |
| --- | --- | --- | ---: | ---: |
| C · Coal | Steam engines | Coal plant | 3 | 2 |
| O · Oil | Electrification | Oil plant | 5 | 3 |
| U · Uranium | Civil nuclear power | Nuclear plant | 9 | 2 |
| W · Wind corridor | Networked labs | Clean power | 6 | 0 |
| Mountain terrain | Electrification | Hydro dam | 6 | 0 |

Power goes first to cities, 1 each; with Steam engines each powered city adds 2 industry per round. Spare power then runs missile and weapon silos (4 each), university towns from the Modern era, deep mines and observatories (1 each), in that order. Unpowered buildings produce nothing, an unpowered missile silo gives no deterrence, an unpowered weapon silo cannot launch, and industrial research needs at least 1 power per city. Grid storage doubles wind and hydro output. Upgrade an existing plant to a later type at half its normal cost. From 2030, heat costs 4 food if nuclear and clean power total less than 8, plus 2 food per active coal plant and 1 per active oil plant. Adaptive cities prevent those losses.

## Agents and spies

Open **Assets** to send an agent to a foreign city. One agent can occupy a city, and missions last four income rounds. The host can remove an agent with one order. Covert networks unlock five spy operations:

* **Sabotage** cuts the host's industry by 8 per round.
* **Embezzle** moves 7 gold per round from the host's treasury to yours.
* **Steal technology** copies one technology the host knows and you lack, from your era or earlier, at the next income round, then ends.
* **Open the gates** strips the city of its own defence bonus (+4, more with Masonry and Star forts), its walls and its city defences while the spies stay. Castles and terrain still count.
* **Incite unrest** costs the host 1 order each turn (it always keeps at least 1) and 3 food per round.

Spies cannot target trade partners, nations with Adaptive cities, or governments immune to sabotage.

Spy missions can fail. Spies are caught 20% of the time on arrival, which wastes the cost, and 10% at each of the host's income rounds while in place. From the Modern era, order **Counter-intelligence** at your capital, or at any city hosting spies, for 30 gold and 12 industry. For four income rounds it raises those chances to 50% and 35%. **Cyber defence**, a Digital discovery, adds 15 points to each chance at all times. Capture rolls are seeded, so network games and reloaded saves agree.

Computer rivals open the gates of the city they plan to attack and steal technology on a regular cycle. They run counter-intelligence when spies are at work in their cities.

## Wonder races

Open **Wonders** to view all eight projects and compare progress. Each era has one wonder. Human and AI nations must complete its required discovery from that era before funding the first stage. Select the requirement on a locked wonder to find it in **Research**. Projects already underway in older saves can continue.

You may fund one stage per round across all projects. Each stage costs one order plus gold and industry. Progress persists if you pause. Each city can hold only one wonder, so starting a wonder needs a city without one, counting the wonders you already have under way. A finished wonder stands in the capital if it is free, otherwise in the most populous city without a wonder. If no free city is left, the finished wonder waits until one is. Starting wonders in scenarios and older saves are placed the same way. The first nation to finish at the end of a round wins. Ties favour the earlier start and then rotating seat priority. Other builders get half their spending back. Capturing a capital transfers its completed wonders.

Every player sees a completion announcement with the winning nation’s artwork and the city where the wonder stands. In hotseat games, each player sees it when they begin their turn. A captured wonder retains the builder’s design. For wonders already held in an older save, the first known owner supplies the design. Open **Game Guide → Wonders** to compare the Western, Eastern, Asian and Islamic illustrations.

| Era | Wonder | Required discovery |
| --- | --- | --- |
| Early Medieval | The Great Waterwheels | Watermills |
| High Medieval | The Bridge of Guilds | Toll roads |
| Renaissance | The Navigators’ College | Ocean trade |
| Industrial | The Great Divide Railway | Railways |
| Modern | The Continental Air Terminal | Radar |
| Digital | The Archive of Lives | Networked labs |
| Resilience | The Delta Gates | Adaptive cities |
| Solar | The Orbital Power Station | Orbital solar |

## Technology notes

The future eras are speculative game scenarios. Storage, clean power and rising demand draw on the [IEA's electricity grid outlook](https://www.iea.org/reports/electricity-2026/grids). The lunar programme draws on [NASA's lunar surface technology research](https://www.nasa.gov/lunar-surface-technology/). The dates, costs and game effects are design choices.

## Who works on what

Several AI assistants contribute to this project, each with its own area. See [AGENTS.md](AGENTS.md) for the working rules they share.

* **Claude** (Claude Code): AI opponents, game rules, engine code, performance, tests and tooling.
* **Grok Build** and **ChatGPT**: artwork and general game expansion, such as new scenarios, eras, buildings, units and content.

## Deployment

Every push to `main` deploys the game to [CloudFront](https://d2vym9069hpfr0.cloudfront.net/) through the GitHub Action in `.github/workflows/deploy.yml`. It runs the scenario and world tests, syncs the game files to S3 and clears the CloudFront cache. AWS access uses GitHub's OIDC login, so no AWS keys are stored in the repository. `./deploy.sh` still deploys by hand from this Mac.

## Files and testing

The game uses HTML, CSS and JavaScript with bundled original illustrations and Cinzel under the SIL Open Font License in assets/OFL.txt. No package installation is needed.

* **engine.js** holds the rules, starting map generation, spaceflight and AI.
* **governments.js** defines the ideology paths, bonuses, trade affinity and AI preferences.
* **modern.js** creates the 1940, 2030 and 2075 scenarios. **space.js** re-exports the 2030 scenario for tests.
* **worlds.js** generates the new regions and keeps movement, coordinates and map dimensions consistent as the world grows.
* **app.js** is the interface: menus, panels, saving and network play.
* **combat.js** animates the battle results recorded in the Royal Journal. **combat-audio.js** synthesises the era-specific sound effects with Web Audio.
* **map.js** draws the board and the unit and building artwork.
* **server.js** is the local network server. It uses only Node.js built-in modules. Run `node server.js --lan` for local network play or `node server.js` for this Mac only.
* **bundle.js** regenerates assets/pieces.js, which embeds some sprite sheets so their artwork works when index.html is opened directly. Run `node bundle.js` after changing those sheets.

Run `node tests.js` to simulate full campaigns on every map type and check city names, fleets, merging, mountains, order scaling, missions and multiplayer resolution. The tests also cover resource placement, power shortages, exploration, chart privacy and wonder races. Run `node world-tests.js` for just the map expansions, platforms, spaceflight, colony and AI invasion checks. Run `node government-tests.js` for the 54 political paths, scenario generation, saved histories, bonuses, trade and simultaneous decisions.

Run `node selfplay.js` to play whole campaigns between computer nations only and report victories, game length, attacks and eliminations. `--level easy|normal|hard` sets the rivals' difficulty, and `--player normal` makes one seat play at that level with no bonuses, as a stand-in for a capable person. `node selfplay.js --ab targeting` gives one seat an AI behaviour and switches it off for the others, playing each map once per seat, so you can measure whether a change makes the AI stronger. Add `--seeds`, `--players`, `--pace` or `--map` to change the sample.
