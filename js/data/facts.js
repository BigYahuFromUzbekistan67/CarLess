// CarLess - Car Facts Database
// Used in FactLess game mode

const FACTS_DB = [
  {
    id: 1, carId: 56, carName: "Bugatti Chiron",
    trueFact: "The Bugatti Chiron's engine produces 1,500 horsepower from a 8.0-litre W16 engine with four turbochargers.",
    extraTrueFacts: [
      "The Bugatti Chiron is named after Monegasque racing driver Louis Chiron.",
      "The Bugatti Chiron uses a 7-speed dual-clutch automatic transmission and all-wheel drive."
    ],
    falseFacts: [
      "The Bugatti Chiron's engine produces 1,200 horsepower from a 6.5-litre W12 engine with two turbochargers.",
      "The Bugatti Chiron uses a twin-turbocharged V8 engine producing 1,500 horsepower.",
      "The Bugatti Chiron has a top speed electronically limited to 380 km/h."
    ],
    category: "powertrain"
  },
  {
    id: 2, carId: 56, carName: "Bugatti Chiron",
    trueFact: "The Bugatti Chiron can accelerate from 0 to 100 km/h in just 2.4 seconds.",
    extraTrueFacts: [
      "Production of the Bugatti Chiron was limited to 500 units at the Molsheim factory in France.",
      "At full throttle, the Bugatti Chiron's 100-litre fuel tank can be emptied in under 10 minutes."
    ],
    falseFacts: [
      "The Bugatti Chiron can accelerate from 0 to 100 km/h in just 1.9 seconds.",
      "The Bugatti Chiron can accelerate from 0 to 100 km/h in just 3.1 seconds.",
      "The Bugatti Chiron can accelerate from 0 to 100 km/h in just 2.8 seconds."
    ],
    category: "performance"
  },
  {
    id: 3, carId: 1, carName: "Ferrari F40",
    trueFact: "The Ferrari F40 was the last Ferrari model personally approved by Enzo Ferrari before his death in 1988.",
    extraTrueFacts: [
      "The Ferrari F40 was powered by a twin-turbocharged 2.9-litre V8 engine.",
      "The Ferrari F40 used Kevlar, carbon fibre, and aluminium body panels to keep its weight around 1,100 kg."
    ],
    falseFacts: [
      "The Ferrari F40 was the first Ferrari model to feature an automatic gearbox as standard equipment.",
      "The Ferrari F40 was designed to celebrate Ferrari's 45th anniversary in 1984.",
      "The Ferrari F40 was the first production car to exceed 300 km/h when tested by Ferrari's own engineers."
    ],
    category: "history"
  },
  {
    id: 4, carId: 1, carName: "Ferrari F40",
    trueFact: "The Ferrari F40 has no carpet, air conditioning, or radio – it was stripped to the bare essentials for performance.",
    extraTrueFacts: [
      "The Ferrari F40 was built to celebrate Ferrari's 40th anniversary in 1987.",
      "Early Ferrari F40 models featured sliding Lexan plastic side windows instead of roll-down glass."
    ],
    falseFacts: [
      "The Ferrari F40 was equipped with a full leather interior and climate control system for comfort.",
      "The Ferrari F40 was the first Ferrari with drive-by-wire throttle control.",
      "The Ferrari F40 originally featured a digital dashboard with multiple driving modes."
    ],
    category: "features"
  },
  {
    id: 5, carId: 11, carName: "Lamborghini Countach LP400",
    trueFact: "The Lamborghini Countach name was inspired by a Piedmontese exclamation of amazement.",
    extraTrueFacts: [
      "The Lamborghini Countach was styled by Marcello Gandini at Bertone and popularized scissor doors.",
      "The Lamborghini Countach LP400 used a mid-mounted 3.9-litre naturally aspirated V12 engine."
    ],
    falseFacts: [
      "The Lamborghini Countach was named after a famous Italian racing circuit.",
      "The Lamborghini Countach name comes from a Latin word meaning 'lightning'.",
      "The Lamborghini Countach was named in honor of founder Ferruccio Lamborghini's birthplace."
    ],
    category: "history"
  },
  {
    id: 6, carId: 58, carName: "Koenigsegg Agera RS",
    trueFact: "The Koenigsegg Agera RS set a production car speed record of 447.19 km/h (277.87 mph) in 2017 on a public road in Nevada.",
    extraTrueFacts: [
      "Only 25 units of the Koenigsegg Agera RS were built in Ängelholm, Sweden.",
      "The Koenigsegg Agera RS uses a twin-turbocharged 5.0-litre V8 engine capable of running on E85 biofuel."
    ],
    falseFacts: [
      "The Koenigsegg Agera RS set a production car speed record of 421 km/h on a private test track in Sweden.",
      "The Koenigsegg Agera RS set a production car speed record of 431 km/h using nitrous oxide injection.",
      "The Koenigsegg Agera RS achieved 447 km/h at the Bonneville Salt Flats in Utah."
    ],
    category: "performance"
  },
  {
    id: 7, carId: 37, carName: "Nissan Skyline GT-R R34",
    trueFact: "The Nissan Skyline GT-R R34 was officially rated at 206 kW (276 hp), but many suspect it actually produced closer to 330 hp from the factory.",
    extraTrueFacts: [
      "The Nissan Skyline GT-R R34 was powered by the twin-turbocharged 2.6-litre RB26DETT inline-six engine.",
      "The Nissan Skyline GT-R R34 featured a dashboard Multi-Function Display showing live boost pressure and oil temperature."
    ],
    falseFacts: [
      "The Nissan Skyline GT-R R34 was officially rated at 350 hp, making it one of the most powerful Japanese cars of its era.",
      "The Nissan Skyline GT-R R34 used a naturally aspirated 3.5-litre V6 engine producing 276 hp.",
      "The Nissan Skyline GT-R R34 was officially the fastest production car Japan ever exported."
    ],
    category: "powertrain"
  },
  {
    id: 8, carId: 42, carName: "Mazda RX-7 FD",
    trueFact: "The Mazda RX-7 FD used a twin-turbocharged rotary (Wankel) engine, the only mainstream sports car to do so in the 1990s.",
    extraTrueFacts: [
      "The Mazda RX-7 FD was powered by the 1.3-litre 13B-REW twin-rotor engine.",
      "The Mazda RX-7 FD achieved a near-50:50 front-to-rear weight distribution thanks to its compact front-midship engine placement."
    ],
    falseFacts: [
      "The Mazda RX-7 FD used a twin-turbocharged V6 engine, unique for its class in the 1990s.",
      "The Mazda RX-7 FD was powered by a naturally aspirated 4-cylinder engine with a sequential supercharger.",
      "The Mazda RX-7 FD featured a unique inline-6 engine mounted transversely for better weight balance."
    ],
    category: "powertrain"
  },
  {
    id: 9, carId: 53, carName: "McLaren P1",
    trueFact: "The McLaren P1 uses a combined electric motor and twin-turbocharged V8 to produce 916 hp, allowing it to lap the Nürburgring in under 7 minutes.",
    extraTrueFacts: [
      "McLaren built exactly 375 production units of the road-going P1.",
      "The McLaren P1 features an active rear wing that can extend up to 300 mm on track and act as an airbrake."
    ],
    falseFacts: [
      "The McLaren P1 uses a naturally aspirated V12 with an electric motor to produce 916 hp.",
      "The McLaren P1 was the first hybrid hypercar to exceed 1,000 hp in combined output.",
      "The McLaren P1 has a drag coefficient of 0.29, making it one of the most aerodynamically efficient hypercars."
    ],
    category: "powertrain"
  },
  {
    id: 10, carId: 44, carName: "Ford Mustang Shelby GT500",
    trueFact: "The 2020 Ford Mustang Shelby GT500 produces 760 horsepower from a supercharged 5.2-litre V8 – the most powerful Ford production engine ever.",
    extraTrueFacts: [
      "The 2020 Ford Mustang Shelby GT500 uses a 7-speed Tremec dual-clutch transmission.",
      "The 2020 Shelby GT500's Carbon Fiber Track Package replaces the rear seats and adds exposed carbon-fibre wheels."
    ],
    falseFacts: [
      "The 2020 Ford Mustang Shelby GT500 produces 760 hp from a twin-turbocharged 5.0-litre V8 engine.",
      "The 2020 Ford Mustang Shelby GT500 produces 850 hp from a supercharged 6.2-litre V8 engine.",
      "The 2020 Ford Mustang Shelby GT500 produces 700 hp, the same as the original 1967 GT500."
    ],
    category: "powertrain"
  },
  {
    id: 11, carId: 84, carName: "Subaru Impreza WRX STI",
    trueFact: "The Subaru WRX STI uses a boxer (flat) 4-cylinder engine – a layout unique among mainstream performance sedans.",
    extraTrueFacts: [
      "STI stands for Subaru Tecnica International, Subaru's motorsport division.",
      "The Subaru Impreza WRX STI became an icon of World Rally Championship competition in blue paint with gold wheels."
    ],
    falseFacts: [
      "The Subaru WRX STI uses an inline-4 engine mounted longitudinally, similar to many rally-bred competitors.",
      "The Subaru WRX STI uses an AWD system shared with Lamborghini due to a technical partnership.",
      "The Subaru WRX STI originally had a turbocharged V6 engine before switching to the flat-4 in later generations."
    ],
    category: "powertrain"
  },
  {
    id: 12, carId: 50, carName: "Chevrolet Corvette C8",
    trueFact: "The Corvette C8 is the first mid-engine Corvette in the nameplate's history, with the engine positioned behind the driver.",
    extraTrueFacts: [
      "The base Chevrolet Corvette C8 Stingray is powered by a naturally aspirated 6.2-litre LT2 V8 engine.",
      "The Corvette C8 sends power to the rear wheels through an 8-speed dual-clutch transmission."
    ],
    falseFacts: [
      "The Corvette C8 introduced the first turbocharged engine in Corvette's history.",
      "The Corvette C8 moved to an all-wheel-drive layout for the first time in Corvette history.",
      "The Corvette C8 was the first Corvette offered exclusively as a convertible."
    ],
    category: "history"
  },
  {
    id: 13, carId: 32, carName: "Toyota Supra A80",
    trueFact: "The Toyota Supra A80's legendary 2JZ-GTE engine is famous for handling over 1,000 hp with mostly stock internals.",
    extraTrueFacts: [
      "The Toyota Supra A80 turbo models used a Getrag V160 6-speed manual gearbox.",
      "The Toyota Supra A80's 3.0-litre 2JZ-GTE inline-six used a cast-iron block and sequential twin turbochargers."
    ],
    falseFacts: [
      "The Toyota Supra A80 shares its engine block with the Lexus SC400's V8, modified for inline configuration.",
      "The Toyota Supra A80 used a ceramic turbocharger, the first production car to do so.",
      "The Toyota Supra A80 was the world's first production car with a factory-fitted launch control system."
    ],
    category: "powertrain"
  },
  {
    id: 14, carId: 15, carName: "Porsche Carrera GT",
    trueFact: "The Porsche Carrera GT uses a naturally-aspirated V10 engine originally developed for a Formula 1 project that was cancelled.",
    extraTrueFacts: [
      "The Porsche Carrera GT features a beechwood shift knob paying homage to the Porsche 917 race car.",
      "The Porsche Carrera GT was built around a carbon-fibre reinforced plastic (CFRP) monocoque and subframe."
    ],
    falseFacts: [
      "The Porsche Carrera GT uses a twin-turbocharged V8 engine developed for Le Mans racing.",
      "The Porsche Carrera GT uses a naturally-aspirated V12 engine derived from the 917 race car.",
      "The Porsche Carrera GT uses the same flat-6 engine as the 911 GT1, but enlarged to 5.7 litres."
    ],
    category: "powertrain"
  },
  {
    id: 15, carId: 60, carName: "Rolls-Royce Phantom VIII",
    trueFact: "The Rolls-Royce Phantom VIII has a 'Gallery dashboard' – a full-width glass-enclosed display case that customers can fill with personal items.",
    extraTrueFacts: [
      "The Rolls-Royce Phantom VIII is powered by a twin-turbocharged 6.75-litre V12 engine.",
      "The Rolls-Royce Phantom VIII rides on an all-aluminium spaceframe platform called the 'Architecture of Luxury'."
    ],
    falseFacts: [
      "The Rolls-Royce Phantom VIII features a retractable roof section called the 'starlight panel', unique to this model.",
      "The Rolls-Royce Phantom VIII is entirely handbuilt with no automated processes in its manufacturing.",
      "The Rolls-Royce Phantom VIII requires a full week of hand-stitching for the interior leather alone."
    ],
    category: "features"
  },
  {
    id: 16, carId: 68, carName: "Rimac Nevera",
    trueFact: "The Rimac Nevera produces 1,914 horsepower and can accelerate from 0-100 km/h in 1.97 seconds, making it one of the fastest accelerating production cars ever made.",
    extraTrueFacts: [
      "The Rimac Nevera is named after a sudden, powerful Mediterranean storm that races across the Adriatic Sea off Croatia.",
      "The Rimac Nevera uses a 120 kWh lithium-manganese-nickel battery pack integrated structurally into its carbon monocoque."
    ],
    falseFacts: [
      "The Rimac Nevera produces 1,914 hp and achieves 0-100 km/h in 1.1 seconds, the fastest ever recorded.",
      "The Rimac Nevera produces 1,600 hp and can achieve 0-100 km/h in 2.2 seconds.",
      "The Rimac Nevera produces 2,000 hp and is electronically limited to 400 km/h top speed."
    ],
    category: "performance"
  },
  {
    id: 17, carId: 36, carName: "Nissan GT-R R35",
    trueFact: "The Nissan GT-R R35 has a dual-clutch transaxle gearbox mounted at the rear for near-perfect 50/50 weight distribution.",
    extraTrueFacts: [
      "Each Nissan GT-R R35 VR38DETT 3.8-litre twin-turbo V6 engine is hand-assembled by a master craftsman known as a 'Takumi'.",
      "The Nissan GT-R R35 debuted in 2007 and remained in production for over 17 years."
    ],
    falseFacts: [
      "The Nissan GT-R R35 uses a conventional automatic gearbox positioned next to the engine in the front.",
      "The Nissan GT-R R35 was the first production car to use carbon ceramic brakes as standard equipment.",
      "The Nissan GT-R R35 uses an AWD system developed in partnership with Mitsubishi from the Evo programme."
    ],
    category: "engineering"
  },
  {
    id: 18, carId: 88, carName: "Lexus LFA",
    trueFact: "The Lexus LFA's V10 engine revs so fast (9,000 rpm) that a traditional analog tachometer couldn't keep up, so Lexus used a digital display.",
    extraTrueFacts: [
      "Yamaha's musical instrument division helped tune the intake and exhaust acoustics of the Lexus LFA's V10.",
      "Only 500 units of the Lexus LFA were produced worldwide between 2010 and 2012."
    ],
    falseFacts: [
      "The Lexus LFA was the first production car to use a carbon fibre monocoque chassis in its class.",
      "The Lexus LFA uses the same V10 engine as the Lexus IS-F, enlarged from 5.0 to 4.8 litres.",
      "The Lexus LFA has a top speed of 350 km/h, matching the Bugatti Veyron of the same era."
    ],
    category: "engineering"
  },
  {
    id: 19, carId: 24, carName: "Mercedes-Benz S63 AMG",
    trueFact: "The Mercedes-Benz AMG V8 biturbo engine used in the S63 is assembled entirely by a single technician, who then signs the engine cover.",
    extraTrueFacts: [
      "Mercedes-AMG's engine assembly philosophy is known as 'One Man, One Engine' at its Affalterbach facility.",
      "The Mercedes-Benz S63 AMG combines flagship S-Class luxury with AMG's 4MATIC+ all-wheel-drive performance."
    ],
    falseFacts: [
      "The Mercedes-Benz S63 AMG uses a shared engine platform with Aston Martin, established in their 2013 partnership.",
      "The Mercedes-Benz S63 AMG's engine is assembled by a team of exactly 4 engineers, all former Formula 1 technicians.",
      "The Mercedes-Benz S63 AMG uses the same engine block as the SLS AMG, modified with direct injection."
    ],
    category: "manufacturing"
  },
  {
    id: 20, carId: 65, carName: "Tesla Model S Plaid",
    trueFact: "The Tesla Model S Plaid uses three electric motors and can accelerate from 0-100 km/h in under 2.1 seconds in 'Plaid' mode.",
    extraTrueFacts: [
      "The name 'Plaid' is a reference to the 1987 sci-fi comedy movie Spaceballs.",
      "The Tesla Model S Plaid delivers over 1,000 horsepower with a drag coefficient of just 0.208."
    ],
    falseFacts: [
      "The Tesla Model S Plaid uses a single large electric motor and achieves 0-100 km/h in 2.1 seconds.",
      "The Tesla Model S Plaid uses two electric motors similar to the standard Model S Performance variant.",
      "The Tesla Model S Plaid's 'Plaid' mode requires a special $10,000 software subscription to unlock."
    ],
    category: "powertrain"
  },
  {
    id: 21, carId: 86, carName: "Pagani Huayra BC Roadster",
    trueFact: "The Pagani Huayra features active aerodynamics with four independent flaps that adjust 100 times per second based on driving conditions.",
    extraTrueFacts: [
      "The Pagani Huayra is named after Huayra-tata, the Quechua god of the winds.",
      "The Pagani Huayra uses a bespoke twin-turbocharged 6.0-litre V12 engine built by Mercedes-AMG."
    ],
    falseFacts: [
      "The Pagani Huayra features a fixed carbon fibre wing and uses drag-reduction system (DRS) from Formula 1.",
      "The Pagani Huayra was the first hypercar to use Mercedes-AMG's V12 engine in its production cars.",
      "The Pagani Huayra uses a manual 6-speed gearbox from the Lamborghini Gallardo."
    ],
    category: "technology"
  },
  {
    id: 22, carId: 14, carName: "Porsche 918 Spyder",
    trueFact: "The Porsche 918 Spyder was the first production car to lap the Nürburgring Nordschleife in under 7 minutes.",
    extraTrueFacts: [
      "The Porsche 918 Spyder pairs a 4.6-litre naturally aspirated V8 with two electric motors for 887 hp.",
      "Porsche built exactly 918 units of the 918 Spyder, featuring distinctive top-mounted exhaust pipes."
    ],
    falseFacts: [
      "The Porsche 918 Spyder was the first hybrid car to win the 24 Hours of Le Mans.",
      "The Porsche 918 Spyder can travel up to 50 km on electric power alone, more than any hybrid of its era.",
      "The Porsche 918 Spyder uses the same V8 engine as the Carrera GT, upgraded with hybrid assistance."
    ],
    category: "performance"
  },
  {
    id: 23, carId: 85, carName: "Mitsubishi Lancer Evolution X",
    trueFact: "The Mitsubishi Lancer Evolution features Super All-Wheel Control (S-AWC) that can vector torque independently to each wheel.",
    extraTrueFacts: [
      "The Mitsubishi Lancer Evolution X was the tenth and final generation of the Lancer Evolution nameplate.",
      "The Mitsubishi Lancer Evolution X switched to an all-aluminium 2.0-litre 4B11T turbocharged inline-four engine."
    ],
    falseFacts: [
      "The Mitsubishi Lancer Evolution X was the first car to offer launch control as a standard feature.",
      "The Mitsubishi Lancer Evolution X uses a front-wheel-drive layout for optimal weight distribution.",
      "The Mitsubishi Lancer Evolution X was powered by a 2.5-litre turbocharged flat-4 engine from Subaru."
    ],
    category: "technology"
  },
  {
    id: 24, carId: 30, carName: "Audi RS3 Sportback",
    trueFact: "The Audi RS3 uses a 2.5-litre 5-cylinder turbocharged engine – the only 5-cylinder engine still offered in a modern performance car.",
    extraTrueFacts: [
      "The Audi RS3's inline-five engine uses a distinctive 1-2-4-5-3 firing order that produces a signature warble.",
      "The 8Y generation Audi RS3 introduced a rear 'RS Torque Splitter' capable of sending up to 100% of rear torque to one wheel."
    ],
    falseFacts: [
      "The Audi RS3 uses a 2.0-litre 4-cylinder turbocharged engine making it unique for using under 2 litres for this power output.",
      "The Audi RS3's engine is derived from the Audi R8's V10, downsized to fit the compact body.",
      "The Audi RS3 was the first Audi to offer a rear-wheel-drive mode via its quattro AWD system."
    ],
    category: "powertrain"
  },
  {
    id: 25, carId: 77, carName: "Alfa Romeo Giulia Quadrifoglio",
    trueFact: "The Alfa Romeo Giulia Quadrifoglio set the Nürburgring production sedan record in 2016 with a lap time of 7 minutes 32 seconds.",
    extraTrueFacts: [
      "The Alfa Romeo Giulia Quadrifoglio is powered by a twin-turbocharged 2.9-litre V6 engine producing 510 hp.",
      "The four-leaf clover (Quadrifoglio) badge has been Alfa Romeo's good-luck racing emblem since 1923."
    ],
    falseFacts: [
      "The Alfa Romeo Giulia Quadrifoglio uses a V8 engine borrowed from Ferrari, detuned to 510 hp.",
      "The Alfa Romeo Giulia Quadrifoglio was the first Alfa Romeo in 20 years to use a rear-wheel-drive layout.",
      "The Alfa Romeo Giulia Quadrifoglio's chassis was co-developed with Maserati using a shared platform."
    ],
    category: "performance"
  },
  {
    id: 26, carId: 68, carName: "Rimac Nevera",
    trueFact: "The Rimac Nevera can accelerate from 0 to 100 km/h in an astonishing 1.81 seconds, with four independent electric motors.",
    extraTrueFacts: [
      "In 2023, the Rimac Nevera broke 23 performance records in a single day at the Automotive Testing Papenburg facility.",
      "The Rimac Nevera also set a Guinness World Record for the fastest speed driven in reverse at 275.74 km/h."
    ],
    falseFacts: [
      "The Rimac Nevera uses a three-motor setup similar to the Tesla Model S Plaid.",
      "The Rimac Nevera has a top speed limited to 320 km/h for battery safety.",
      "The Rimac Nevera is built entirely on a modified Porsche Taycan platform."
    ],
    category: "performance"
  },
  {
    id: 27, carId: 88, carName: "Lexus LFA",
    trueFact: "The Lexus LFA's 4.8L V10 revs so quickly from idle to 9,000 RPM (0.6 seconds) that an analog tachometer could not keep up, necessitating a digital display.",
    extraTrueFacts: [
      "The Lexus LFA's 1LR-GUE V10 engine weighs less than Toyota's contemporary 3.5-litre V6.",
      "The Lexus LFA features a rear-mounted 6-speed Automated Sequential Gearbox (ASG) transaxle."
    ],
    falseFacts: [
      "The Lexus LFA was built with an aluminum monocoque co-developed with Aston Martin.",
      "The Lexus LFA used a standard 6-speed manual transmission as its only gearbox choice.",
      "The Lexus LFA was manufactured in over 2,500 units worldwide."
    ],
    category: "engineering"
  },
  {
    id: 28, carId: 49, carName: "Dodge Viper ACR",
    trueFact: "The Dodge Viper ACR produces nearly 1,000 kg of downforce at top speed thanks to its massive adjustable carbon fiber wing and aerodynamic diffuser.",
    extraTrueFacts: [
      "The Dodge Viper ACR is powered by a naturally aspirated 8.4-litre V10 engine paired with a 6-speed manual gearbox.",
      "ACR stands for American Club Racer, a street-legal track-focused package for the Viper."
    ],
    falseFacts: [
      "The Dodge Viper ACR featured an active rear wing that functioned as an air brake.",
      "The Dodge Viper ACR was powered by a supercharged 6.2-litre Hellcat V8 engine.",
      "The Dodge Viper ACR used ceramic brakes borrowed from the Ferrari 458."
    ],
    category: "performance"
  },
  {
    id: 29, carId: 101, carName: "Škoda Octavia RS TDI",
    trueFact: "The Škoda Octavia RS TDI combines sports styling and suspension tuning with a high-torque 2.0 TDI engine capable of over 1,000 km on a single tank.",
    extraTrueFacts: [
      "The Škoda Octavia RS has been offered in both liftback sedan and Combi estate body styles.",
      "The Škoda Octavia RS TDI is available with an optional DSG dual-clutch automatic transmission and all-wheel drive."
    ],
    falseFacts: [
      "The Škoda Octavia RS TDI uses a twin-turbocharged 3.0-litre V6 diesel engine.",
      "The Škoda Octavia RS TDI was only sold with a 6-speed manual gearbox.",
      "The Škoda Octavia RS TDI is the only modern front-wheel drive car with rear-wheel steering."
    ],
    category: "powertrain"
  },
  {
    id: 30, carId: 106, carName: "Volkswagen Touareg V10 TDI",
    trueFact: "In 2006, a standard Volkswagen Touareg V10 TDI towed a 155-tonne Boeing 747 aircraft along a runway to prove its massive 750 Nm torque.",
    extraTrueFacts: [
      "The Volkswagen Touareg V10 TDI was powered by a 5.0-litre twin-turbocharged V10 diesel engine.",
      "The Touareg shared its core platform with the first-generation Porsche Cayenne and Audi Q7."
    ],
    falseFacts: [
      "The Volkswagen Touareg V10 TDI was created specifically for the Paris-Dakar rally with 900 hp.",
      "The Volkswagen Touareg V10 TDI was the first diesel car to win the 24 Hours of Le Mans.",
      "The Volkswagen Touareg V10 TDI used two separate 5-cylinder petrol engines joined at the crankshaft."
    ],
    category: "history"
  }
];

function getRandomFact() {
  return FACTS_DB[Math.floor(Math.random() * FACTS_DB.length)];
}

function getFactsByCategory(category) {
  return FACTS_DB.filter(f => f.category === category);
}

function buildFactQuestion(fact, mode = 'find_truth') {
  // mode: 'find_truth' (find the 1 true fact among 3 lies) or 'find_lie' (find the 1 false fact among 3 true facts)
  const shuffleList = (arr) => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  if (mode === 'find_truth') {
    const options = shuffleList([fact.trueFact, ...fact.falseFacts.slice(0, 3)]);
    return { options, correct: fact.trueFact, mode };
  } else {
    // find_lie - 1 false fact hidden among 3 genuine true facts about this car
    const chosenFalse = fact.falseFacts[Math.floor(Math.random() * fact.falseFacts.length)];
    const truePool = [fact.trueFact, ...(fact.extraTrueFacts || [])];
    const distractors = shuffleList(truePool).slice(0, 3);
    const options = shuffleList([chosenFalse, ...distractors]);
    return { options, correct: chosenFalse, mode };
  }
}
