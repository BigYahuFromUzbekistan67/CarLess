// CarLess - Daily Drive Question Pool (30 distinct automotive categories, audited rarity tiers)
// Every answer in a question is valid. Points depend on true rarity: 10 / 30 / 60 / 85 / 100.
// Exactly ONE ultra-rare answer sits at the 100-pt Redline tier per question.
// Aliases are separated by "|" (first entry is always the canonical display name).

const RARE_TIERS = {
  10:  { name: "Cruise",  color: "#94a3b8", rpm: 2200 },
  30:  { name: "Street",  color: "#38bdf8", rpm: 4000 },
  60:  { name: "Sport",   color: "#a78bfa", rpm: 6200 },
  85:  { name: "Track",   color: "#f97316", rpm: 7900 },
  100: { name: "Redline", color: "#f43f5e", rpm: 9000 }
};

const RARE_QUESTIONS = [
  {
    id: "brands-italy", type: "🇮🇹 Italian Brands",
    prompt: "Name a car manufacturer from Italy.",
    answers: {
      10:  ["Ferrari", "Lamborghini", "Fiat"],
      30:  ["Maserati", "Alfa Romeo|Alfa", "Pagani"],
      60:  ["Lancia", "Abarth", "De Tomaso|DeTomaso", "Pininfarina|Automobili Pininfarina", "Iveco", "Bertone", "Zagato", "Italdesign"],
      85:  ["Dallara", "DR Automobiles|DR", "Iso|Iso Rivolta", "Bizzarrini", "Autobianchi", "Innocenti", "OSCA", "Cisitalia", "ATS|Automobili Turismo e Sport", "Siata", "Moretti", "Qvale", "Fornasari", "Kimera"],
      100: ["Cizeta|Cizeta-Moroder"]
    }
  },
  {
    id: "brands-germany", type: "🇩🇪 German Brands",
    prompt: "Name a car manufacturer from Germany.",
    answers: {
      10:  ["BMW", "Mercedes-Benz|Mercedes|MB", "Audi", "Volkswagen|VW", "Porsche"],
      30:  ["Opel", "Smart", "Maybach"],
      60:  ["Alpina", "Ruf", "Trabant", "Wartburg", "Borgward", "NSU", "Auto Union", "Brabus", "Mansory", "ABT"],
      85:  ["Gumpert|Apollo|Apollo Automobil", "Wiesmann", "Horch", "DKW", "Wanderer", "Bitter", "Artega", "Melkus", "Glas", "Goggomobil", "Lloyd", "Messerschmitt", "Barkas"],
      100: ["Isdera"]
    }
  },
  {
    id: "brands-japan", type: "🇯🇵 Japanese Brands",
    prompt: "Name a car manufacturer from Japan.",
    answers: {
      10:  ["Toyota", "Honda", "Nissan"],
      30:  ["Mazda", "Subaru", "Mitsubishi", "Suzuki", "Lexus"],
      60:  ["Infiniti", "Acura", "Daihatsu", "Isuzu", "Datsun", "Scion"],
      85:  ["Mitsuoka", "Hino", "UD Trucks", "Autozam", "Eunos", "Efini", "Prince|Prince Motor Company", "Dome", "Aspark", "GLM", "Kurogane", "Ohta", "Autech"],
      100: ["Tommykaira|Tommy Kaira"]
    }
  },
  {
    id: "brands-uk", type: "🇬🇧 British Brands",
    prompt: "Name a car manufacturer from the United Kingdom.",
    answers: {
      10:  ["Aston Martin", "Rolls-Royce|Rolls Royce", "Bentley", "Jaguar", "Land Rover", "Mini"],
      30:  ["McLaren", "Lotus", "Vauxhall", "MG", "Rover"],
      60:  ["TVR", "Caterham", "Morgan", "Triumph", "Austin", "Morris", "Austin-Healey|Austin Healey", "Ariel", "Radical", "BAC|Briggs Automotive Company", "Reliant", "INEOS|Ineos Automotive"],
      85:  ["Noble", "Ginetta", "Jensen", "Bristol", "Alvis", "AC|AC Cars", "Lagonda", "Daimler", "Lister", "Ultima", "Westfield", "Marcos", "Hillman", "Sunbeam", "Humber", "Wolseley", "Riley", "Singer", "Standard", "Elva", "Allard", "Frazer Nash", "Vanden Plas"],
      100: ["Gordon Keeble|Gordon-Keeble"]
    }
  },
  {
    id: "brands-france", type: "🇫🇷 French Brands",
    prompt: "Name a car manufacturer from France.",
    answers: {
      10:  ["Renault", "Peugeot", "Citroën|Citroen"],
      30:  ["Bugatti", "Alpine", "DS Automobiles|DS"],
      60:  ["Simca", "Talbot", "Matra", "Ligier", "Aixam", "Venturi", "Panhard", "Microcar"],
      85:  ["Delahaye", "Delage", "Voisin|Avions Voisin", "Hotchkiss", "Amilcar", "Salmson", "Mega", "PGO", "Hommell", "Secma", "Chenard-Walcker|Chenard Walcker", "Lorraine-Dietrich|Lorraine Dietrich", "De Dion-Bouton", "René Bonnet|Rene Bonnet", "DB|Deutsch-Bonnet"],
      100: ["Facel Vega"]
    }
  },
  {
    id: "brakes", type: "🛑 Braking System",
    prompt: "Name a component of a car's braking system.",
    answers: {
      10:  ["Brake pad|Brake pads|Pad|Pads", "Brake disc|Brake rotor|Disc|Rotor|Rotors", "Brake caliper|Caliper|Calipers"],
      30:  ["Brake fluid", "Brake pedal", "Handbrake|Parking brake|Hand brake|E-brake|Emergency brake", "Brake line|Brake lines|Brake hose|Brake hoses", "Brake drum|Drum", "ABS|ABS sensor|Wheel speed sensor", "Master cylinder"],
      60:  ["Brake shoe|Brake shoes", "Brake booster|Vacuum booster|Servo", "Caliper piston|Brake piston", "Brake reservoir|Fluid reservoir", "Bleeder screw|Bleed nipple|Bleeder valve", "Handbrake cable|Parking brake cable", "ABS pump|ABS module"],
      85:  ["Wheel cylinder", "Caliper bracket|Carrier", "Slide pin|Guide pin", "Brake light switch|Brake pedal switch", "Wear sensor|Brake pad wear sensor", "Dust shield|Backing plate", "Anti-rattle clip|Brake shim|Shim", "Return spring|Hold-down spring", "Residual pressure valve", "Electronic parking brake|EPB actuator", "Banjo bolt", "Brake cooling duct|Brake duct"],
      100: ["Proportioning valve|Brake proportioning valve"]
    }
  },
  {
    id: "engine-parts", type: "⚙️ Engine Internals",
    prompt: "Name a part of an internal combustion engine.",
    answers: {
      10:  ["Piston|Pistons", "Spark plug|Spark plugs", "Crankshaft|Crank", "Cylinder|Cylinders", "Camshaft|Cam"],
      30:  ["Valve|Valves|Intake valve|Exhaust valve", "Connecting rod|Con rod|Conrod", "Timing belt|Timing chain", "Oil pump", "Head gasket", "Flywheel", "Cylinder head", "Engine block|Cylinder block", "Oil filter"],
      60:  ["Rocker arm", "Lifter|Tappet|Valve lifter|Hydraulic lifter", "Oil pan|Sump", "Intake manifold", "Exhaust manifold", "Throttle body", "Fuel injector|Injector", "Valve cover|Rocker cover", "Pushrod", "Timing gear|Cam gear", "Tensioner|Belt tensioner", "Glow plug", "Ignition coil|Coil pack", "Distributor", "Carburetor|Carburettor", "Fuel rail", "Balance shaft", "Water pump", "Alternator", "Starter motor|Starter", "Thermostat", "Radiator", "Serpentine belt|Drive belt"],
      85:  ["Piston ring|Piston rings", "Gudgeon pin|Wrist pin|Piston pin", "Harmonic balancer|Crank damper|Crankshaft pulley", "Valve spring", "Main bearing|Rod bearing|Journal bearing", "Valve guide", "Valve seat", "Valve stem seal", "Freeze plug|Core plug", "Oil cooler", "PCV valve", "Knock sensor", "Crank position sensor|Cam position sensor", "Oil pickup tube", "Windage tray|Baffle plate", "Dry sump"],
      100: ["Valve keeper|Valve collet|Collet|Valve retainer"]
    }
  },
  {
    id: "suspension-parts", type: "🔩 Suspension & Chassis",
    prompt: "Name a component of a car's suspension system.",
    answers: {
      10:  ["Shock absorber|Shock|Shocks|Damper|Dampers", "Coil spring|Spring|Springs", "Strut|Struts|Coilover|Coilovers"],
      30:  ["Control arm|Wishbone|A-arm|Lower control arm|Upper control arm", "Sway bar|Anti-roll bar|Stabilizer bar|ARB", "Bushing|Bushings", "Ball joint", "Air suspension|Air spring", "Wheel bearing", "Wheel hub|Hub"],
      60:  ["Leaf spring", "Torsion bar", "Tie rod|Tie rod end|Track rod", "Steering knuckle|Upright|Spindle", "Subframe", "Strut mount|Top mount|Camber plate", "Trailing arm", "Strut tower bar|Strut brace", "Drop link|End link|Sway bar link", "Steering rack", "Lateral link"],
      85:  ["Panhard rod|Track bar", "Watts linkage|Watt's linkage", "Bump stop|Jounce bumper", "Dust boot|Gaiter", "Helper spring|Tender spring", "Pushrod|Pullrod", "Bellcrank|Rocker", "De Dion tube", "Torsion beam|Twist beam", "Kingpin", "Shackle", "U-bolt", "Radius rod|Tension rod", "Toe link|Camber arm", "Pitman arm", "Idler arm", "Active damper|MagneRide"],
      100: ["Heave spring|Third spring"]
    }
  },
  {
    id: "drivetrain-parts", type: "⛓️ Transmission & Drivetrain",
    prompt: "Name a part of a car's transmission or drivetrain.",
    answers: {
      10:  ["Clutch", "Gearbox|Transmission", "Differential|Diff", "Axle|Half shaft|Axle shaft"],
      30:  ["Driveshaft|Prop shaft|Propeller shaft", "Flywheel", "Torque converter", "CV joint|CV axle", "Shifter|Shift knob|Gear stick|Gear lever", "Clutch pedal", "Clutch disc|Clutch plate", "Paddle shifter|Paddles"],
      60:  ["Synchronizer|Synchro|Synchromesh", "Pressure plate", "Throwout bearing|Release bearing", "Transfer case", "Input shaft", "Output shaft", "Countershaft|Layshaft", "Ring gear|Crown wheel", "Pinion gear|Pinion", "Universal joint|U-joint", "Clutch master cylinder", "Clutch slave cylinder", "Dual-mass flywheel|DMF", "Limited-slip differential|LSD|Torsen", "Transaxle", "Haldex|Haldex coupling"],
      85:  ["Planetary gearset|Planetary gear|Sun gear", "Bellhousing|Bell housing", "Shift fork|Selector fork", "Pilot bearing|Spigot bearing", "Shift linkage|Shift cable", "Spider gear|Spider gears", "Flex disc|Guibo|Giubo", "Viscous coupling", "Valve body", "Mechatronic unit", "Center differential", "Overdrive unit", "Detent ball", "Locking hub"],
      100: ["Dog ring|Dog clutch"]
    }
  },
  {
    id: "exhaust-intake", type: "💨 Exhaust & Induction",
    prompt: "Name a part of a car's exhaust or air intake system.",
    answers: {
      10:  ["Turbocharger|Turbo", "Muffler|Silencer", "Air filter|Cold air intake|Cone filter", "Exhaust pipe|Tailpipe|Exhaust tip"],
      30:  ["Catalytic converter|Cat", "Intercooler|Charge cooler", "Supercharger|Blower", "Exhaust manifold|Headers", "Throttle body", "Intake manifold", "Airbox|Air box"],
      60:  ["Wastegate|External wastegate", "Blow-off valve|BOV|Diverter valve|Dump valve", "Oxygen sensor|O2 sensor|Lambda sensor", "MAF sensor|Mass airflow sensor", "Resonator", "Downpipe", "Mid-pipe|Midpipe|X-pipe|H-pipe|Y-pipe", "DPF|Diesel particulate filter", "EGR valve|EGR cooler", "Compressor wheel", "Turbine wheel", "Boost controller", "Snorkel"],
      85:  ["MAP sensor", "GPF|Gasoline particulate filter|OPF", "Plenum|Intake plenum", "Velocity stack|Trumpet|ITB|Individual throttle bodies", "Flex pipe|Flex joint", "Heat shield|Exhaust wrap", "V-band clamp", "Oil catch can|Catch can", "Secondary air pump", "Valved exhaust|Exhaust cutout", "Anti-lag valve", "Water-methanol injection", "Swirl flap", "Variable geometry vanes|VGT", "Exhaust hanger", "Exhaust gasket"],
      100: ["Helmholtz resonator"]
    }
  },
  {
    id: "f1-champs", type: "🏆 F1 World Champions",
    prompt: "Name a Formula 1 World Drivers' Champion.",
    answers: {
      10:  ["Lewis Hamilton|Hamilton", "Michael Schumacher|Schumacher", "Max Verstappen|Verstappen", "Sebastian Vettel|Vettel", "Ayrton Senna|Senna"],
      30:  ["Fernando Alonso|Alonso", "Alain Prost|Prost", "Kimi Räikkönen|Kimi Raikkonen|Raikkonen|Kimi", "Niki Lauda|Lauda", "Nico Rosberg|Rosberg", "Lando Norris|Norris"],
      60:  ["Juan Manuel Fangio|Fangio", "Jenson Button|Button", "Nelson Piquet|Piquet", "Nigel Mansell|Mansell", "Damon Hill", "Mika Häkkinen|Mika Hakkinen|Hakkinen", "Jackie Stewart|Stewart", "Jim Clark|Clark", "Emerson Fittipaldi|Fittipaldi", "Jacques Villeneuve|Villeneuve", "James Hunt|Hunt", "Graham Hill", "Mario Andretti|Andretti", "Alberto Ascari|Ascari"],
      85:  ["Jack Brabham|Brabham", "Jody Scheckter|Scheckter", "Alan Jones", "Keke Rosberg", "Phil Hill", "John Surtees|Surtees", "Mike Hawthorn|Hawthorn", "Jochen Rindt|Rindt", "Giuseppe Farina|Nino Farina|Farina"],
      100: ["Denny Hulme|Hulme"]
    }
  },
  {
    id: "f1-teams", type: "🏎️ Formula 1 Teams",
    prompt: "Name a Formula 1 constructor (current or historic).",
    answers: {
      10:  ["Ferrari|Scuderia Ferrari", "Mercedes|Mercedes-AMG|Mercedes-Benz", "Red Bull|Red Bull Racing", "McLaren"],
      30:  ["Williams", "Aston Martin", "Alpine", "Haas", "Renault", "Lotus", "Audi", "Cadillac", "Sauber|Kick Sauber|Stake", "Racing Bulls|AlphaTauri|Toro Rosso|VCARB"],
      60:  ["Force India|Racing Point", "Brawn GP|Brawn", "Jordan", "Benetton", "Tyrrell", "Brabham", "Alfa Romeo", "BMW Sauber|BMW", "Toyota", "Honda", "Jaguar", "BAR|British American Racing", "Minardi", "Arrows", "Caterham", "Marussia|Manor|Virgin", "HRT|Hispania"],
      85:  ["Ligier", "Cooper", "BRM", "Matra", "Stewart|Stewart Grand Prix", "Prost|Prost Grand Prix", "Spyker", "Midland", "Super Aguri", "March", "Leyton House", "Larrousse", "Footwork", "Osella", "Zakspeed", "Shadow", "Hesketh", "Wolf", "Fittipaldi", "Ensign", "Surtees", "Vanwall", "Maserati", "Lancia", "Porsche", "Simtek", "Pacific", "Forti", "Dallara", "Toleman", "ATS", "Coloni", "AGS", "EuroBrun", "Rial", "Lola", "Andrea Moda", "Life"],
      100: ["Onyx|Onyx Grand Prix"]
    }
  },
  {
    id: "ferrari-wcc", type: "📅 F1 Championship Years",
    prompt: "Name a year in which Ferrari won the F1 Constructors' Championship.",
    answers: {
      10:  ["2004", "2002", "2000"],
      30:  ["1999", "2001", "2003", "2008", "2007"],
      60:  ["1979", "1977", "1976", "1975"],
      85:  ["1983", "1982", "1964"],
      100: ["1961"]
    }
  },
  {
    id: "circuits", type: "🏁 Racing Circuits",
    prompt: "Name a circuit that has hosted a Formula 1 World Championship race.",
    answers: {
      10:  ["Monza|Autodromo Nazionale Monza", "Silverstone", "Monaco|Circuit de Monaco|Monte Carlo", "Spa-Francorchamps|Spa", "Suzuka"],
      30:  ["Interlagos|Sao Paulo", "Imola", "Barcelona|Catalunya|Circuit de Barcelona-Catalunya", "Albert Park|Melbourne", "Baku", "Hockenheim|Hockenheimring", "Nürburgring|Nurburgring", "Austin|COTA|Circuit of the Americas", "Las Vegas", "Miami", "Red Bull Ring|Spielberg|Osterreichring|A1-Ring", "Zandvoort", "Yas Marina|Abu Dhabi", "Bahrain|Sakhir", "Singapore|Marina Bay", "Hungaroring|Budapest"],
      60:  ["Sepang|Malaysia", "Paul Ricard", "Magny-Cours", "Brands Hatch", "Fuji|Fuji Speedway", "Jeddah", "Montreal|Gilles Villeneuve|Circuit Gilles Villeneuve", "Shanghai", "Mexico City|Hermanos Rodriguez", "Lusail|Losail|Qatar", "Istanbul Park|Istanbul", "Sochi", "Valencia", "Jerez", "Adelaide", "Indianapolis|Indy", "Watkins Glen", "Portimão|Portimao|Algarve", "Mugello", "Buddh|India", "Yeongam|Korea"],
      85:  ["Estoril", "Jarama", "Zeltweg", "Anderstorp", "Dijon-Prenois|Dijon", "Kyalami", "Aintree", "Donington|Donington Park", "Reims|Reims-Gueux", "Rouen|Rouen-Les-Essarts", "Charade|Clermont-Ferrand", "Bremgarten", "Zolder", "Nivelles", "Montjuïc|Montjuic", "Pedralbes", "Boavista", "Monsanto", "Jacarepaguá|Rio", "Buenos Aires", "Mosport", "Mont-Tremblant", "Long Beach", "Detroit", "Phoenix", "Dallas", "Caesars Palace", "Riverside", "Sebring", "East London", "Ain-Diab", "TI Circuit Aida|Aida|Okayama", "AVUS"],
      100: ["Pescara"]
    }
  },
  {
    id: "lemans", type: "⏱️ Le Mans Winners",
    prompt: "Name a manufacturer that has won the 24 Hours of Le Mans overall.",
    answers: {
      10:  ["Porsche", "Ferrari", "Audi", "Ford"],
      30:  ["Toyota", "Bentley", "Jaguar", "Mercedes-Benz|Mercedes", "BMW", "McLaren", "Peugeot"],
      60:  ["Mazda", "Alfa Romeo", "Renault|Alpine|Renault-Alpine", "Aston Martin", "Bugatti", "Matra|Matra-Simca", "Talbot|Talbot-Lago"],
      85:  ["Delahaye", "Lagonda", "Rondeau", "Mirage", "Lorraine-Dietrich|Lorraine Dietrich", "Sauber|Sauber-Mercedes", "TWR-Porsche"],
      100: ["Chenard-Walcker|Chenard & Walcker|Chenard Walcker"]
    }
  },
  {
    id: "rally-legends", type: "🌲 Rally & Group B Icons",
    prompt: "Name an iconic rally car (WRC or Group B).",
    answers: {
      10:  ["Subaru Impreza|Impreza|WRX|WRX STI|Impreza 22B", "Mitsubishi Lancer Evolution|Lancer Evo|Evo", "Audi Quattro|Quattro|Sport Quattro"],
      30:  ["Lancia Delta Integrale|Delta Integrale|Lancia Delta", "Lancia Stratos|Stratos", "Ford Escort|Escort Cosworth|Escort RS|Escort MK2", "Peugeot 205 T16|205 T16", "Toyota GR Yaris|Yaris WRC|GR Yaris", "Ford Focus WRC|Focus RS|Ford Fiesta WRC"],
      60:  ["Lancia 037|037", "Lancia Delta S4|Delta S4", "Ford RS200|RS200", "Toyota Celica GT-Four|Celica GT-Four|Celica GT4|Celica", "Citroën Xsara|Citroen Xsara|Citroen C4|Citroen DS3|Citroen C3", "Volkswagen Polo R WRC|Polo WRC", "Hyundai i20 WRC|i20 N Rally1", "Ford Puma Rally1|Puma WRC", "Peugeot 206 WRC|206 WRC", "Renault 5 Turbo|R5 Turbo", "Alpine A110|A110", "Škoda Fabia WRC|Skoda Fabia WRC|Fabia Rally2|Fabia R5"],
      85:  ["MG Metro 6R4|Metro 6R4", "Mini Cooper S|Mini Countryman WRC", "Saab 96", "Opel Manta 400|Manta 400", "Opel Ascona 400|Ascona 400", "Porsche 959", "Toyota Corolla WRC|Corolla WRC", "Nissan 240RS|240RS", "Fiat 131 Abarth|131 Abarth", "Fiat 124 Abarth", "Lancia Fulvia|Fulvia", "Talbot Sunbeam Lotus", "Ford Sierra Cosworth|Sierra RS Cosworth", "Renault Clio Williams|Clio Maxi", "Peugeot 306 Maxi", "Subaru Legacy RS", "Seat Cordoba WRC", "Suzuki SX4 WRC", "Škoda 130 RS|Skoda 130 RS|Skoda Octavia WRC"],
      100: ["Citroën BX 4TC|Citroen BX 4TC|BX 4TC"]
    }
  },
  {
    id: "rotary", type: "🔺 Rotary Engine Cars",
    prompt: "Name a car powered by a Wankel rotary engine.",
    answers: {
      10:  ["Mazda RX-7|RX-7|RX7", "Mazda RX-8|RX-8|RX8"],
      30:  ["Mazda Cosmo|Cosmo|Cosmo Sport|110S", "Mazda RX-3|RX-3|RX3", "Mazda 787B|787B", "Mazda MX-30 R-EV|MX-30"],
      60:  ["NSU Ro 80|Ro 80", "Mazda RX-2|RX-2|RX2", "Mazda RX-4|RX-4|RX4", "Mazda RX-5|RX-5|RX5", "NSU Spider|Wankel Spider", "Mazda R100|R100", "Eunos Cosmo", "Mazda REPU|Rotary Pickup"],
      85:  ["Mercedes C111|C111", "Citroën GS Birotor|Citroen GS Birotor|GS Birotor", "Citroën M35|Citroen M35|M35", "Mazda Savanna|Savanna", "Mazda Luce|Luce Rotary", "Mazda Capella", "Mazda Furai|Furai", "Mazda 767B|767B", "Chevrolet Aerovette|Aerovette", "Lada 21018|Lada 21059|VAZ-21018", "Mazda Parkway Rotary"],
      100: ["Mazda Roadpacer|Roadpacer"]
    }
  },
  {
    id: "v12", type: "🔥 V12 Road Cars",
    prompt: "Name a road car sold with a V12 engine.",
    answers: {
      10:  ["Lamborghini Aventador|Aventador", "Ferrari Testarossa|Testarossa", "Lamborghini Countach|Countach", "Ferrari LaFerrari|LaFerrari"],
      30:  ["Ferrari 812|812|812 Superfast|812 Competizione", "Ferrari Enzo|Enzo", "Ferrari F50|F50", "Lamborghini Murciélago|Murcielago", "Lamborghini Diablo|Diablo", "Lamborghini Revuelto|Revuelto", "McLaren F1", "Rolls-Royce Phantom|Phantom", "Aston Martin Vanquish|Vanquish", "Pagani Zonda|Zonda", "Pagani Huayra|Huayra", "Mercedes S600|S600|S65 AMG|S65", "Ferrari 12Cilindri|12Cilindri", "Aston Martin DB11|DB9|DBS|V12 Vantage"],
      60:  ["Jaguar E-Type|E-Type", "Jaguar XJ12|XJ12", "Jaguar XJS|XJ-S", "BMW 750iL|750iL|760Li|M760i", "BMW 850i|850CSi|850Ci", "Ferrari 250 GTO|250 GTO", "Ferrari F12|F12berlinetta|F12tdf", "Ferrari 599|599 GTB|599 GTO", "Ferrari 550|575M", "Ferrari Purosangue|Purosangue", "Ferrari Daytona|365 GTB/4|Daytona SP3", "Ferrari FF|GTC4Lusso|612 Scaglietti|456", "Lamborghini Miura|Miura", "Aston Martin Valkyrie|Valkyrie", "Rolls-Royce Ghost|Wraith|Dawn|Cullinan", "Mercedes SL600|SL65 AMG|CL600|G65 AMG", "Maserati MC12|MC12", "Gordon Murray T.50|T.50|T.33", "Pagani Utopia|Utopia"],
      85:  ["Lamborghini LM002|LM002", "Lamborghini Espada|Espada|Jarama|400GT|350GT", "Aston Martin One-77|One-77|Valour|Victor", "Toyota Century|Century", "Maybach 57|Maybach 62|Maybach S680", "Audi Q7 V12 TDI|Q7 V12", "Bugatti EB110|EB110", "Daimler Double Six|Double Six", "Lincoln Zephyr|Lincoln Continental", "Cadillac V-12", "Packard Twin Six|Packard Twelve", "Lagonda V12", "Zenvo Aurora|Aurora", "Nilu27", "Hongqi L5|Guoli", "Ferrari Monza SP1|Monza SP2"],
      100: ["Isdera Commendatore 112i|Commendatore 112i|Isdera Commendatore"]
    }
  },
  {
    id: "boxer-cars", type: "🥊 Flat / Boxer Engine Cars",
    prompt: "Name a car powered by a flat (boxer) engine.",
    answers: {
      10:  ["Porsche 911|911", "Subaru Impreza|Impreza|WRX|WRX STI", "Volkswagen Beetle|VW Beetle|Beetle"],
      30:  ["Porsche Boxster|Boxster|718 Boxster", "Porsche Cayman|Cayman|718 Cayman", "Subaru BRZ|BRZ", "Toyota GT86|GR86|86|Scion FR-S|FR-S", "Subaru Forester|Forester", "Subaru Outback|Outback", "Subaru Legacy|Legacy", "Porsche 356|356"],
      60:  ["Ferrari Testarossa|Testarossa|512 TR|512 BB", "Citroën 2CV|Citroen 2CV|2CV", "Volkswagen Type 2|VW Bus|Transporter|Kombi", "Volkswagen Karmann Ghia|Karmann Ghia", "Subaru Crosstrek|Subaru XV|XV", "Subaru Levorg|Levorg", "Subaru Baja|Baja", "Porsche 914|914", "Porsche 959|959", "Porsche 912|912", "Porsche 550 Spyder|550", "Chevrolet Corvair|Corvair"],
      85:  ["Alfa Romeo Alfasud|Alfasud", "Alfa Romeo 33", "Alfa Romeo 145|146|Alfa Romeo Sprint", "Lancia Flavia|Flavia", "Lancia Gamma|Gamma", "Subaru SVX|SVX", "Subaru XT|Alcyone", "Subaru Leone|Subaru BRAT|BRAT", "Citroën GS|Citroen GS|GSA|Ami|Dyane|Mehari", "Volkswagen Type 3|Type 4|SP2|VW Thing|181", "Panhard PL 17|Panhard 24|Dyna Z", "Porsche 917|908|906|904|935|962", "Tucker 48|Tucker Torpedo", "Jowett Javelin", "Steyr-Puch 500|Puch 500", "Oltcit Club"],
      100: ["Tatra 97"]
    }
  },
  {
    id: "porsche-models", type: "🐎 Porsche Models",
    prompt: "Name a Porsche model.",
    answers: {
      10:  ["911|911 Carrera|911 Turbo|911 GT3|911 GT2", "Cayenne", "Macan", "Taycan", "Boxster|718 Boxster"],
      30:  ["Cayman|718 Cayman", "Panamera", "918 Spyder|918", "356", "Carrera GT", "718"],
      60:  ["959", "944", "928", "924", "917", "962", "914", "968", "912", "550 Spyder|550", "919 Hybrid|919", "911 GT1|GT1", "935", "956", "963"],
      85:  ["904", "906", "907", "908", "910", "936", "961", "718 RSK|RSK", "RS Spyder", "Mission E|Mission X", "Type 64", "924 Carrera GT"],
      100: ["597 Jagdwagen|597|Jagdwagen"]
    }
  },
  {
    id: "muscle-cars", type: "🦅 American Muscle Cars",
    prompt: "Name a classic or modern American muscle car.",
    answers: {
      10:  ["Ford Mustang|Mustang|Shelby GT500|GT350|Boss 302", "Chevrolet Camaro|Camaro|Camaro Z28|Camaro SS|ZL1", "Dodge Charger|Charger|Charger Hellcat", "Dodge Challenger|Challenger|Challenger Demon|Hellcat"],
      30:  ["Pontiac GTO|GTO", "Chevrolet Chevelle|Chevelle|Chevelle SS", "Plymouth Barracuda|Barracuda|Cuda|Hemi Cuda", "Pontiac Firebird|Firebird|Trans Am", "Plymouth Road Runner|Road Runner", "Chevrolet Nova|Nova SS"],
      60:  ["Oldsmobile 442|442|Cutlass 442", "Dodge Super Bee|Super Bee", "Ford Torino|Torino|Gran Torino", "Mercury Cougar|Cougar", "Buick GNX|Grand National|Buick Regal", "Plymouth Superbird|Superbird", "Dodge Charger Daytona|Daytona", "Chevrolet Impala SS|Impala", "Chevrolet El Camino|El Camino", "Chevrolet Monte Carlo|Monte Carlo", "Dodge Coronet|Coronet R/T", "Dodge Dart|Dart Swinger", "Ford Fairlane|Fairlane", "Ford Galaxie|Galaxie 500", "Plymouth GTX|GTX", "Plymouth Duster|Duster"],
      85:  ["AMC Javelin|Javelin", "AMC AMX|AMX", "Buick GSX|Buick GS|Skylark GS", "Oldsmobile Hurst/Olds|Hurst Olds", "Pontiac LeMans|Tempest", "Mercury Cyclone|Cyclone Spoiler", "Ford Maverick|Ford Falcon", "Dodge Demon", "Plymouth Fury|Sport Fury", "AMC Rebel Machine|Rebel Machine", "AMC Hornet|Gremlin", "Chrysler 300C|300 SRT8", "Cadillac CTS-V|CT5-V Blackwing"],
      100: ["AMC SC/Rambler|SC Rambler"]
    }
  },
  {
    id: "hot-hatches", type: "⚡ Hot Hatches",
    prompt: "Name a famous hot hatch.",
    answers: {
      10:  ["Volkswagen Golf GTI|Golf GTI|Golf R|VW Golf GTI", "Honda Civic Type R|Civic Type R|Civic Si", "Ford Focus RS|Focus RS|Focus ST"],
      30:  ["Renault Megane RS|Megane RS", "Renault Clio RS|Clio RS|Clio V6|Clio Williams", "Hyundai i30 N|i30 N|i20 N", "Toyota GR Yaris|GR Yaris", "Toyota GR Corolla|GR Corolla", "Mini Cooper S|Mini JCW|John Cooper Works", "Ford Fiesta ST|Fiesta ST", "Audi RS3|Audi S3|RS3|S3", "Mercedes A45 AMG|A45|A35 AMG", "Peugeot 205 GTi|205 GTi"],
      60:  ["Volkswagen Polo GTI|Polo GTI|Polo R WRC", "Volkswagen Scirocco R|Scirocco", "Seat Leon Cupra|Cupra Leon|Leon Cupra", "Škoda Fabia RS|Skoda Fabia RS|Fabia vRS|Octavia RS", "BMW M135i|M140i|130i", "Subaru WRX|Impreza WRX", "Mazdaspeed 3|Mazda 3 MPS|Mazda3 MPS", "Opel Corsa OPC|Astra OPC|Vauxhall VXR", "Fiat 500 Abarth|Abarth 500|Abarth 595|Abarth 695", "Suzuki Swift Sport|Swift Sport", "Peugeot 308 GTi|208 GTi|106 GTi|306 GTi-6", "Citroën Saxo VTS|Saxo VTS|DS3 Racing", "Honda Integra Type R|CRX", "Hyundai Veloster N|Veloster N", "Volvo C30 T5|C30 Polestar", "Alfa Romeo 147 GTA|147 GTA|Giulietta QV"],
      85:  ["Lancia Delta HF|Delta HF Integrale", "Renault 5 GT Turbo|R5 GT Turbo", "Ford Escort RS Turbo|Escort XR3i", "Volkswagen Lupo GTI|Corrado VR6", "Toyota Starlet Glanza|Glanza V|Corolla T-Sport", "Mitsubishi Colt Ralliart|Mirage Cyborg", "Fiat Punto GT|Uno Turbo", "MG ZR|Rover 200 BRM", "Proton Satria GTi", "Dodge Neon SRT-4|Omni GLH", "Chevrolet Cobalt SS", "Kia ProCeed GT|Ceed GT", "Alfa Romeo Alfasud Ti", "Autobianchi A112 Abarth"],
      100: ["Nissan Pulsar GTI-R|Pulsar GTI-R|Sunny GTI-R"]
    }
  },
  {
    id: "ev-models", type: "🔋 Electric Cars",
    prompt: "Name an all-electric (BEV) car model.",
    answers: {
      10:  ["Tesla Model 3|Model 3", "Tesla Model S|Model S", "Tesla Model Y|Model Y", "Tesla Model X|Model X", "Porsche Taycan|Taycan"],
      30:  ["Nissan Leaf|Leaf", "Rimac Nevera|Nevera", "Hyundai Ioniq 5|Ioniq 5|Ioniq 6", "Audi e-tron|Audi e-tron GT|Q4 e-tron|Q8 e-tron", "Volkswagen ID.3|ID.3|ID.4|ID.5|ID.7|ID.Buzz", "Tesla Cybertruck|Cybertruck|Tesla Roadster", "Ford Mustang Mach-E|Mach-E", "Kia EV6|EV6|EV9|EV3", "Škoda Enyaq|Skoda Enyaq|Enyaq|Elroq", "BMW i4|BMW i3|BMW iX|BMW i5|BMW i7"],
      60:  ["Lucid Air|Lucid Gravity", "Rivian R1T|Rivian R1S|R1T|R1S", "Polestar 2|Polestar 3|Polestar 4", "Mercedes EQS|EQE|EQA|EQB|EQC|G580", "Volvo EX30|EX90|XC40 Recharge|EX40", "Renault Zoe|Zoe|Renault 5 E-Tech|Megane E-Tech", "Peugeot e-208|e-2008", "Fiat 500e|500e", "Mini Cooper SE|Mini Electric", "Chevrolet Bolt|Bolt EV|Equinox EV|Blazer EV", "Porsche Macan Electric", "BYD Seal|BYD Atto 3|BYD Dolphin|BYD Han|BYD Tang|Yangwang U9", "MG4|MG ZS EV|MG Cyberster", "Xiaomi SU7|SU7", "Ford F-150 Lightning", "Hummer EV|GMC Hummer EV", "Dacia Spring", "Cupra Born|Tavascan", "Nissan Ariya|Ariya", "Honda e|Prologue", "Toyota bZ4X|bZ4X", "Subaru Solterra"],
      85:  ["Lotus Evija|Evija|Lotus Eletre|Emeya", "Pininfarina Battista|Battista", "NIO EP9|EP9|NIO ET7|ET5|ES8", "General Motors EV1|GM EV1|EV1", "Rolls-Royce Spectre|Spectre", "Maserati GranTurismo Folgore|Folgore", "Jaguar I-Pace|I-Pace", "Smart #1|Smart EQ", "Opel Corsa-e|Mokka-e", "Citroën e-C3|e-C4|Ami", "Fisker Ocean", "XPeng P7|G9", "Zeekr 001|007", "VinFast VF8", "Aptera", "Lightyear 0", "Rimac Concept One", "Renault Twizy|Twizy", "Mitsubishi i-MiEV|i-MiEV"],
      100: ["Aspark Owl|Owl"]
    }
  },
  {
    id: "supercars-90s", type: "📼 1990s Supercars",
    prompt: "Name a supercar produced in the 1990s.",
    answers: {
      10:  ["McLaren F1", "Lamborghini Diablo|Diablo", "Ferrari F50|F50"],
      30:  ["Ferrari F40|F40", "Bugatti EB110|EB110", "Jaguar XJ220|XJ220", "Honda NSX|Acura NSX|NSX", "Dodge Viper|Viper", "Ferrari F355|F355", "Ferrari 348|348"],
      60:  ["Porsche 911 GT1|911 GT1", "Mercedes CLK GTR|CLK GTR", "Pagani Zonda|Zonda C12", "Vector W8|W8|Vector M12", "Lotus Esprit V8|Esprit", "Ferrari 550 Maranello|550 Maranello", "Ferrari 512 TR|512 M", "Ferrari 360 Modena|360", "Porsche 993 GT2|911 GT2", "Aston Martin V8 Vantage|Virage", "De Tomaso Pantera|Guara"],
      85:  ["Cizeta V16T|V16T|Cizeta-Moroder V16T", "Nissan R390 GT1|R390", "Lister Storm", "TVR Cerbera Speed 12|Speed 12", "Venturi 400 GT|Atlantique", "Jaguar XJR-15|XJR-15", "Yamaha OX99-11|OX99-11", "Isdera Commendatore 112i|Commendatore", "Dauer 962|Dauer 962 Le Mans", "Schuppan 962CR", "Lotec C1000|Sirius", "Callaway C12", "B Engineering Edonis|Edonis", "Jiotto Caspita", "Italdesign Nazca C2", "Spectre R42", "Ascari Ecosse|FGT", "Panoz Esperante GTR-1"],
      100: ["Mega Track"]
    }
  },
  {
    id: "movie-cars", type: "🎬 Iconic Movie Cars",
    prompt: "Name a famous car from a movie or TV show.",
    answers: {
      10:  ["DeLorean DMC-12|DeLorean|Time Machine", "Aston Martin DB5|DB5", "Toyota Supra|Supra", "Dodge Charger|Charger", "Batmobile|Tumbler"],
      30:  ["Nissan Skyline GT-R|Skyline|R34|Skyline R34", "KITT|Pontiac Trans Am", "Herbie|Volkswagen Beetle|VW Beetle", "Ford Mustang GT|Bullitt Mustang|Eleanor|Mustang", "Lightning McQueen|McQueen", "Mini Cooper|Italian Job Mini", "General Lee"],
      60:  ["Ecto-1|Ecto 1|Cadillac Miller-Meteor", "Interceptor|V8 Interceptor|Ford Falcon XB|Mad Max Interceptor", "Lotus Esprit S1|Wet Nellie|Lotus Esprit", "Ferrari 250 GT California|250 GT California", "Mystery Machine", "Bumblebee|Chevrolet Camaro|Camaro", "A-Team Van|GMC Vandura", "Ferrari Testarossa|Miami Vice Ferrari", "Peugeot 406|Taxi 406", "Mitsubishi Eclipse|Eclipse", "Mazda RX-7|Veilside RX-7", "Honda S2000|S2000", "Ford Explorer|Jurassic Park Jeep|Jeep Wrangler", "Aston Martin DBS|DB10|V8 Vantage", "Porsche 911|Bad Boys Porsche|Sally Carrera", "Toyota AE86|Initial D AE86", "Reliant Robin"],
      85:  ["Ford Gran Torino|Gran Torino", "Chevrolet Nova|Death Proof Nova", "Plymouth Fury|Christine", "Mach 5|Speed Racer", "Dodge Monaco|Bluesmobile", "Ford Crown Victoria", "Audi R8", "BMW Z8|BMW 750iL", "Chitty Chitty Bang Bang", "Pontiac Aztek", "Ford Anglia|Flying Ford Anglia", "AMC Pacer|Mirthmobile", "Chevrolet Chevelle", "Ferrari 308 GTS", "Dodge Challenger", "Pontiac GTO", "Subaru Impreza", "Jaguar C-X75"],
      100: ["Spinner|Blade Runner Spinner"]
    }
  },
  {
    id: "popup", type: "💡 Pop-up Headlights",
    prompt: "Name a car with pop-up headlights.",
    answers: {
      10:  ["Lamborghini Countach|Countach", "Mazda MX-5 Miata|Mazda MX-5|MX-5|Miata", "Mazda RX-7|RX-7|RX7", "Toyota AE86|AE86|Sprinter Trueno", "Ferrari Testarossa|Testarossa"],
      30:  ["Porsche 928|928", "Porsche 944|944", "Ferrari F40|F40", "Chevrolet Corvette|Corvette C2|Corvette C3|Corvette C4|Corvette C5", "Honda NSX|Acura NSX|NSX", "Toyota MR2|MR2", "Nissan 240SX|240SX|180SX|S13", "Lotus Esprit|Esprit", "Lamborghini Diablo|Diablo"],
      60:  ["Pontiac Fiero|Fiero", "Pontiac Firebird|Firebird|Trans Am", "Opel GT", "Fiat X1/9|X1/9", "BMW 850i|BMW 8 Series|E31", "BMW M1|M1", "Toyota Supra|Supra MK3|MK3 Supra", "Toyota Celica|Celica", "Nissan 300ZX|300ZX|Z31", "Ferrari 308|308|328|348|F355|288 GTO|456|Daytona", "Lamborghini Miura|Miura", "Porsche 924|914|968", "De Tomaso Pantera|Pantera", "Mitsubishi 3000GT|Starion|Eclipse", "Dodge Charger|Dodge Stealth", "Honda Prelude|Prelude", "Mazda 323F|323F"],
      85:  ["Lotus Elan|Elan|Elan M100", "Ford Probe|Probe", "Volvo 480|480", "Lancia Stratos|Stratos", "Acura Integra|Integra", "Nissan Pulsar NX|EXA", "Toyota 2000GT|2000GT", "Cizeta V16T|V16T", "Vector W8|W8", "Alfa Romeo Montreal|Montreal", "Maserati Bora|Merak|Khamsin|Ghibli", "Saab Sonett|Sonett III", "Triumph TR7|TR8", "TVR Tasmin|350i", "Matra Murena|Bagheera", "Buick Reatta|Riviera", "Chrysler LeBaron", "Cord 810|812", "Jaguar XJ220|XJ220", "Aston Martin Lagonda|Lagonda"],
      100: ["Subaru XT|Subaru Alcyone|Alcyone"]
    }
  },
  {
    id: "offroad-icons", type: "🏔️ Off-Road & 4x4 Icons",
    prompt: "Name a legendary off-road / 4x4 vehicle.",
    answers: {
      10:  ["Jeep Wrangler|Wrangler|Jeep Willys|Willys", "Land Rover Defender|Defender", "Mercedes G-Class|G-Wagon|G Wagon|G-Class|Gelandewagen"],
      30:  ["Toyota Land Cruiser|Land Cruiser", "Ford Bronco|Bronco", "Suzuki Jimny|Jimny", "Toyota Hilux|Hilux", "Range Rover", "Hummer H1|Humvee", "Ford F-150 Raptor|Raptor|Ranger Raptor"],
      60:  ["Lada Niva|Niva", "Mitsubishi Pajero|Pajero|Montero|Shogun", "Nissan Patrol|Patrol", "Toyota 4Runner|4Runner|FJ Cruiser", "Jeep Cherokee|Grand Cherokee|Gladiator", "Land Rover Discovery|Discovery", "Suzuki Samurai|Vitara", "Mercedes Unimog|Unimog", "Ram TRX|Ram 1500 TRX", "Chevrolet Blazer|K5 Blazer", "INEOS Grenadier|Grenadier", "Dacia Duster|Duster"],
      85:  ["Lamborghini LM002|LM002", "International Scout|Scout", "Isuzu Trooper|VehiCROSS", "UAZ-469|UAZ Hunter|UAZ Bukhanka", "Bowler Wildcat|Nemesis", "Local Motors Rally Fighter|Rally Fighter", "Daihatsu Rocky|Feroza", "Tata Safari", "Mahindra Thar", "SsangYong Korando", "Fiat Panda 4x4|Panda 4x4", "Volkswagen Iltis|Iltis|Touareg", "Volvo C303|Laplander", "Dodge Power Wagon", "Nissan Xterra|Navara", "Mitsubishi Delica|L200", "Tatra 813|Tatra 815", "Praga V3S"],
      100: ["Steyr-Puch Pinzgauer|Pinzgauer"]
    }
  },
  {
    id: "defunct", type: "💀 Defunct Car Brands",
    prompt: "Name a car brand that no longer exists.",
    answers: {
      10:  ["Saab", "Pontiac", "Oldsmobile", "Plymouth"],
      30:  ["DeLorean", "Mercury", "Rover", "Saturn", "Daewoo", "Holden", "Scion", "Trabant"],
      60:  ["Simca", "Packard", "Tucker", "Talbot", "Triumph", "Austin", "Morris", "Wartburg", "NSU", "FSO", "Polonez", "Yugo|Zastava", "Moskvitch", "Fisker", "Geo", "Eagle", "AMC|American Motors", "DeSoto", "Studebaker", "Edsel", "Delahaye", "Matra", "Panhard"],
      85:  ["Hudson", "Nash", "Borgward", "Hillman", "Humber", "Sunbeam", "Wolseley", "Riley", "Jensen", "Bristol", "Alvis", "Reliant", "Vector", "Cizeta", "Iso", "Bizzarrini", "Autobianchi", "Innocenti", "De Tomaso", "Horch", "DKW", "Wanderer", "Glas", "Cord", "Auburn", "Pierce-Arrow", "Stutz", "Willys", "Kaiser", "Frazer", "Checker", "Rambler", "LaSalle", "Marquette", "Spyker", "Walter", "Aero", "Wikov"],
      100: ["Duesenberg"]
    }
  },
  {
    id: "tyres", type: "🛞 Tyre Manufacturers",
    prompt: "Name a tyre manufacturer.",
    answers: {
      10:  ["Michelin", "Bridgestone", "Goodyear", "Pirelli", "Continental"],
      30:  ["Dunlop", "Yokohama", "Hankook", "Firestone", "Nokian", "Barum"],
      60:  ["Toyo|Toyo Tires", "Falken", "Kumho", "BFGoodrich|BF Goodrich", "Cooper", "Nexen", "Uniroyal", "Fulda", "Semperit", "Sava", "Matador", "Debica|Dębica", "Maxxis", "Vredestein", "Giti", "Laufenn"],
      85:  ["Avon", "Nitto", "General Tire|General", "Hoosier", "Mitas", "Linglong", "Sailun", "Triangle", "Nankang", "Federal", "Achilles", "GT Radial", "Kenda", "Apollo", "MRF", "CEAT", "Sumitomo", "Kelly", "Riken", "Taurus", "Kormoran", "Firemax", "Landsail", "Westlake", "Zestino", "Mickey Thompson"],
      100: ["Kléber|Kleber"]
    }
  },
  {
    id: "acronyms", type: "🔤 Automotive Acronyms",
    prompt: "Name a common automotive acronym (e.g. ABS, RPM).",
    answers: {
      10:  ["ABS", "RPM", "SUV", "AWD", "RWD", "FWD", "EV", "GPS"],
      30:  ["ESP", "ESC", "MPG", "BHP", "HP", "GTI", "GT", "LED", "MPH", "KMH", "4WD", "4X4", "PHEV", "HEV", "BEV", "VIN", "AC", "TCS", "ASR", "F1", "WRC", "AMG", "RS", "TDI", "TSI", "JDM"],
      60:  ["DCT", "CVT", "DOHC", "SOHC", "VTEC", "LSD", "ECU", "OBD|OBD2|OBD-II", "TPMS", "DRS", "KERS", "ERS", "WEC", "DTM", "GT3", "GT4", "TFSI", "OEM", "PSI", "ACC", "HUD", "BOV", "NOS", "DSG", "PDK", "DPF", "EGR"],
      85:  ["GPF", "OPF", "MAF", "MAP", "FSI", "NVH", "ADAS", "AEB", "LKA", "BSM", "EPB", "EBD", "EBA", "PCV", "DMF", "ITB", "VVT|VVT-i|VANOS|Valvetronic", "GDI", "MPI", "CRDI", "HDi", "dCi", "CDTi", "JTD", "MHEV", "FCEV", "WLTP", "NEDC", "VGT", "ARB", "FIA", "IMSA"],
      100: ["HCCI"]
    }
  },
  {
    id: "brands-usa", type: "🇺🇸 American Brands",
    prompt: "Name a car manufacturer from the United States.",
    answers: {
      10:  ["Ford", "Chevrolet|Chevy", "Dodge", "Tesla", "Jeep"],
      30:  ["Cadillac", "GMC", "Chrysler", "Buick", "Lincoln", "Ram", "Pontiac"],
      60:  ["Oldsmobile", "Plymouth", "Mercury", "Saturn", "Hummer", "Rivian", "Lucid", "Shelby", "Hennessey", "Saleen", "DeLorean", "AMC|American Motors", "Packard", "Studebaker"],
      85:  ["SSC|Shelby SuperCars", "Czinger", "Panoz", "Vector", "Rezvani", "Fisker", "Karma", "Tucker", "Hudson", "Nash", "DeSoto", "Edsel", "Cord", "Auburn", "Duesenberg", "Pierce-Arrow", "Stutz", "Willys", "Checker", "Callaway", "Rossion", "Local Motors"],
      100: ["Mosler"]
    }
  },
  {
    id: "supercars-2000s", type: "💿 2000s Supercars",
    prompt: "Name a supercar or hypercar launched in the 2000s (2000–2009).",
    answers: {
      10:  ["Bugatti Veyron|Veyron", "Ferrari Enzo|Enzo", "Porsche Carrera GT|Carrera GT", "Lamborghini Gallardo|Gallardo", "Lamborghini Murciélago|Murcielago"],
      30:  ["Ford GT", "Mercedes-Benz SLR McLaren|SLR McLaren|SLR", "Audi R8|R8", "Ferrari F430|F430", "Ferrari 458 Italia|458 Italia|458", "Nissan GT-R|GT-R R35", "Koenigsegg CCX|CCX", "Pagani Zonda F|Zonda Cinque|Zonda R"],
      60:  ["Maserati MC12|MC12", "Saleen S7|S7", "Ferrari 599 GTB|599", "Ferrari 575M|612 Scaglietti", "Lamborghini Reventón|Reventon", "Aston Martin DBS|V12 Vantage|One-77", "Koenigsegg CCR|CC8S", "Gumpert Apollo|Apollo", "Spyker C8|C8", "Noble M400|M12|M600", "SSC Ultimate Aero|Ultimate Aero", "Lexus LFA|LFA", "Mercedes-Benz SLS AMG|SLS AMG"],
      85:  ["Mosler MT900|MT900", "Bristol Fighter", "Caparo T1|T1", "Zenvo ST1|ST1", "Tramuntana|Tramontana", "Wiesmann GT MF5|MF5", "TVR Sagaris|Tuscan", "Rossion Q1", "B Engineering Edonis|Edonis", "Lotec Sirius", "Farboud GTS|Arash AF10", "Weber Faster One", "K1 Attack", "Invicta S1"],
      100: ["Ascari A10|A10"]
    }
  },
  {
    id: "hypercars-2010s", type: "🚀 2010s Hypercars",
    prompt: "Name a hypercar unveiled in the 2010s (2010–2019).",
    answers: {
      10:  ["Ferrari LaFerrari|LaFerrari", "McLaren P1|P1", "Porsche 918 Spyder|918 Spyder|918", "Bugatti Chiron|Chiron"],
      30:  ["Pagani Huayra|Huayra", "Koenigsegg Agera|Agera RS|Agera R", "Koenigsegg Regera|Regera", "Koenigsegg Jesko|Jesko", "McLaren Senna|Senna", "Aston Martin Valkyrie|Valkyrie", "Ferrari SF90 Stradale|SF90"],
      60:  ["Koenigsegg One:1|One:1", "Bugatti Divo|Divo|Centodieci|La Voiture Noire", "McLaren Speedtail|Speedtail", "Mercedes-AMG One|AMG One|Project One", "Rimac Concept One|Concept_One|Rimac C_Two", "Lotus Evija|Evija", "Pininfarina Battista|Battista", "Lamborghini Veneno|Veneno|Centenario|Sian", "Hennessey Venom GT|Venom GT|Venom F5", "W Motors Lykan HyperSport|Lykan"],
      85:  ["Apollo Intensa Emozione|Apollo IE", "NIO EP9|EP9", "Zenvo TSR-S|TS1", "SSC Tuatara|Tuatara", "Aspark Owl|Owl", "Brabham BT62|BT62", "Devel Sixteen", "W Motors Fenyr SuperSport|Fenyr", "Spania GTA Spano|GTA Spano", "Arrinera Hussarya|Hussarya", "Dendrobium D-1", "Icona Vulcano|Vulcano", "SCG 003|Glickenhaus 003", "Sin R1", "Tushek TS 900"],
      100: ["Mazzanti Evantra|Evantra"]
    }
  },
  {
    id: "v10-cars", type: "🎶 V10 Road Cars",
    prompt: "Name a road car sold with a V10 engine.",
    answers: {
      10:  ["Audi R8|R8 V10", "Lamborghini Gallardo|Gallardo", "Lamborghini Huracán|Huracan", "Dodge Viper|Viper"],
      30:  ["Porsche Carrera GT|Carrera GT", "Lexus LFA|LFA", "BMW M5 E60|E60 M5|BMW M5", "BMW M6 E63|E63 M6|BMW M6"],
      60:  ["Audi S6|S6 V10", "Audi RS6 C6|RS6 V10", "Audi S8|S8 V10", "Volkswagen Touareg V10 TDI|Touareg V10", "Volkswagen Phaeton V10 TDI", "Dodge Ram SRT-10|Ram SRT-10", "Ford Excursion V10|Ford F-250 V10"],
      85:  ["Alfa Romeo Prototipo|Bristol Fighter", "Wiesmann GT MF5|MF5", "Italdesign Zerouno|Zerouno", "McLaren Solus GT|Solus GT", "Red Bull RB17", "Connaught Type-D", "Ford Shelby GR-1"],
      100: ["Spania GTA Spano|GTA Spano"]
    }
  },
  {
    id: "inline6-cars", type: "💨 Inline-6 Legends",
    prompt: "Name a famous car powered by an inline-6 (straight-6) engine.",
    answers: {
      10:  ["Toyota Supra|Supra|Supra A80|Supra A90", "Nissan Skyline GT-R|Skyline|R32|R33|R34", "BMW M3|M3 E36|M3 E46|M3 F80|M3 G80"],
      30:  ["BMW M2|M2 Competition", "BMW M4|M4 Competition", "BMW M5 E28|M5 E34", "Jaguar E-Type|E-Type", "Datsun 240Z|Nissan 240Z|260Z|280Z", "Mercedes-Benz 300 SL|300 SL", "BMW Z4|Z3 M", "BMW M1|M1"],
      60:  ["Toyota Chaser|JZX100|Mark II|Cresta", "Toyota 2000GT|2000GT", "Aston Martin DB5|DB4|DB6", "Mercedes-Benz 190E 2.6|W124|300E|AMG 53", "BMW 330i|335i|340i|M340i|1M|M140i", "Toyota Land Cruiser", "Jeep Wrangler 4.0|Cherokee XJ", "Ford Falcon XR6 Turbo|Barra", "Nissan Patrol", "Lexus IS300|GS300|SC300", "Volvo S60 T6|XC90 T6", "Mazda CX-60|CX-90"],
      85:  ["Austin-Healey 3000|3000", "Triumph TR6|TR6|TR5", "TVR Tuscan|Cerbera Speed Six|Tamora", "Maserati 3500 GT|Mistral|Sebring", "Jaguar XJ220|XK120|XK140|XK150|XJR", "Nissan Laurel|Cefiro|Stagea", "Mercedes-AMG GT 53|CLS 53", "Dodge Charger Sixpack|Hurricane", "Land Rover Defender P400", "BMW 507|3.0 CSL|E9|E24 M635CSi", "Toyota Cressida|Soarer", "Holden Torana|Monaro"],
      100: ["TVR Sagaris|Sagaris"]
    }
  },
  {
    id: "roadsters", type: "🌅 Iconic Roadsters & Convertibles",
    prompt: "Name a famous roadster or convertible sports car.",
    answers: {
      10:  ["Mazda MX-5 Miata|Mazda MX-5|MX-5|Miata", "Porsche Boxster|Boxster|718 Boxster", "Honda S2000|S2000"],
      30:  ["BMW Z4|Z4", "BMW Z3|Z3", "Mercedes-Benz SL|SLK|SLC", "Audi TT Roadster|TT", "Porsche 911 Cabriolet|911 Targa", "Chevrolet Corvette Convertible|Corvette", "Jaguar F-Type Convertible|E-Type Roadster", "Ferrari Portofino|California|Roma Spider"],
      60:  ["Fiat 124 Spider|124 Spider", "Alfa Romeo Spider|4C Spider", "Nissan 350Z Roadster|370Z Roadster", "BMW Z8|Z8|BMW 507", "Lotus Elise|Elise", "MG MGB|MGB|MGA|MG TF|Cyberster", "Triumph Spitfire|TR6|TR4", "Shelby Cobra|AC Cobra|Cobra", "Porsche 550 Spyder|356 Speedster|918 Spyder", "Honda Beat|S660", "Suzuki Cappuccino|Cappuccino", "Toyota MR2 Spyder|MR-S"],
      85:  ["Austin-Healey Sprite|3000", "Datsun Fairlady|2000 Roadster", "Morgan Plus Four|Plus 8|Aero 8", "Caterham Seven|Seven", "Ariel Atom|Atom", "TVR Griffith|Chimaera", "Pontiac Solstice|Saturn Sky|Opel GT", "Chrysler Crossfire|Prowler", "Daihatsu Copen|Copen", "Renault Sport Spider", "Honda CR-X del Sol|del Sol", "Ferrari Monza SP1|SP2|250 California", "Mercedes-Benz SLR Stirling Moss"],
      100: ["Wiesmann MF3|MF3"]
    }
  },
  {
    id: "fast-wagons", type: "📦 Performance Wagons & Estates",
    prompt: "Name a high-performance wagon / estate / touring car.",
    answers: {
      10:  ["Audi RS6 Avant|RS6|RS6 Avant", "Audi RS4 Avant|RS4|RS4 Avant", "BMW M3 Touring|M3 Touring"],
      30:  ["Mercedes-AMG E63 Estate|E63 Wagon|E63 AMG", "Mercedes-AMG C63 Estate|C63 Wagon", "Volvo 850 R|850 T-5R|V70 R", "Porsche Taycan Sport Turismo|Cross Turismo", "Porsche Panamera Sport Turismo", "Škoda Octavia RS Combi|Octavia RS|Superb"],
      60:  ["Audi RS2 Avant|RS2", "BMW M5 Touring|M5 Touring|E34 M5 Touring|E61 M5 Touring", "Volvo V60 Polestar|V60|V90", "Volkswagen Golf R Variant|Passat R36", "Subaru Legacy GT Wagon|Impreza WRX Wagon|Levorg", "Cadillac CTS-V Wagon|CTS-V", "Dodge Magnum SRT8|Magnum", "Mercedes-AMG CLA 45 Shooting Brake|CLS 63 Shooting Brake", "Cupra Leon Sportstourer", "Seat Leon Cupra ST", "Ferrari FF|GTC4Lusso"],
      85:  ["Mitsubishi Lancer Evo IX Wagon|Evo Wagon", "Nissan Stagea 260RS|Stagea", "Jaguar XFR-S Sportbrake|XF Sportbrake", "Alfa Romeo 156 GTA Sportwagon|159", "Opel Insignia OPC Sports Tourer|Vectra OPC", "Saab 9-3 Turbo X SportCombi|9-5 Aero", "Ford Focus ST Estate|Mondeo ST220", "Holden HSV ClubSport Tourer", "Alpina B3 Touring|B5 Touring", "Mercedes-Benz E55 AMG Wagon|C32 AMG", "Peugeot 508 PSE SW", "Maserati Bellagio Fastback"],
      100: ["Aston Martin Vanquish Zagato Shooting Brake|Zagato Shooting Brake"]
    }
  },
  {
    id: "jdm-icons", type: "🌸 Legendary JDM Cars",
    prompt: "Name a legendary Japanese performance (JDM) car.",
    answers: {
      10:  ["Nissan Skyline GT-R|Skyline|R34|R32|R33", "Toyota Supra|Supra|Supra MK4", "Mazda RX-7|RX-7|RX7", "Honda Civic Type R|Civic Type R"],
      30:  ["Honda NSX|NSX", "Subaru Impreza WRX STI|WRX STI|Impreza", "Mitsubishi Lancer Evolution|Lancer Evo|Evo", "Nissan Silvia|S15|S14|S13|180SX", "Toyota AE86|AE86|Trueno", "Honda S2000|S2000", "Nissan GT-R R35|GT-R", "Mazda MX-5|Miata", "Lexus LFA|LFA"],
      60:  ["Toyota MR2|MR2", "Honda Integra Type R|Integra|DC2", "Nissan 350Z|370Z|300ZX|240Z", "Mitsubishi 3000GT|GTO|Eclipse", "Toyota Chaser|JZX100|Mark II", "Toyota Celica GT-Four|Celica", "Toyota GR Yaris|GR86|GT86", "Mazda RX-8|RX-8", "Nissan Fairlady Z", "Subaru BRZ|Legacy|Forester STI", "Honda CR-X|Prelude|Beat", "Suzuki Cappuccino|Swift Sport"],
      85:  ["Toyota 2000GT|2000GT", "Toyota Century|Soarer|Aristo|Crown", "Nissan Pulsar GTI-R|Stagea|Laurel|Cefiro", "Autozam AZ-1|AZ-1", "Mazda Cosmo|Eunos Cosmo", "Nissan R390 GT1|R390", "Subaru SVX|Alcyone|22B", "Mitsubishi FTO|Galant VR-4|Starion", "Honda S660|City Turbo", "Daihatsu Copen|Charade GTti", "Suzuki Alto Works|Cara", "Isuzu Piazza|117 Coupe", "Mitsuoka Orochi|Orochi"],
      100: ["Tommykaira ZZ|ZZ"]
    }
  },
  {
    id: "motorsport-series", type: "🏁 Motorsport Championships",
    prompt: "Name a major automobile racing series or championship.",
    answers: {
      10:  ["Formula 1|F1", "NASCAR", "WRC|World Rally Championship", "IndyCar|Indy 500"],
      30:  ["Formula 2|F2", "Formula 3|F3", "Formula E|FE", "WEC|World Endurance Championship|Le Mans", "DTM", "IMSA", "GT3|GT World Challenge", "Rally Dakar|Dakar"],
      60:  ["BTCC|British Touring Car Championship", "WTCR|WTCC", "Supercars|V8 Supercars", "Super GT", "Super Formula", "NHRA|Drag Racing", "Formula Drift|D1GP", "WRX|World Rallycross", "Extreme E", "F1 Academy", "Porsche Supercup", "NASCAR Xfinity|Truck Series", "ERC|European Rally Championship", "TCR"],
      85:  ["Can-Am", "Group C", "Group B", "Group A", "Trans-Am", "Champ Car|CART", "A1GP", "GP2|GP3", "Formula 3000|F3000", "Formula Ford|Formula Vee|Formula Renault", "JGTC", "JTCC", "ELMS|ALMS|Asian Le Mans", "Baja 1000|SCORE", "Pikes Peak", "Stadium Super Trucks", "Goodwood", "Stock Car Brasil", "ADAC GT Masters", "VLN|NLS"],
      100: ["Interserie"]
    }
  },
  {
    id: "designers", type: "🎨 Car Designers & Design Houses",
    prompt: "Name a famous automotive designer or design studio (coachbuilder).",
    answers: {
      10:  ["Pininfarina", "Bertone", "Italdesign"],
      30:  ["Giorgetto Giugiaro|Giugiaro", "Zagato", "Marcello Gandini|Gandini", "Gordon Murray", "Adrian Newey|Newey", "Ferdinand Porsche"],
      60:  ["Chris Bangle|Bangle", "Ian Callum|Callum", "Frank Stephenson|Stephenson", "Horacio Pagani|Pagani", "Henrik Fisker|Fisker", "Carroll Shelby|Shelby", "Ghia", "Touring Superleggera|Carrozzeria Touring", "Karmann", "Walter de Silva", "Peter Schreyer", "Flavio Manzoni", "Bruno Sacco|Sacco", "Leonardo Fioravanti", "Harley Earl", "Chip Foose"],
      85:  ["Malcolm Sayer|Sayer", "Sergio Scaglietti|Scaglietti", "Battista Farina", "Ercole Spada|Spada", "Paul Bracq|Bracq", "Giovanni Michelotti|Michelotti", "Pietro Frua|Frua", "Vignale", "Giotto Bizzarrini", "Mitja Borkert", "Luc Donckerwolke", "Gorden Wagener", "Franz von Holzhausen", "Marek Reichman", "Gerry McGovern", "J Mays", "Bill Mitchell", "Raymond Loewy", "Robert Opron", "Flaminio Bertoni", "Tom Tjaarda", "Jozef Kabaň|Jozef Kaban"],
      100: ["Franco Scaglione|Scaglione"]
    }
  },
  {
    id: "tuners", type: "🔧 Tuning Houses & Aftermarket Brands",
    prompt: "Name a famous car tuning company or performance division.",
    answers: {
      10:  ["AMG|Mercedes-AMG", "Brabus", "Mansory", "ABT|ABT Sportsline"],
      30:  ["Ruf", "Alpina", "Nismo", "Mugen", "Shelby", "Hennessey", "Liberty Walk|LBWK", "Novitec", "Polestar", "Abarth"],
      60:  ["Singer|Singer Vehicle Design", "RWB|Rauh-Welt Begriff", "HKS", "Spoon|Spoon Sports", "GReddy|Trust", "Rocket Bunny|Pandem", "Saleen", "Roush", "AC Schnitzer", "TechArt", "Hamann", "Vorsteiner", "VeilSide", "Mine's|Mines", "Top Secret", "TRD|Toyota Racing Development", "STI|Subaru Tecnica International", "Ralliart", "Mountune", "Cosworth", "Mopar"],
      85:  ["Koenig Specials|Koenig", "Gemballa", "9ff", "Manthey|Manthey Racing", "Gunther Werks", "Callaway", "Lingenfelter", "Dinan", "G-Power", "Carlsson", "Lorinser", "Renntech", "MTM", "Oettinger", "Irmscher", "Steinmetz", "Hartge", "Kelleners", "Tomei", "Amuse", "RE Amemiya", "MCR", "Varis", "Blitz", "Apexi", "Yenko", "Baldwin Motion", "Heico", "Hirsch", "Novitec Rosso", "1016 Industries"],
      100: ["Strosek"]
    }
  },
  {
    id: "racing-liveries", type: "🎨 Iconic Racing Liveries & Sponsors",
    prompt: "Name an iconic motorsport livery or famous racing sponsor.",
    answers: {
      10:  ["Red Bull", "Marlboro", "Gulf", "Martini"],
      30:  ["Ferrari Red|Rosso Corsa", "Monster Energy|Monster", "Shell", "Petronas", "Castrol", "Repsol", "Rothmans", "JPS|John Player Special"],
      60:  ["Jägermeister|Jagermeister", "Alitalia", "BWT", "Papaya|McLaren Papaya", "British Racing Green|BRG", "Silver Arrows", "555|State Express 555", "Subway|Brawn", "West", "Mild Seven", "Camel", "Vodafone", "HP", "Oracle", "Aramco", "Falken", "Pennzoil", "STP", "Goodwrench", "Calsonic"],
      85:  ["Silk Cut", "Renown|Mazda 787B", "Pink Pig", "Salzburg", "Psychedelic Hippie", "BMW Art Car", "Benson & Hedges|Buzzin Hornets", "Lucky Strike", "Gitanes", "Gauloises", "Fina", "Warsteiner", "Tic Tac", "Canon", "Tag Heuer", "Momo", "Vaillant", "Advan", "HKS", "Nismo", "Toms", "BP", "Total", "Elf", "Agip", "Eni", "Sonax", "Skoal Bandit"],
      100: ["Leyton House"]
    }
  },
  {
    id: "safety-tech", type: "🛡️ Car Safety & Driver Assists",
    prompt: "Name a car safety feature or driver assistance system.",
    answers: {
      10:  ["Seatbelt|Seat belt", "Airbag|Airbags", "ABS|Anti-lock braking system", "ESP|ESC|Stability control"],
      30:  ["Traction control|TCS", "Cruise control|Adaptive cruise control|ACC", "Lane keep assist|Lane departure warning|LKA", "Blind spot monitor|Blind spot detection|BSM", "Parking sensors|Backup camera|Reversing camera", "Headrest|Head restraint", "ISOFIX|Child seat"],
      60:  ["Crumple zone|Crumple zones", "AEB|Automatic emergency braking|Emergency braking", "Roll cage|Roll bar", "TPMS|Tire pressure monitoring", "Hill start assist|Hill descent control", "Collision warning|Forward collision warning", "360 camera|Surround view", "Head-up display|HUD", "Driver fatigue detection|Drowsiness alert", "Side impact beam", "Brake assist|EBA", "EBD|Electronic brakeforce distribution", "eCall", "Traffic sign recognition"],
      85:  ["Pretensioner|Seatbelt pretensioner", "Load limiter", "Knee airbag|Curtain airbag|Center airbag", "Collapsible steering column", "Laminated windshield|Safety glass", "Pedestrian airbag|Active hood|Pop-up hood", "Night vision", "Cross-traffic alert", "Active head restraint", "Run-flat tire|Run-flat", "Torque vectoring", "Roll stability control", "HANS device", "Halo", "Fuel cutoff switch|Inertia switch", "Fire suppression system"],
      100: ["WHIPS|Whiplash Protection System"]
    }
  },
  {
    id: "body-styles", type: "🚘 Car Body Styles",
    prompt: "Name a car body style.",
    answers: {
      10:  ["Sedan|Saloon", "SUV", "Coupe|Coupé", "Hatchback", "Convertible|Cabriolet"],
      30:  ["Wagon|Estate|Station wagon|Touring|Combi", "Pickup|Pickup truck|Truck", "Minivan|MPV|Van", "Roadster", "Crossover"],
      60:  ["Fastback", "Liftback", "Targa", "Shooting brake", "Spider|Spyder", "Limousine|Limo", "Microcar|Kei car", "Hardtop", "Notchback", "Buggy", "Ute"],
      85:  ["Barchetta", "Speedster", "Berlinetta", "Landaulet", "Brougham", "T-top", "Kammback", "Cabrio coach", "Torpedo", "Runabout", "Tourer", "Dual-cowl", "Panel van", "Hearse"],
      100: ["Phaeton"]
    }
  },
  {
    id: "famous-corners", type: "🏁 Famous Race Track Corners",
    prompt: "Name a famous corner / turn on a real-world race track.",
    answers: {
      10:  ["Eau Rouge", "Raidillon", "Corkscrew", "Karussell|Caracciola-Karussell"],
      30:  ["Parabolica|Curva Alboreto", "130R", "Hairpin|Fairmont Hairpin|Loews Hairpin", "Copse", "Maggotts and Becketts|Maggotts|Becketts", "Rascasse|La Rascasse", "Ascari|Variante Ascari", "Tamburello"],
      60:  ["Blanchimont", "Pouhon", "La Source", "Bus Stop", "Stowe", "Abbey", "Club", "Spoon|Spoon Curve", "Degner", "Sainte Devote", "Swimming Pool", "Mirabeau", "Casino Square|Massenet", "Lesmo|Curva Grande", "Acque Minerali", "Variante Alta", "Rivazza", "Senna S", "Turn 8|Istanbul Turn 8", "Mulsanne|Arnage|Indianapolis|Porsche Curves", "Tertre Rouge", "Pfluganzgarten|Pflanzgarten", "Flugplatz", "Schwedenkreuz", "Adenauer Forst", "Brünnchen|Brunnchen"],
      85:  ["Paddock Hill Bend", "Druids", "Craner Curves", "The Dipper|Skyline|The Chase", "Tarzan|Tarzanbocht", "Hugenholtz", "Schumacher S", "Sachskurve", "Ostkurve", "Bergwerk", "Kesselchen", "Mutkurve", "Schwalbenschwanz", "Hohe Acht", "Wippermann", "Hatzenbach", "Aremberg", "Karrusel", "Luffield", "Brooklands", "Hangar Straight", "Chapel", "Wall of Champions", "Peraltada", "Curva do Sol", "Ferradura", "Mergulho", "Junção", "Tosa", "Piratella", "Dunlop Curve"],
      100: ["Fuchsröhre|Fuchsrohre|Foxhole"]
    }
  },
  {
    id: "powertrains", type: "⛽ Fuels & Propulsion Types",
    prompt: "Name an automotive fuel or propulsion/powertrain type.",
    answers: {
      10:  ["Petrol|Gasoline|Gas", "Diesel", "Electric|Battery electric|BEV", "Hybrid|HEV"],
      30:  ["Plug-in hybrid|PHEV", "Hydrogen|Fuel cell|FCEV", "LPG|Autogas|Propane", "CNG|Natural gas", "Mild hybrid|MHEV", "Ethanol|E85|E10"],
      60:  ["Biodiesel", "Methanol", "E-fuel|Synthetic fuel", "Solar|Solar electric", "Range extender|EREV|REX", "Flex-fuel", "Nitromethane", "Steam", "LNG", "Biogas|Biomethane"],
      85:  ["HVO|Hydrotreated vegetable oil", "Dimethyl ether|DME", "Ammonia", "Compressed air", "Gas turbine|Jet turbine", "Flywheel hybrid", "Nuclear|Atomic", "Vegetable oil|WVO", "Kerosene", "Butanol", "Hydrogen combustion|H2-ICE"],
      100: ["Wood gas|Producer gas"]
    }
  },
  {
    id: "car-nicknames", type: "🏷️ Famous Car Nicknames",
    prompt: "Name a famous automotive nickname (for a car model).",
    answers: {
      10:  ["Godzilla", "Widowmaker", "G-Wagon|G Wagon", "Beetle|Bug"],
      30:  ["Miata", "Eleanor", "General Lee", "Herbie", "KITT", "Batmobile", "Hachiroku", "Bumblebee", "Silver Arrow"],
      60:  ["Clown Shoe", "Breadvan", "Pink Pig", "Red Pig", "Whale Tail", "Ducktail", "Gullwing", "Testarossa", "Vette", "Stang", "Beemer|Bimmer", "Evo", "Scooby", "Blobeye|Bugeye|Hawkeye", "Sharknose", "Pagoda", "Hammer|AMG Hammer", "Blackbird", "Devil Z", "Yellowbird", "Superbird", "Daytona"],
      85:  ["Flachbau|Slantnose", "Gassers", "Tin Lizzie", "Deuce Coupe", "Pony Car", "Land Yacht", "Lead Sled", "Brick|Flying Brick", "Cobra", "Terminator", "Foxbody", "Catfish Camaro", "Viper", "Lambo", "Fezza", "Porker", "Prancing Horse", "Raging Bull", "Trident", "Biscione", "Toad", "Frog-eye|Bugeye Sprite", "Rubber Bumper", "Jenson|Interceptor", "Hippie", "Shorttail|Longtail", "Green Monster", "Blue Flame", "White Zombie"],
      100: ["Moby Dick"]
    }
  },
  {
    id: "classics-60s-70s", type: "🏛️ 1960s & 1970s Classic Icons",
    prompt: "Name an iconic car from the 1960s or 1970s.",
    answers: {
      10:  ["Ford Mustang|Mustang", "Porsche 911|911", "Jaguar E-Type|E-Type", "Aston Martin DB5|DB5"],
      30:  ["Lamborghini Miura|Miura", "Lamborghini Countach|Countach", "Ferrari 250 GTO|250 GTO", "Chevrolet Corvette Stingray|Corvette C2|Corvette C3", "Chevrolet Camaro|Camaro", "Dodge Charger|Charger", "Dodge Challenger|Challenger", "Ford GT40|GT40", "Datsun 240Z|Nissan 240Z", "Mini Cooper|Mini"],
      60:  ["Shelby Cobra|AC Cobra|Cobra", "Ferrari Daytona|365 GTB/4|Dino 246", "Lancia Stratos|Stratos", "BMW 2002|2002 Turbo", "BMW M1|M1", "BMW 3.0 CSL|3.0 CSL", "Mercedes-Benz 280 SL|Pagoda|600 Grosser", "De Tomaso Pantera|Pantera", "Alpine A110|A110", "Citroën DS|DS|Citroen SM", "Volkswagen Golf GTI|Golf MK1", "Toyota 2000GT|2000GT", "Nissan Skyline GT-R Hakosuka|Hakosuka|Kenmeri", "Pontiac GTO|Firebird Trans Am", "Lotus Esprit|Elan|Europa", "Alfa Romeo Giulia|GTV|Montreal|Spider", "Maserati Ghibli|Bora|Merak", "Porsche 914|928|924|917"],
      85:  ["Jensen Interceptor|Interceptor", "Renault 5|R5", "Peugeot 504", "Fiat 124 Spider|Dino|X1/9", "Lancia Fulvia|Beta Montecarlo", "Opel GT|Manta|Ascona", "Ford Capri|Escort MK1|Cortina", "Saab 99 Turbo|900 Turbo|Sonett", "Volvo P1800|1800ES|240", "Triumph TR6|Spitfire|Stag", "MG MGB|MGB", "Austin-Healey 3000", "Rolls-Royce Silver Shadow", "De Tomaso Mangusta", "Bizzarrini 5300 GT", "Monteverdi High Speed", "Facel Vega HK500", "Škoda 110 R|Skoda 110 R|130 RS", "Tatra 603|Tatra 613", "Matra Bagheera"],
      100: ["Iso Grifo|Grifo"]
    }
  },
  {
    id: "interior-parts", type: "🎛️ Dashboard & Interior Parts",
    prompt: "Name a part or control found inside a car's cabin / dashboard.",
    answers: {
      10:  ["Steering wheel", "Speedometer", "Gear shifter|Shifter|Gear stick|Gear knob", "Pedals|Gas pedal|Accelerator|Brake pedal|Clutch pedal"],
      30:  ["Tachometer|Rev counter", "Odometer", "Handbrake|Parking brake", "Glovebox|Glove box|Glove compartment", "Rearview mirror|Mirror", "Turn signal stalk|Indicator stalk|Blinker", "Sun visor", "Seat|Bucket seat", "Infotainment screen|Touchscreen|Radio", "Air vent|AC vent", "Horn"],
      60:  ["Headrest", "Center console", "Armrest", "Cup holder|Cupholder", "Paddle shifters|Paddles", "Hazard button|Hazard lights", "Ignition switch|Start button|Keyhole", "Fuel gauge", "Temperature gauge|Coolant gauge", "Boost gauge", "Oil pressure gauge", "Trip odometer|Trip computer", "Window switch", "Door handle|Door card", "Headliner", "Floor mat", "Wiper stalk", "Defroster|Defogger", "Climate control|Heater", "Shift boot", "Roll cage", "Dome light|Map light", "Cigarette lighter|12V socket"],
      85:  ["Dead pedal|Footrest", "Grab handle|Oh shit handle", "Check engine light|MIL", "Shift light", "Kill switch|Battery cutoff", "Hydraulic handbrake", "Alcantara trim", "Cargo cover|Parcel shelf", "A-pillar|B-pillar|C-pillar", "Sill plate|Scuff plate", "Kick panel", "Heater core", "Blower motor", "Clock spring", "Steering column", "Dimmer switch|Rheostat", "Voltmeter|Ammeter", "Chronograph|Lap timer", "Manettino|Drive mode selector", "Brake bias adjuster"],
      100: ["Choke knob|Manual choke|Choke"]
    }
  }
];

