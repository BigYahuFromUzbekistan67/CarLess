// CarLess - Fill-in-the-blank Texts Database
// Used in TextLess game mode
// All templates have [BLANK_1]..[BLANK_10] in strict reading order matching words[] and hints[].

const TEXTS_DB = [
  {
    id: 1,
    category: "Technical Description",
    title: "How a Turbocharger Works",
    words: ["exhaust", "turbine", "compressor", "intercooler", "density", "power", "boost", "wastegate", "lag", "manifold"],
    template: `A turbocharger is a forced induction device that uses [BLANK_1] gases to spin a [BLANK_2] wheel. This wheel is connected to a [BLANK_3] wheel on the same shaft, which compresses the intake air. The compressed air then passes through an [BLANK_4] that cools it, increasing its [BLANK_5]. Higher air density allows more fuel to be injected, increasing engine [BLANK_6]. The amount of pressure – known as [BLANK_7] – is regulated by a [BLANK_8] valve. One downside of turbocharged engines is [BLANK_9] – a brief delay between throttle input and power delivery, caused by the time needed to spool the turbine. The compressed air is then distributed through the intake [BLANK_10].`,
    hints: [
      "What comes out of an engine's tailpipe",
      "The spinning wheel driven by hot gases",
      "Opposite function to a turbine – it squeezes intake air",
      "A heat exchanger in the intake system",
      "How tightly air molecules are packed together",
      "What everyone wants more of from their engine",
      "The intake pressure measurement in turbocharged systems",
      "A valve that regulates maximum turbo pressure",
      "A brief delay or hesitation in throttle response",
      "The intake chamber that distributes air to the cylinders"
    ]
  },
  {
    id: 2,
    category: "Motorsport History",
    title: "The 1976 Formula 1 Season",
    words: ["Lauda", "Ferrari", "Nürburgring", "fire", "recovered", "Hunt", "McLaren", "points", "Japan", "championship"],
    template: `The 1976 Formula 1 World Championship is one of the most dramatic in racing history. Niki [BLANK_1] was dominating the season in his [BLANK_2] when disaster struck at the [BLANK_3] in Germany. His car crashed and caught [BLANK_4], leaving him with severe burns. Despite his injuries, he [BLANK_5] remarkably quickly and returned to racing just 42 days later. Meanwhile, James [BLANK_6] in the [BLANK_7] was closing the gap in [BLANK_8] throughout the rest of the season. The deciding race took place in [BLANK_9] at Fuji. Despite trailing in the [BLANK_10] fight, Hunt claimed the title when Lauda withdrew from the wet race.`,
    hints: [
      "Austrian F1 legend",
      "The Italian manufacturer in red",
      "Germany's famous racing circuit",
      "What broke out in Lauda's crash",
      "What Lauda did against all odds",
      "British champion that year",
      "The British constructor",
      "Units used to calculate standings",
      "Country with the deciding race",
      "The season-long title battle"
    ]
  },
  {
    id: 3,
    category: "Car Review",
    title: "Porsche 911 GT3 RS Test Drive",
    words: ["naturally", "steering", "rear-wheel", "apex", "understeer", "gearbox", "throttle", "downforce", "track", "titanium"],
    template: `Behind the wheel of the Porsche 911 GT3 RS, every sensation is amplified. The [BLANK_1] aspirated flat-six engine howls behind the driver as the car is pushed through a corner. The razor-sharp [BLANK_2] communicates every surface imperfection with startling clarity. Unlike many modern performance cars, this 911 is [BLANK_3] drive, making pedal modulation essential. Apply power too early out of the [BLANK_4] and the rear will step out; carry too much entry speed and [BLANK_5] pushes the nose wide. The PDK [BLANK_6] shifts gears with lightning speed, never missing a beat under full [BLANK_7] application. The huge wing generates massive [BLANK_8] at high speeds, pressing the car into the [BLANK_9]. The screaming [BLANK_10] exhaust note is a symphony of mechanical music.`,
    hints: [
      "No turbo or supercharger – pure air intake",
      "What connects your hands to the front wheels",
      "The driven axle is at the back",
      "The innermost geometric point of a corner",
      "When the front tyres push wide instead of turning",
      "What changes gears",
      "The accelerator pedal",
      "Aerodynamic force pushing the car downward",
      "Where fast cars belong",
      "Lightweight exotic metal used in high-end sports exhausts"
    ]
  },
  {
    id: 4,
    category: "Brand History",
    title: "The Birth of Ferrari",
    words: ["legend", "Enzo", "racing", "1947", "Maranello", "V12", "Colombo", "prancing", "red", "Ford"],
    template: `The story of Ferrari began long before its emblem became a [BLANK_1]. [BLANK_2] Ferrari had a passion for [BLANK_3] from an early age, eventually managing the Alfa Romeo team. In [BLANK_4], the first Ferrari-badged car rolled out of the factory in [BLANK_5], Italy. That milestone machine used a [BLANK_6] engine designed by Gioacchino [BLANK_7]. The iconic [BLANK_8] horse logo was given to Ferrari by Countess Baracca in honor of her late son, a WWI ace pilot. The signature [BLANK_9] colour of Ferrari – Rosso Corsa – was the assigned colour for Italian racing cars internationally. Unlike competitors, Ferrari always prioritised motorsport above all, even selling road cars partly to fund racing. He even famously negotiated a takeover with [BLANK_10] before the deal collapsed and sparked a legendary Le Mans rivalry.`,
    hints: [
      "Another word for an icon or myth",
      "The founder's first name",
      "What Ferrari always cared most about",
      "The year the first Ferrari-badged car debuted",
      "The small town in northern Italy where Ferrari is based",
      "Twelve cylinders arranged in a V shape",
      "The engine designer's surname",
      "The pose of the horse on the Ferrari badge",
      "The colour of Italian racing cars (Rosso Corsa)",
      "The American automaker whose 1963 Ferrari takeover fell through"
    ]
  },
  {
    id: 5,
    category: "Technical Specification",
    title: "Understanding Drivetrain Layouts",
    words: ["FWD", "understeer", "RWD", "oversteer", "AWD", "traction", "torque", "differential", "Weight", "neutral"],
    template: `The drivetrain layout of a car fundamentally affects its handling character. [BLANK_1] (Front-Wheel Drive) vehicles tend to be efficient and safe, but suffer from [BLANK_2] under hard cornering as the front wheels must both steer and accelerate. [BLANK_3] (Rear-Wheel Drive) is preferred for performance driving – pushing rather than pulling the car, it allows [BLANK_4] which can be controlled by skilled drivers. [BLANK_5] (All-Wheel Drive) maximises [BLANK_6] by sending [BLANK_7] to whichever wheels have the most grip. The [BLANK_8] manages the speed difference between wheels on the same axle. [BLANK_9] transfer is a critical factor: shifting mass between front and rear under braking and acceleration dramatically affects steering feel. The ideal handling balance is called [BLANK_10] steer – where the car neither pushes nor rotates too aggressively.`,
    hints: [
      "Abbreviation when front wheels do the work",
      "Front tyres pushing wide in a corner",
      "Abbreviation when rear wheels do the work",
      "Rear tyres sliding wide in a corner",
      "Abbreviation when all four wheels are driven",
      "Grip to accelerate cleanly from standstill",
      "Rotational force delivered by the engine",
      "Component that lets left and right wheels spin at different speeds",
      "Mass distribution shifting under braking or acceleration",
      "Perfectly balanced handling state"
    ]
  },
  {
    id: 6,
    category: "Motorsport",
    title: "Le Mans 24 Hours: Ford vs Ferrari",
    words: ["Ford", "Ferrari", "Le Mans", "Enzo", "GT40", "endurance", "Carroll", "Shelby", "1966", "three"],
    template: `The battle between [BLANK_1] and [BLANK_2] at [BLANK_3] in the mid-1960s is one of motorsport's greatest stories. [BLANK_4] Ferrari had rejected a takeover bid from Dearborn, humiliating Henry Ford II. The American giant poured millions into developing the [BLANK_5] [BLANK_6] racer. Racing legend [BLANK_7] [BLANK_8] was tasked with making it competitive. After two years of failed attempts, Ford achieved a stunning result in [BLANK_9]: a 1-2-[BLANK_10] finish at the famous French circuit. The cars crossed the line together, ending Ferrari's dominance in historic fashion.`,
    hints: [
      "The American car company",
      "The Italian car company",
      "The famous French 24-hour race",
      "Ferrari's founder's first name",
      "The low-slung race car Ford built",
      "Long-distance multi-hour racing format",
      "First name of the Texan driver who led Ford's race team",
      "Surname of the Texan car builder behind the Cobra and GT40 program",
      "The year Ford first won the 24 Hours",
      "The number of Ford cars sweeping the podium"
    ]
  },
  {
    id: 7,
    category: "Engineering Innovation",
    title: "The Rise of Hybrid Technology in Supercars",
    words: ["McLaren", "LaFerrari", "Porsche", "regenerative", "kinetic", "battery", "electric", "performance", "braking", "weight"],
    template: `The 2013 model year marked a revolution in supercar engineering when three manufacturers launched hybrid hypercars simultaneously. [BLANK_1] introduced the P1, [BLANK_2] debuted from Maranello, and [BLANK_3] unveiled the 918 Spyder. Each used [BLANK_4] braking to recover [BLANK_5] energy normally lost as heat, storing it in a [BLANK_6] pack. The [BLANK_7] motors provide instant torque, complementing the combustion engine for maximum [BLANK_8]. Energy recovery under [BLANK_9] also reduced dependency on plug-in charging. Despite concerns about added [BLANK_10], all three cars demonstrated that hybrid systems could enhance rather than dilute the driving experience.`,
    hints: [
      "British hypercar maker behind the P1",
      "Ferrari's 2013 hybrid flagship",
      "Stuttgart-based German sports car brand",
      "Energy-recovery braking technology",
      "Energy of motion",
      "Where electrical energy is stored",
      "Type of motor delivering instant torque",
      "Overall speed and power output",
      "Slowing the car down",
      "Extra mass that hurts power-to-weight ratio"
    ]
  },
  {
    id: 8,
    category: "Car Culture",
    title: "The Japanese Tuner Scene",
    words: ["JDM", "Skyline", "Supra", "stance", "Drift", "Silvia", "Bosozoku", "meet", "turbo", "vinyl"],
    template: `Japanese car culture has given the world some of its most creative automotive subcultures. [BLANK_1] (Japanese Domestic Market) vehicles are prized for their reliability and performance potential. The Nissan [BLANK_2] GT-R and Toyota [BLANK_3] became icons of the scene. Cars are modified with aggressive [BLANK_4] – a combination of lowered suspension and wide wheels. [BLANK_5] culture, popularised by the touge mountain roads, centres on controlling the rear of the car through corners. The Nissan [BLANK_6] became the favourite tool for drifters worldwide. [BLANK_7] is a wild subculture of extreme body modifications with huge exhausts and decorative paintwork. The community gathers at informal car [BLANK_8] events to showcase builds. A [BLANK_9] kit allows an engine to produce significantly more power via forced induction, and [BLANK_10] wraps let owners change the appearance without permanent paintwork.`,
    hints: [
      "Abbreviation for cars built for the Japanese home market",
      "Nissan's legendary GT-R nameplate",
      "Toyota's legendary inline-six sports coupe",
      "Aggressive ride height and wheel fitment style",
      "Sliding through corners sideways",
      "Nissan rear-wheel-drive coupe beloved by drifters (S13/S14/S15)",
      "Extreme Japanese modification style with towering exhausts",
      "An informal gathering of car enthusiasts",
      "Forced induction kit driven by exhaust gases",
      "Removable coloured film wrap for bodywork"
    ]
  }
];

function getRandomText() {
  return TEXTS_DB[Math.floor(Math.random() * TEXTS_DB.length)];
}

function getTextsByCategory(category) {
  return TEXTS_DB.filter(t => t.category === category);
}

function parseTemplate(template, words) {
  // Returns an array of segments and blank positions
  let parsed = template;
  words.forEach((word, index) => {
    parsed = parsed.replace(`[BLANK_${index + 1}]`, `___BLANK${index + 1}___`);
  });
  return parsed;
}
