/*
 * Pantomime – Begriffe / Words
 * Pro Kategorie und Sprache drei Schwierigkeitsstufen (1–3 Punkte),
 * jeweils als kommagetrennte Liste. Begriffe selbst enthalten kein Komma.
 */
(function (root) {
  'use strict';

  const CATEGORIES = [
    {
      id: 'tiere', icon: '🐘',
      de: {
        name: 'Tiere',
        1: 'Elefant, Hund, Katze, Affe, Pinguin, Känguru, Schlange, Frosch, Hase, Vogel, Fisch, Pferd, Kuh, Huhn, Giraffe',
        2: 'Krake, Flamingo, Faultier, Chamäleon, Seepferdchen, Stachelschwein, Specht, Krokodil, Gorilla, Robbe, Eichhörnchen, Spinne, Hummer, Fledermaus, Strauß',
        3: 'Gottesanbeterin, Schnabeltier, Ameisenbär, Glühwürmchen, Tausendfüßler, Erdmännchen, Mistkäfer, Kugelfisch, Walross, Pfau beim Balztanz, Lemming, Axolotl, Zitteraal, Nacktmull',
      },
      en: {
        name: 'Animals',
        1: 'Elephant, Dog, Cat, Monkey, Penguin, Kangaroo, Snake, Frog, Rabbit, Bird, Fish, Horse, Cow, Chicken, Giraffe',
        2: 'Octopus, Flamingo, Sloth, Chameleon, Seahorse, Porcupine, Woodpecker, Crocodile, Gorilla, Seal, Squirrel, Spider, Lobster, Bat, Ostrich',
        3: 'Praying Mantis, Platypus, Anteater, Firefly, Centipede, Meerkat, Dung Beetle, Pufferfish, Walrus, Peacock Showing Off, Lemming, Axolotl, Electric Eel, Naked Mole Rat',
      },
    },
    {
      id: 'berufe', icon: '👩‍🔧',
      de: {
        name: 'Berufe',
        1: 'Arzt, Lehrer, Koch, Polizist, Feuerwehrmann, Friseur, Bäcker, Pilot, Maler, Fotograf, Kellner, Sänger, Bauarbeiter, Zahnarzt',
        2: 'Dirigent, Pantomime, Bademeister, Schornsteinfeger, Tätowierer, Jongleur, Imker, Taucher, Astronaut, Schiedsrichter, DJ, Masseur, Fensterputzer, Briefträger',
        3: 'Bombenentschärfer, Hufschmied, Sommelier, Bestatter, Hypnotiseur, Influencer, Schlangenbeschwörer, Fluglotse, Dompteur, Bauchredner, Schwertschlucker, Glasbläser, Tatortreiniger, Hochseilartist',
      },
      en: {
        name: 'Jobs',
        1: 'Doctor, Teacher, Chef, Police Officer, Firefighter, Hairdresser, Baker, Pilot, Painter, Photographer, Waiter, Singer, Builder, Dentist',
        2: 'Conductor, Mime, Lifeguard, Chimney Sweep, Tattoo Artist, Juggler, Beekeeper, Diver, Astronaut, Referee, DJ, Masseur, Window Cleaner, Mail Carrier',
        3: 'Bomb Disposal Expert, Blacksmith, Sommelier, Undertaker, Hypnotist, Influencer, Snake Charmer, Air Traffic Controller, Lion Tamer, Ventriloquist, Sword Swallower, Glassblower, Crime Scene Cleaner, Tightrope Walker',
      },
    },
    {
      id: 'sport', icon: '⚽',
      de: {
        name: 'Sport & Hobbys',
        1: 'Fußball, Schwimmen, Tennis, Boxen, Radfahren, Skifahren, Basketball, Joggen, Tanzen, Angeln, Golf, Yoga, Reiten, Klettern',
        2: 'Bowling, Surfen, Fechten, Bogenschießen, Eiskunstlauf, Gewichtheben, Skateboarden, Tischtennis, Volleyball, Rudern, Bungee-Jumping, Karate, Seilspringen, Stricken',
        3: 'Synchronschwimmen, Curling, Stabhochsprung, Sumo-Ringen, Dressurreiten, Hammerwerfen, Barrenturnen, Paragliding, Rhönrad, Wakeboarden, Hürdenlauf, Breakdance, Stand-Up-Paddling, Unterwasser-Rugby',
      },
      en: {
        name: 'Sports & Hobbies',
        1: 'Football, Swimming, Tennis, Boxing, Cycling, Skiing, Basketball, Jogging, Dancing, Fishing, Golf, Yoga, Horse Riding, Climbing',
        2: 'Bowling, Surfing, Fencing, Archery, Figure Skating, Weightlifting, Skateboarding, Table Tennis, Volleyball, Rowing, Bungee Jumping, Karate, Jump Rope, Knitting',
        3: 'Synchronized Swimming, Curling, Pole Vault, Sumo Wrestling, Dressage, Hammer Throw, Parallel Bars, Paragliding, Wheel Gymnastics, Wakeboarding, Hurdles, Breakdance, Stand-Up Paddling, Underwater Rugby',
      },
    },
    {
      id: 'alltag', icon: '🏠',
      de: {
        name: 'Alltag',
        1: 'Zähneputzen, Duschen, Kochen, Telefonieren, Schlafen, Staubsaugen, Autofahren, Lesen, Einkaufen, Bügeln, Abwaschen, Anziehen, Gähnen, Niesen',
        2: 'Wäsche aufhängen, Reifen wechseln, Glühbirne wechseln, Bett beziehen, Rasieren, Schminken, Kontaktlinsen einsetzen, Zwiebeln schneiden, Regal aufbauen, Rasen mähen, Fenster putzen, Rückwärts einparken, Schuhe binden, Pfannkuchen wenden',
        3: 'Spinne aus der Wohnung tragen, An der IKEA-Anleitung verzweifeln, Mit vollen Tüten die Tür aufschließen, Steuererklärung machen, Bettdecke in den Bezug stopfen, Kopfhörerkabel entwirren, Ketchup aus der Flasche schütteln, Auf Lego treten, Im Dunkeln den Lichtschalter suchen, Dem Zug hinterherrennen, Schlüssel suchen, Wecker ausschalten und weiterschlafen, Mücke jagen, Fitnessstudio-Vertrag bereuen',
      },
      en: {
        name: 'Everyday Life',
        1: 'Brushing Teeth, Showering, Cooking, Phoning, Sleeping, Vacuuming, Driving, Reading, Shopping, Ironing, Washing Dishes, Getting Dressed, Yawning, Sneezing',
        2: 'Hanging Laundry, Changing a Tire, Changing a Light Bulb, Making the Bed, Shaving, Putting on Make-up, Inserting Contact Lenses, Chopping Onions, Building a Shelf, Mowing the Lawn, Cleaning Windows, Parallel Parking, Tying Shoelaces, Flipping Pancakes',
        3: 'Carrying a Spider Outside, Despairing over IKEA Instructions, Unlocking a Door with Full Bags, Doing Your Taxes, Stuffing a Duvet into Its Cover, Untangling Headphones, Shaking Ketchup out of a Bottle, Stepping on Lego, Finding the Light Switch in the Dark, Running for a Train, Looking for Your Keys, Hitting Snooze, Hunting a Mosquito, Regretting a Gym Membership',
      },
    },
    {
      id: 'essen', icon: '🍕',
      de: {
        name: 'Essen & Trinken',
        1: 'Pizza, Spaghetti, Banane, Eis, Suppe, Apfel, Burger, Pommes, Brot, Kaffee, Kuchen, Popcorn, Ei, Bier',
        2: 'Sushi, Zuckerwatte, Fondue, Hotdog, Döner, Kokosnuss, Maiskolben, Chili, Austern, Zitrone, Kaugummi, Smoothie, Gummibärchen, Wackelpudding',
        3: 'Spaghettieis, Flambieren, Weinprobe, Fischstäbchen, Rosenkohl, Cocktail mixen, Pizzateig werfen, Aus Versehen Wasabi essen, Durian, Molekularküche, Raclette, Sauerkraut, Brezel, Glückskeks',
      },
      en: {
        name: 'Food & Drink',
        1: 'Pizza, Spaghetti, Banana, Ice Cream, Soup, Apple, Burger, Fries, Bread, Coffee, Cake, Popcorn, Egg, Beer',
        2: 'Sushi, Cotton Candy, Fondue, Hot Dog, Kebab, Coconut, Corn on the Cob, Chili, Oysters, Lemon, Chewing Gum, Smoothie, Gummy Bears, Jelly',
        3: 'Flambé, Wine Tasting, Fish Fingers, Brussels Sprouts, Mixing a Cocktail, Tossing Pizza Dough, Eating Wasabi by Accident, Durian, Molecular Gastronomy, Raclette, Sauerkraut, Pretzel, Fortune Cookie, Spaghetti with Chopsticks',
      },
    },
    {
      id: 'filme', icon: '🎬',
      de: {
        name: 'Filme & Serien',
        1: 'Titanic, Harry Potter, Der König der Löwen, Star Wars, Spider-Man, Findet Nemo, Batman, Shrek, Die Eiskönigin, Jurassic Park, Toy Story, Fluch der Karibik, Rocky, Der weiße Hai',
        2: 'Matrix, Der Herr der Ringe, Zurück in die Zukunft, Ghostbusters, Kevin allein zu Haus, Dirty Dancing, Squid Game, Breaking Bad, Game of Thrones, E.T., King Kong, Karate Kid, Die Simpsons, Avatar',
        3: 'Pulp Fiction, Inception, Der Exorzist, Edward mit den Scherenhänden, Forrest Gump, Psycho, Die Truman Show, Stranger Things, Mr. Bean, Haus des Geldes, The Walking Dead, Jumanji, Mamma Mia, Der Pate',
      },
      en: {
        name: 'Movies & TV',
        1: 'Titanic, Harry Potter, The Lion King, Star Wars, Spider-Man, Finding Nemo, Batman, Shrek, Frozen, Jurassic Park, Toy Story, Pirates of the Caribbean, Rocky, Jaws',
        2: 'The Matrix, Lord of the Rings, Back to the Future, Ghostbusters, Home Alone, Dirty Dancing, Squid Game, Breaking Bad, Game of Thrones, E.T., King Kong, The Karate Kid, The Simpsons, Avatar',
        3: 'Pulp Fiction, Inception, The Exorcist, Edward Scissorhands, Forrest Gump, Psycho, The Truman Show, Stranger Things, Mr. Bean, Money Heist, The Walking Dead, Jumanji, Mamma Mia, The Godfather',
      },
    },
    {
      id: 'figuren', icon: '🦸',
      de: {
        name: 'Berühmte Figuren',
        1: 'Weihnachtsmann, Superman, Pinocchio, Dracula, Pirat, Hexe, Ritter, Zauberer, Cowboy, Ninja, Mumie, Clown, Prinzessin, Zombie',
        2: 'Tarzan, Frankenstein, Rotkäppchen, Sherlock Holmes, Robin Hood, Osterhase, Zahnfee, Darth Vader, Hulk, Gollum, Yoda, Elvis, Mr. Spock, Pippi Langstrumpf',
        3: 'Mona Lisa, Der Denker, Napoleon, Kleopatra, Albert Einstein, Charlie Chaplin, Rapunzel, Der Grinch, Marilyn Monroe über dem Lüftungsschacht, Usain Bolt, Tutanchamun, Lady Gaga, Gandalf, Der Hofnarr',
      },
      en: {
        name: 'Famous Characters',
        1: 'Santa Claus, Superman, Pinocchio, Dracula, Pirate, Witch, Knight, Wizard, Cowboy, Ninja, Mummy, Clown, Princess, Zombie',
        2: 'Tarzan, Frankenstein, Little Red Riding Hood, Sherlock Holmes, Robin Hood, Easter Bunny, Tooth Fairy, Darth Vader, Hulk, Gollum, Yoda, Elvis, Mr. Spock, Pippi Longstocking',
        3: 'Mona Lisa, The Thinker, Napoleon, Cleopatra, Albert Einstein, Charlie Chaplin, Rapunzel, The Grinch, Marilyn Monroe over the Subway Grate, Usain Bolt, Tutankhamun, Lady Gaga, Gandalf, The Court Jester',
      },
    },
    {
      id: 'redewendungen', icon: '💬',
      de: {
        name: 'Redewendungen',
        1: 'Daumen drücken, Kopf hoch, Hand aufs Herz, Auf den Arm nehmen, Die Nase voll haben, Ein Auge zudrücken, Kalte Füße bekommen, Die Ohren spitzen, Hals über Kopf, Schwein haben, Den Gürtel enger schnallen, Mit dem Kopf durch die Wand',
        2: 'Ins Fettnäpfchen treten, Zwei Fliegen mit einer Klappe schlagen, Den Kopf in den Sand stecken, Auf Wolke sieben schweben, Jemandem einen Bären aufbinden, Die Katze aus dem Sack lassen, Tomaten auf den Augen haben, Sich zum Affen machen, Das Eis brechen, Die Kuh vom Eis holen, Öl ins Feuer gießen, Mit dem falschen Fuß aufstehen',
        3: 'Den Nagel auf den Kopf treffen, Perlen vor die Säue werfen, Jemandem nicht das Wasser reichen können, Die Flinte ins Korn werfen, Um den heißen Brei herumreden, Nicht alle Tassen im Schrank haben, Einen Frosch im Hals haben, Da liegt der Hund begraben, Jemandem auf den Keks gehen, Die Radieschen von unten ansehen, Ich glaub mein Schwein pfeift, Leben wie Gott in Frankreich, Den Teufel an die Wand malen, Jemandem die Leviten lesen',
      },
      en: {
        name: 'Idioms',
        1: 'Fingers Crossed, Chin Up, Hand on Heart, Cold Feet, Turn a Blind Eye, All Ears, Head over Heels, Pulling Your Leg, Break a Leg, Tighten Your Belt, Over the Moon, Keep an Eye On',
        2: 'Spill the Beans, Kill Two Birds with One Stone, Bury Your Head in the Sand, Let the Cat out of the Bag, Break the Ice, Add Fuel to the Fire, Get up on the Wrong Side of the Bed, Cry over Spilled Milk, Bite the Bullet, Hit the Sack, Costs an Arm and a Leg, Raining Cats and Dogs',
        3: 'Hit the Nail on the Head, Beat Around the Bush, The Elephant in the Room, Once in a Blue Moon, Barking up the Wrong Tree, A Frog in Your Throat, Pushing up Daisies, When Pigs Fly, Bite Off More Than You Can Chew, The Ball Is in Your Court, A Piece of Cake, Jump on the Bandwagon, Walking on Eggshells, Let Sleeping Dogs Lie',
      },
    },
    {
      id: 'gefuehle', icon: '😵',
      de: {
        name: 'Gefühle',
        1: 'Glücklich, Traurig, Wütend, Müde, Verliebt, Ängstlich, Überrascht, Gelangweilt, Hungrig, Stolz, Ekel, Lachen, Weinen, Frieren',
        2: 'Eifersüchtig, Nervös, Verlegen, Erleichtert, Schadenfroh, Ungeduldig, Neugierig, Beleidigt, Verwirrt, Schüchtern, Misstrauisch, Euphorisch, Heimweh, Lampenfieber',
        3: 'Fremdschämen, Reue am Morgen danach, Torschlusspanik, Weltschmerz, Déjà-vu, FOMO, Gänsehaut, Zuckerschock, Sonntagsblues, Prüfungsangst, Schmetterlinge im Bauch, Wutausbruch beim Brettspiel, Hangry, Nostalgie',
      },
      en: {
        name: 'Feelings',
        1: 'Happy, Sad, Angry, Tired, In Love, Scared, Surprised, Bored, Hungry, Proud, Disgusted, Laughing, Crying, Freezing',
        2: 'Jealous, Nervous, Embarrassed, Relieved, Gloating, Impatient, Curious, Offended, Confused, Shy, Suspicious, Euphoric, Homesick, Stage Fright',
        3: 'Second-hand Embarrassment, Morning-after Regret, Midlife Crisis, Existential Dread, Déjà vu, FOMO, Goosebumps, Sugar Rush, Sunday Blues, Exam Anxiety, Rage Quitting, Losing It over a Board Game, Hangry, Nostalgia',
      },
    },
    {
      id: 'fantasie', icon: '🧚',
      de: {
        name: 'Fantasie & Märchen',
        1: 'Drache, Einhorn, Geist, Vampir, Fee, Riese, Zwerg, Meerjungfrau, Roboter, Alien, Werwolf, Engel, Teufel, Zauberstab',
        2: 'Fliegender Teppich, Kristallkugel, Zeitmaschine, Tarnumhang, Zaubertrank brauen, Dornröschen, Aschenputtel, Hänsel und Gretel, Rumpelstilzchen, Froschkönig, Schneewittchen, Der gestiefelte Kater, Wunderlampe, Besenritt',
        3: 'Bermudadreieck, Yeti, Ungeheuer von Loch Ness, Kobold mit Goldtopf, Phönix aus der Asche, Medusa, Zentaur, Golem, Gestaltwandler, Poltergeist, Teleportation, Zombie-Apokalypse, Hydra, Sandmann',
      },
      en: {
        name: 'Fantasy & Fairy Tales',
        1: 'Dragon, Unicorn, Ghost, Vampire, Fairy, Giant, Dwarf, Mermaid, Robot, Alien, Werewolf, Angel, Devil, Magic Wand',
        2: 'Flying Carpet, Crystal Ball, Time Machine, Invisibility Cloak, Brewing a Potion, Sleeping Beauty, Cinderella, Hansel and Gretel, Rumpelstiltskin, The Frog Prince, Snow White, Puss in Boots, Magic Lamp, Riding a Broomstick',
        3: 'Bermuda Triangle, Yeti, Loch Ness Monster, Leprechaun with a Pot of Gold, Phoenix Rising from the Ashes, Medusa, Centaur, Golem, Shapeshifter, Poltergeist, Teleportation, Zombie Apocalypse, Hydra, Sandman',
      },
    },
    {
      id: 'absurd', icon: '🤪',
      de: {
        name: 'Absurde Situationen',
        1: 'Auf einer Bananenschale ausrutschen, Von einer Biene gestochen, Schluckauf, Kaugummi im Haar, Tür vor der Nase zu, Hose geplatzt, Eis fällt runter, Gegen eine Glastür laufen, Im Aufzug stecken bleiben, Sonnenbrand, Zunge verbrannt, Wadenkrampf',
        2: 'Pinguin im Kühlschrank, Oma beim Fallschirmspringen, Hund klaut eine Wurst, Taube klaut Pommes, Vom Rasensprenger überrascht, Zahnpasta statt Sonnencreme, Im Kino einschlafen, Im Hamsterrad laufen, Stromausfall beim Duschen, Fliege im Auto, Barfuß auf heißem Sand, Selfie mit einem Bären, Mit Handschuhen am Handy tippen, Niesen mit einem Teller Suppe',
        3: 'Ein Wettrennen gegen eine Schnecke verlieren, Ein Huhn hypnotisieren, Opa macht einen TikTok-Tanz, Eine Giraffe im Smart einparken, Dem Kühlschrank von Liebeskummer erzählen, Ein Elefant beim Ballett, Toast der nicht aus dem Toaster will, Ein Fisch fährt Fahrrad, Pizza per Brieftaube bestellen, Einem Kraken die Hand schütteln, Mit einem Kaktus kuscheln, Ein Dinosaurier macht Liegestütze, Ein tanzender Staubsauger, Ein Igel bläst einen Luftballon auf',
      },
      en: {
        name: 'Absurd Situations',
        1: 'Slipping on a Banana Peel, Stung by a Bee, Hiccups, Gum in Your Hair, Door Slammed in Your Face, Ripped Trousers, Dropping Your Ice Cream, Walking into a Glass Door, Stuck in an Elevator, Sunburn, Burning Your Tongue, Leg Cramp',
        2: 'Penguin in the Fridge, Grandma Skydiving, Dog Stealing a Sausage, Pigeon Stealing Fries, Surprised by a Sprinkler, Toothpaste Instead of Sunscreen, Falling Asleep in the Cinema, Running in a Hamster Wheel, Power Cut in the Shower, Fly Trapped in the Car, Barefoot on Hot Sand, Selfie with a Bear, Typing on a Phone with Gloves, Sneezing While Holding Soup',
        3: 'Losing a Race to a Snail, Hypnotizing a Chicken, Grandpa Doing a TikTok Dance, Parking a Giraffe in a Smart Car, Telling the Fridge About Your Breakup, Elephant Doing Ballet, Toast That Won’t Pop Up, Fish Riding a Bicycle, Ordering Pizza by Carrier Pigeon, Shaking Hands with an Octopus, Cuddling a Cactus, Dinosaur Doing Push-ups, Dancing Vacuum Cleaner, Hedgehog Blowing Up a Balloon',
      },
    },
    {
      id: 'party', icon: '🎉',
      de: {
        name: 'Party & Nachtleben',
        1: 'Anstoßen, Karaoke, Schunkeln, Luftballon, Geburtstagskuchen, Konfetti, Polonaise, Discokugel, Selfie, Shot trinken, Bierpong, Flaschendrehen, Kater, Feuerwerk',
        2: 'Limbo, Luftgitarre, Crowdsurfing, Stagediving, Moonwalk, Macarena, Twerken, Türsteher, Junggesellenabschied, Kostümparty, Polaroid-Foto, Nebelmaschine, Bierdeckel balancieren, Champagnerdusche',
        3: 'Der letzte Gast, Peinlicher Tanz der Eltern, Den Ex auf der Party treffen, Den Taxifahrer volllabern, Döner um 4 Uhr, Mit Schuhen in der Hand nach Hause, Mitsingen ohne den Text zu kennen, Heimlich die Musik wechseln, Flunkyball, Tequila mit Salz und Zitrone, Ein Trinkspiel erklären, Beim Karaoke jeden Ton verfehlen, Photobomben, Auf der Party einschlafen',
      },
      en: {
        name: 'Party & Nightlife',
        1: 'Toasting, Karaoke, Slow Dance, Balloon, Birthday Cake, Confetti, Conga Line, Disco Ball, Selfie, Taking a Shot, Beer Pong, Spin the Bottle, Hangover, Fireworks',
        2: 'Limbo, Air Guitar, Crowd Surfing, Stage Diving, Moonwalk, Macarena, Twerking, Bouncer, Bachelor Party, Costume Party, Polaroid Photo, Fog Machine, Balancing a Beer Mat, Champagne Shower',
        3: 'The Last Guest, Parents’ Embarrassing Dance, Meeting Your Ex at a Party, Talking the Taxi Driver’s Ear Off, Kebab at 4 AM, Walking Home Carrying Your Shoes, Singing Along Without Knowing the Words, Secretly Changing the Music, Flip Cup, Tequila with Salt and Lime, Explaining a Drinking Game, Missing Every Karaoke Note, Photobombing, Falling Asleep at the Party',
      },
    },
    {
      id: 'saufen', icon: '🍻',
      de: {
        name: 'Saufspiele & Kater',
        1: 'Exen, Bier mit dem Feuerzeug öffnen, Kopfschmerztablette, Sonnenbrille am Morgen danach, Lallen, Schwanken, Kotzen, Katerfrühstück, Rollmops, Bierstiefel, Weinflasche entkorken, Bier zapfen, Strohhalm im Weinkarton, Schluckauf vom Sekt',
        2: 'Kings Cup, Ich hab noch nie, Wahrheit oder Pflicht, Busfahrer, Bierkastenrennen, Bierbong, Wasserfall, Konterbier, Filmriss, Fotos vom Vorabend anschauen, Döner gegen den Kater, Auf den Badfliesen schlafen, Aspirin in Wasser auflösen, Die Kloschüssel umarmen',
        3: 'Kotzen nach dem Döner, Die Welt dreht sich beim Hinlegen, Einen Fuß aus dem Bett gegen das Karussell, Nie wieder Alkohol schwören, Schuhe im Kühlschrank finden, Neben einem Leitkegel aufwachen, Auf einer fremden Couch aufwachen, Mit Edding im Gesicht aufwachen, Betrunken dem Ex schreiben, Den besten Freund nach Hause tragen, Bierdusche auf dem Festival, Verkatert auf der Arbeit, Beim Saufspiel die Regeln vergessen, Sonntags um 15 Uhr aufwachen',
      },
      en: {
        name: 'Drinking Games & Hangovers',
        1: 'Chugging, Opening a Beer with a Lighter, Painkiller, Sunglasses the Morning After, Slurring, Swaying, Throwing Up, Greasy Hangover Breakfast, Beer Boot, Uncorking a Wine Bottle, Pulling a Pint, Boxed Wine with a Straw, Champagne Hiccups, Jägerbomb',
        2: 'Kings Cup, Never Have I Ever, Truth or Dare, Ride the Bus, Keg Stand, Beer Bong, Waterfall, Hair of the Dog, Blackout, Checking Photos from Last Night, Kebab Cure, Sleeping on the Bathroom Floor, Dissolving an Aspirin, Hugging the Toilet',
        3: 'Throwing Up After a Kebab, The Room Spins When You Lie Down, One Foot on the Floor to Stop the Spins, Swearing Never to Drink Again, Finding Your Shoes in the Fridge, Waking Up Next to a Traffic Cone, Waking Up on a Stranger’s Couch, Waking Up with Marker on Your Face, Drunk-Texting Your Ex, Carrying Your Friend Home, Beer Shower at a Festival, Hungover at Work, Forgetting the Rules of the Drinking Game, Waking Up at 3 PM on Sunday',
      },
    },
    {
      id: 'technik', icon: '📱',
      de: {
        name: 'Technik & Internet',
        1: 'Handy, Computer, Fernseher, Kamera, Kopfhörer, Fernbedienung, Drucker, Videospiel, Taschenrechner, Mikrofon, Taschenlampe, Wecker, Staubsaugerroboter, Selfiestick',
        2: 'Akku leer, WLAN suchen, Videocall mit Verzögerung, Drohne steuern, VR-Brille, Autokorrektur, Passwort vergessen, Update installieren, Sprachnachricht, Smartwatch, Display zerbrochen, Selfie mit Filter, Online-Shopping, Livestream',
        3: 'Künstliche Intelligenz, Bluescreen, Cookies akzeptieren, Captcha lösen, Kabelsalat, Vergessen das Mikro stummzuschalten, Ladekabel zu kurz, Shitstorm, Algorithmus, Kryptowährung, Endlos scrollen, Unboxing-Video, Gruppenchat mit 200 ungelesenen Nachrichten, Router neu starten',
      },
      en: {
        name: 'Tech & Internet',
        1: 'Phone, Computer, TV, Camera, Headphones, Remote Control, Printer, Video Game, Calculator, Microphone, Flashlight, Alarm Clock, Robot Vacuum, Selfie Stick',
        2: 'Battery Dead, Searching for Wi-Fi, Laggy Video Call, Flying a Drone, VR Headset, Autocorrect, Forgotten Password, Installing an Update, Voice Message, Smartwatch, Cracked Screen, Selfie with a Filter, Online Shopping, Livestream',
        3: 'Artificial Intelligence, Blue Screen of Death, Accepting Cookies, Solving a Captcha, Cable Mess, Forgetting to Mute Yourself, Charging Cable Too Short, Shitstorm, Algorithm, Cryptocurrency, Doomscrolling, Unboxing Video, Group Chat with 200 Unread Messages, Restarting the Router',
      },
    },
    {
      id: 'games', icon: '🎮',
      de: {
        name: 'Videospiele',
        1: 'Super Mario, Tetris, Pac-Man, Minecraft, Pokémon, Mario Kart, Angry Birds, FIFA, Snake auf dem Nokia, Pong, Wii-Sports-Bowling, Candy Crush, Fruit Ninja, Just Dance',
        2: 'Sonic, Donkey Kong, Space Invaders, Guitar Hero, Street Fighter, Die Sims, Among Us, Flappy Bird, Temple Run, Subway Surfers, Pokémon Go, Call of Duty, GTA, Tamagotchi, Fortnite',
        3: 'Zelda, Lara Croft, Assassin’s Creed, Need for Speed, Animal Crossing, World of Warcraft, Rocket League, Mortal Kombat, Game Over, Level Up, Endgegner, Vergessen zu speichern, Wild auf alle Knöpfe drücken, Extraleben einsammeln',
      },
      en: {
        name: 'Video Games',
        1: 'Super Mario, Tetris, Pac-Man, Minecraft, Pokémon, Mario Kart, Angry Birds, FIFA, Snake on a Nokia, Pong, Wii Sports Bowling, Candy Crush, Fruit Ninja, Just Dance',
        2: 'Sonic, Donkey Kong, Space Invaders, Guitar Hero, Street Fighter, The Sims, Among Us, Flappy Bird, Temple Run, Subway Surfers, Pokémon Go, Call of Duty, GTA, Tamagotchi, Fortnite',
        3: 'Zelda, Lara Croft, Assassin’s Creed, Need for Speed, Animal Crossing, World of Warcraft, Rocket League, Mortal Kombat, Game Over, Level Up, Final Boss, Forgetting to Save, Button Mashing, Collecting an Extra Life',
      },
    },
    {
      id: 'reisen', icon: '✈️',
      de: {
        name: 'Reisen & Orte',
        1: 'Flugzeug, Strand, Koffer packen, Zelten, Zug, Schiff, Berge, Hotel, Sonnenbaden, Wandern, Taxi, Pass, Postkarte, Landkarte',
        2: 'Eiffelturm, Pyramiden, Schiefer Turm von Pisa, Freiheitsstatue, Chinesische Mauer, Sicherheitskontrolle am Flughafen, Jetlag, Gondel in Venedig, Kamelreiten, Safari, Iglu, Wüste, Vulkan, Seekrank',
        3: 'Stonehenge, Oktoberfest, Big Ben, Mount Rushmore, Brandenburger Tor, Stierlauf in Pamplona, Am Kofferband ohne eigenen Koffer, Turbulenzen, Schnarcher im Hostel, Touristenfalle, Polarlichter, Kreuzfahrt mit Seekrankheit, Tempel in Angkor Wat, Machu Picchu',
      },
      en: {
        name: 'Travel & Places',
        1: 'Airplane, Beach, Packing a Suitcase, Camping, Train, Ship, Mountains, Hotel, Sunbathing, Hiking, Taxi, Passport, Postcard, Map',
        2: 'Eiffel Tower, Pyramids, Leaning Tower of Pisa, Statue of Liberty, Great Wall of China, Airport Security, Jet Lag, Gondola in Venice, Camel Ride, Safari, Igloo, Desert, Volcano, Seasick',
        3: 'Stonehenge, Oktoberfest, Big Ben, Mount Rushmore, Brandenburg Gate, Running of the Bulls, Baggage Carousel Without Your Bag, Turbulence, Hostel Snorer, Tourist Trap, Northern Lights, Cruise with Seasickness, Angkor Wat, Machu Picchu',
      },
    },
    {
      id: 'musik', icon: '🎸',
      de: {
        name: 'Musik',
        1: 'Gitarre, Klavier, Schlagzeug, Geige, Trompete, Singen, Flöte, Mundharmonika, Konzert, Rockstar, Ballett, Oper, Rap, Kopfhörer aufsetzen',
        2: 'Harfe, Saxophon, Dudelsack, Triangel, Beatboxen, Headbangen, Jodeln, Posaune, Akkordeon, Kontrabass, Xylophon, Opernsängerin, Chorprobe, Dirigieren',
        3: 'Orchester stimmt sich ein, Luftschlagzeug, Moshpit, Ententanz, YMCA, Gangnam Style, Das Phantom der Oper, Schlagerparty, Theremin, Alphorn, Tuba in der Marschkapelle, Bohemian Rhapsody, Ein Plattenspieler kratzt, Musical',
      },
      en: {
        name: 'Music',
        1: 'Guitar, Piano, Drums, Violin, Trumpet, Singing, Flute, Harmonica, Concert, Rock Star, Ballet, Opera, Rap, Putting on Headphones',
        2: 'Harp, Saxophone, Bagpipes, Triangle, Beatboxing, Headbanging, Yodeling, Trombone, Accordion, Double Bass, Xylophone, Opera Singer, Choir Practice, Conducting',
        3: 'Orchestra Tuning Up, Air Drums, Mosh Pit, Chicken Dance, YMCA, Gangnam Style, The Phantom of the Opera, Disco Night, Theremin, Alphorn, Tuba in a Marching Band, Bohemian Rhapsody, Scratching a Record, Musical',
      },
    },
    {
      id: 'adult', icon: '🔞', adult: true,
      de: {
        name: '18+ Pikant',
        1: 'Küssen, Flirten, Zwinkern, Dessous, Knutschfleck, Nacktbaden, Date, Kondom, Handschellen, Augenbinde, Peitsche, Massageöl, Erdbeeren mit Sahne, Strip-Poker',
        2: 'Striptease, Lapdance, Walk of Shame, One-Night-Stand, Tinder-Swipe, Dirty Talk, Sexting, Quickie, Morgenlatte, BH mit einer Hand öffnen, Liebesbrief, Seitensprung, Klaps auf den Po, Rollenspiel',
        3: 'Kamasutra, Swingerclub, Fesselspiele, Von den Eltern erwischt werden, Nacktfoto an die falsche Person schicken, Kondom mit dem Mund überziehen, Tantra-Massage, Liebesschaukel, Pole Dance, Fifty Shades of Grey, Nacktscanner am Flughafen, Einkauf im Sexshop, Vorspiel, Bettgeflüster',
      },
      en: {
        name: '18+ Spicy',
        1: 'Kissing, Flirting, Winking, Lingerie, Hickey, Skinny Dipping, Date, Condom, Handcuffs, Blindfold, Whip, Massage Oil, Strawberries and Cream, Strip Poker',
        2: 'Striptease, Lap Dance, Walk of Shame, One-Night Stand, Tinder Swipe, Dirty Talk, Sexting, Quickie, Morning Wood, Unhooking a Bra with One Hand, Love Letter, Affair, Spanking, Role Play',
        3: 'Kama Sutra, Swingers Club, Bondage, Caught by Your Parents, Sending a Nude to the Wrong Person, Putting on a Condom with Your Mouth, Tantric Massage, Sex Swing, Pole Dance, Fifty Shades of Grey, Airport Body Scanner, Shopping at a Sex Shop, Foreplay, Pillow Talk',
      },
    },
  ];

  /*
   * Spielmodi. „classic“ nutzt die Kategorien oben, die anderen haben eigene,
   * passende Begriffe. „adult“ wird nur genutzt, wenn 18+ aktiviert ist
   * (Schwierigkeit per „:Zahl“, sonst 2).
   */
  const MODES = [
    {
      id: 'classic', icon: '🎭',
      de: { name: 'Klassisch', desc: 'Eine Person spielt den Begriff ohne Worte vor.' },
      en: { name: 'Classic', desc: 'One person acts out the word without speaking.' },
    },
    {
      id: 'partner', icon: '👯',
      de: {
        name: 'Partner-Pantomime',
        desc: 'Zwei Personen aus dem Team spielen den Begriff gemeinsam vor – ohne Worte.',
        1: 'Tango tanzen, Tauziehen, Händeschütteln, Huckepack tragen, Wippe, Kissenschlacht, Armdrücken, Schere Stein Papier, Hochzeit, Fangen spielen, Schubkarrenrennen, Boxkampf, Tischtennis spielen, Schneeballschlacht',
        2: 'Beim Friseur, Beim Zahnarzt, Tandem fahren, Rudern im Zweier, Heiratsantrag, Polizeikontrolle, Massage, Fotoshooting, Zaubertrick mit Assistentin, Tanzstunde, Kellner und Gast, Arzt und Patient, Ruderboot kentert, Siamesische Zwillinge',
        3: 'Eiskunstlauf-Paar, Spiegelbild nachmachen, Pferdekostüm mit zwei Personen, Trapeznummer im Zirkus, Hypnose-Show, Erste Hilfe, Synchronspringen, Rettung aus dem Wasser, Streit ums letzte Stück Pizza, Ehepaar baut IKEA-Schrank auf, Tanz auf der Titanic, Rodeo-Reiten, Bauchredner mit Puppe, Bankraub mit Fluchtwagen',
        adult: 'Lapdance:2, Löffelchen liegen:1, Knutschen im Kino:1, Dirty-Dancing-Hebefigur:2, Beim Fremdgehen erwischt:3, Erotische Massage:2, Gemeinsamer Walk of Shame:3, Tantra-Yoga:3',
      },
      en: {
        name: 'Partner Charades',
        desc: 'Two people from the team act out the word together – no talking.',
        1: 'Dancing the Tango, Tug of War, Shaking Hands, Piggyback Ride, Seesaw, Pillow Fight, Arm Wrestling, Rock Paper Scissors, Wedding, Playing Tag, Wheelbarrow Race, Boxing Match, Playing Ping Pong, Snowball Fight',
        2: 'At the Hairdresser, At the Dentist, Riding a Tandem, Rowing a Double, Marriage Proposal, Traffic Stop, Massage, Photo Shoot, Magic Trick with an Assistant, Dance Lesson, Waiter and Guest, Doctor and Patient, Capsizing Rowboat, Conjoined Twins',
        3: 'Figure Skating Pair, Mirror Image, Two-Person Horse Costume, Circus Trapeze Act, Hypnosis Show, First Aid, Synchronized Diving, Water Rescue, Fighting over the Last Slice of Pizza, Couple Assembling IKEA Furniture, Dancing on the Titanic, Rodeo Riding, Ventriloquist with a Dummy, Bank Robbery with Getaway Car',
        adult: 'Lap Dance:2, Spooning:1, Making Out in the Cinema:1, Dirty Dancing Lift:2, Caught Cheating:3, Sensual Massage:2, Walk of Shame Together:3, Tantric Yoga:3',
      },
    },
    {
      id: 'puppet', icon: '🪆',
      de: {
        name: 'Marionette',
        desc: 'Eine Person ist die Marionette und bewegt sich nicht selbst. Der Puppenspieler formt und bewegt sie, bis der Begriff erkennbar ist.',
        1: 'Gewichtheben, Bowling, Gitarre spielen, Selfie machen, Zähneputzen, Golf spielen, Angeln, Bodybuilder-Pose, Schwimmen, Superman fliegt, Boxen, Skifahren, Roboter, Kellner mit Tablett',
        2: 'Michael Jackson, Freiheitsstatue, Usain-Bolt-Pose, Der Denker, Kranich-Kick aus Karate Kid, Dirigent, Yoga-Baum, Model auf dem Laufsteg, Surfen, Zombie, Elvis, Breakdance, Bogenschießen, Pirouette',
        3: 'Mona Lisa, Titanic-Pose am Bug, Kleopatra, Der Schrei, Pinocchios Nase wächst, Matrix-Ausweichen, Darth Vader, Napoleon, Ägyptischer Pharao, Ballerina, Ritter beim Turnier, Gollum, Charlie Chaplin, Discofox',
        adult: 'Poledance:2, Striptease:2, Pin-up-Girl:2, Feuerwehrmann-Kalender:2, Bauchtanz:1, Twerken:1, Playboy-Pose:3, Baywatch-Lauf am Strand:2',
      },
      en: {
        name: 'Puppet Charades',
        desc: 'One person is the puppet and may not move by themselves. The puppeteer shapes and moves them until the word is clear.',
        1: 'Weightlifting, Bowling, Playing Guitar, Taking a Selfie, Brushing Teeth, Playing Golf, Fishing, Bodybuilder Pose, Swimming, Superman Flying, Boxing, Skiing, Robot, Waiter with a Tray',
        2: 'Michael Jackson, Statue of Liberty, Usain Bolt Pose, The Thinker, Karate Kid Crane Kick, Conductor, Yoga Tree Pose, Catwalk Model, Surfing, Zombie, Elvis, Breakdance, Archery, Pirouette',
        3: 'Mona Lisa, Titanic Pose on the Bow, Cleopatra, The Scream, Pinocchio’s Nose Growing, Matrix Dodge, Darth Vader, Napoleon, Egyptian Pharaoh, Ballerina, Jousting Knight, Gollum, Charlie Chaplin, Disco Dancing',
        adult: 'Pole Dance:2, Striptease:2, Pin-up Girl:2, Firefighter Calendar:2, Belly Dance:1, Twerking:1, Playboy Pose:3, Baywatch Beach Run:2',
      },
    },
    {
      id: 'sound', icon: '🔊',
      de: {
        name: 'Geräusche',
        desc: 'Nur Geräusche! Keine Wörter und keine Gesten – Hände hinter den Rücken.',
        1: 'Hund, Katze, Kuh, Hahn, Auto, Motorrad, Zug, Telefon, Feuerwehr, Uhr, Regen, Gewitter, Schaf, Baby',
        2: 'Staubsauger, Mikrowelle, Kaffeemaschine, Rasenmäher, Hubschrauber, Ente, Esel, Pferd, Dusche, Zahnarztbohrer, Flasche öffnen, Eiswürfel im Glas, Popcorn, Wecker',
        3: 'Modem aus den 90ern, Faxgerät, Windows-Startsound, Dinosaurier, Delfin, Druckluftbremse eines LKW, Achterbahn, Fußballstadion, Fliege im Zimmer, Quietschende Tür, Tischtennis, Kreissäge, Walgesang, Western-Duell',
        adult: 'Quietschendes Bett:1, Nachbarn durch die dünne Wand:2, Peitschenknall:2, Wasserbett:3, Sektkorken im Whirlpool:3',
      },
      en: {
        name: 'Sounds Only',
        desc: 'Only sounds! No words and no gestures – hands behind your back.',
        1: 'Dog, Cat, Cow, Rooster, Car, Motorbike, Train, Telephone, Fire Engine, Clock, Rain, Thunderstorm, Sheep, Baby',
        2: 'Vacuum Cleaner, Microwave, Coffee Machine, Lawn Mower, Helicopter, Duck, Donkey, Horse, Shower, Dentist’s Drill, Opening a Bottle, Ice Cubes in a Glass, Popcorn, Alarm Clock',
        3: 'Dial-up Modem, Fax Machine, Windows Startup Sound, Dinosaur, Dolphin, Truck Air Brakes, Roller Coaster, Football Stadium, Fly in the Room, Creaky Door, Ping Pong, Circular Saw, Whale Song, Western Showdown',
        adult: 'Squeaky Bed:1, Neighbours Through Thin Walls:2, Whip Crack:2, Waterbed:3, Champagne Cork in a Hot Tub:3',
      },
    },
  ];

  /** Begriffe eines Spezialmodus als [{ w, d }] (classic -> leer, nutzt die Kategorien). */
  function modeWords(mode, lang, adult) {
    const L = mode[lang];
    const out = [];
    for (const d of [1, 2, 3]) {
      for (const w of String(L[d] || '').split(',')) if (w.trim()) out.push({ w: w.trim(), d });
    }
    if (adult) {
      for (const item of String(L.adult || '').split(',')) {
        const [w, d] = item.split(':');
        if (w && w.trim()) out.push({ w: w.trim(), d: Number(d) || 2, adult: true });
      }
    }
    return out;
  }

  /** Liefert alle Begriffe einer Kategorie als [{ w, d }]. */
  function wordsOf(cat, lang) {
    const out = [];
    for (const d of [1, 2, 3]) {
      for (const w of String(cat[lang][d] || '').split(',')) {
        const t = w.trim();
        if (t) out.push({ w: t, d });
      }
    }
    return out;
  }

  const api = { CATEGORIES, MODES, wordsOf, modeWords };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.PANTO_WORDS = api;
})(typeof self !== 'undefined' ? self : this);
