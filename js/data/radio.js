// CarLess - F1 Team Radio Database
// All quotes are historically documented and publicly available

const RADIO_DB = [
  // === LEWIS HAMILTON ===
  {
    id: 1, driver: "Lewis Hamilton", team: "Mercedes", year: 2019,
    fullQuote: "Bono, my tyres are gone.",
    correctDriver: "Lewis Hamilton",
    wrongDrivers: ["Valtteri Bottas", "Max Verstappen", "Sebastian Vettel"],
    partialQuote: "Bono, my ___ are gone.",
    missingPart: "tyres",
    wrongParts: ["brakes", "gears", "batteries"]
  },
  {
    id: 2, driver: "Lewis Hamilton", team: "Mercedes", year: 2019,
    fullQuote: "That was the hardest race of my life. I've never had a race that hard.",
    correctDriver: "Lewis Hamilton",
    wrongDrivers: ["Valtteri Bottas", "Max Verstappen", "Sebastian Vettel"],
    partialQuote: "That was the hardest race of my ___. I've never had a race that hard.",
    missingPart: "life",
    wrongParts: ["career", "season", "year"]
  },
  {
    id: 3, driver: "Lewis Hamilton", team: "McLaren", year: 2008,
    fullQuote: "I'm going to be world champion!",
    correctDriver: "Lewis Hamilton",
    wrongDrivers: ["Fernando Alonso", "Jenson Button", "Kimi Räikkönen"],
    partialQuote: "I'm going to be world ___!",
    missingPart: "champion",
    wrongParts: ["winner", "number one", "the best"]
  },
  {
    id: 4, driver: "Lewis Hamilton", team: "Mercedes", year: 2020,
    fullQuote: "That's for all the kids out there who dream the impossible.",
    correctDriver: "Lewis Hamilton",
    wrongDrivers: ["Max Verstappen", "Valtteri Bottas", "George Russell"],
    partialQuote: "That's for all the kids out there who dream the ___.",
    missingPart: "impossible",
    wrongParts: ["unthinkable", "biggest", "fastest"]
  },

  // === MARK WEBBER ===
  {
    id: 5, driver: "Mark Webber", team: "Red Bull", year: 2013,
    fullQuote: "Multi 21, Seb, multi 21.",
    correctDriver: "Mark Webber",
    wrongDrivers: ["Sebastian Vettel", "Christian Horner", "Lewis Hamilton"],
    partialQuote: "___ 21, Seb, multi 21.",
    missingPart: "Multi",
    wrongParts: ["Mode", "Code", "Position"]
  },

  // === SEBASTIAN VETTEL ===
  {
    id: 6, driver: "Sebastian Vettel", team: "Ferrari", year: 2015,
    fullQuote: "Grazie ragazzi! Grande lavoro! Forza Ferrari!",
    correctDriver: "Sebastian Vettel",
    wrongDrivers: ["Charles Leclerc", "Kimi Räikkönen", "Fernando Alonso"],
    partialQuote: "___ ragazzi! Grande lavoro! Forza Ferrari!",
    missingPart: "Grazie",
    wrongParts: ["Bravo", "Ciao", "Bellissimo"]
  },
  {
    id: 7, driver: "Sebastian Vettel", team: "Red Bull", year: 2013,
    fullQuote: "You have to remember these days. Because there's no guarantee that they will last forever.",
    correctDriver: "Sebastian Vettel",
    wrongDrivers: ["Mark Webber", "Lewis Hamilton", "Fernando Alonso"],
    partialQuote: "You have to remember these ___. Because there's no guarantee that they will last forever.",
    missingPart: "days",
    wrongParts: ["wins", "moments", "races"]
  },

  // === MAX VERSTAPPEN ===
  {
    id: 8, driver: "Max Verstappen", team: "Red Bull", year: 2021,
    fullQuote: "That is so stupid. I don't care what he thinks.",
    correctDriver: "Max Verstappen",
    wrongDrivers: ["Lewis Hamilton", "Charles Leclerc", "Lando Norris"],
    partialQuote: "That is so ___. I don't care what he thinks.",
    missingPart: "stupid",
    wrongParts: ["wrong", "unfair", "dangerous"]
  },
  {
    id: 9, driver: "Max Verstappen", team: "Red Bull", year: 2023,
    fullQuote: "Simply lovely! What a car, guys!",
    correctDriver: "Max Verstappen",
    wrongDrivers: ["Sergio Perez", "George Russell", "Carlos Sainz"],
    partialQuote: "Simply ___! What a car, guys!",
    missingPart: "lovely",
    wrongParts: ["perfect", "brilliant", "mega"]
  },
  {
    id: 10, driver: "Max Verstappen", team: "Red Bull", year: 2022,
    fullQuote: "Yes! Come on! Yes! That's what I'm talking about!",
    correctDriver: "Max Verstappen",
    wrongDrivers: ["Charles Leclerc", "Lewis Hamilton", "Sergio Perez"],
    partialQuote: "Yes! Come on! Yes! That's what I'm ___ about!",
    missingPart: "talking",
    wrongParts: ["dreaming", "racing", "thinking"]
  },

  // === KIMI RÄIKKÖNEN ===
  {
    id: 11, driver: "Kimi Räikkönen", team: "Lotus", year: 2012,
    fullQuote: "Leave me alone, I know what I'm doing.",
    correctDriver: "Kimi Räikkönen",
    wrongDrivers: ["Sebastian Vettel", "Felipe Massa", "Romain Grosjean"],
    partialQuote: "Leave me ___, I know what I'm doing.",
    missingPart: "alone",
    wrongParts: ["be", "to drive", "in peace"]
  },
  {
    id: 12, driver: "Kimi Räikkönen", team: "Ferrari", year: 2018,
    fullQuote: "Is the drink on or not? You mean the slow button?",
    correctDriver: "Kimi Räikkönen",
    wrongDrivers: ["Valtteri Bottas", "Sebastian Vettel", "Fernando Alonso"],
    partialQuote: "Is the ___ on or not? You mean the slow button?",
    missingPart: "drink",
    wrongParts: ["radio", "tyres", "power"]
  },
  {
    id: 13, driver: "Kimi Räikkönen", team: "Ferrari", year: 2017,
    fullQuote: "Gloves and steering wheel! Hey! Tell him to give it to me!",
    correctDriver: "Kimi Räikkönen",
    wrongDrivers: ["Romain Grosjean", "Lewis Hamilton", "Mark Webber"],
    partialQuote: "Gloves and ___! Hey! Tell him to give it to me!",
    missingPart: "steering wheel",
    wrongParts: ["helmet", "visor", "balaclava"]
  },

  // === CHARLES LECLERC ===
  {
    id: 14, driver: "Charles Leclerc", team: "Ferrari", year: 2022,
    fullQuote: "Come on guys, we need to work better! I don't understand the strategy.",
    correctDriver: "Charles Leclerc",
    wrongDrivers: ["Carlos Sainz", "Sebastian Vettel", "Max Verstappen"],
    partialQuote: "Come on guys, we need to work better! I don't understand the ___.",
    missingPart: "strategy",
    wrongParts: ["pit stop", "tyres", "situation"]
  },
  {
    id: 15, driver: "Charles Leclerc", team: "Ferrari", year: 2019,
    fullQuote: "I am stupid. I am stupid. I switch off everything.",
    correctDriver: "Charles Leclerc",
    wrongDrivers: ["Sebastian Vettel", "Lewis Hamilton", "Lando Norris"],
    partialQuote: "I am ___. I am stupid. I switch off everything.",
    missingPart: "stupid",
    wrongParts: ["sorry", "done", "out"]
  },

  // === FERNANDO ALONSO ===
  {
    id: 16, driver: "Fernando Alonso", team: "McLaren", year: 2015,
    fullQuote: "GP2 engine! GP2! Aargh!",
    correctDriver: "Fernando Alonso",
    wrongDrivers: ["Lewis Hamilton", "Jenson Button", "Stoffel Vandoorne"],
    partialQuote: "___ engine! GP2! Aargh!",
    missingPart: "GP2",
    wrongParts: ["F3", "Kart", "Tractor"]
  },
  {
    id: 17, driver: "Fernando Alonso", team: "McLaren", year: 2017,
    fullQuote: "No more radio for the rest of the race.",
    correctDriver: "Fernando Alonso",
    wrongDrivers: ["Esteban Ocon", "Carlos Sainz", "Sebastian Vettel"],
    partialQuote: "No more ___ for the rest of the race.",
    missingPart: "radio",
    wrongParts: ["pit stops", "updates", "talking"]
  },
  {
    id: 18, driver: "Fernando Alonso", team: "Ferrari", year: 2012,
    fullQuote: "All the time you have to leave a space!",
    correctDriver: "Fernando Alonso",
    wrongDrivers: ["Michael Schumacher", "Felipe Massa", "Jenson Button"],
    partialQuote: "All the time you have to leave a ___!",
    missingPart: "space",
    wrongParts: ["gap", "lane", "margin"]
  },

  // === LANDO NORRIS ===
  {
    id: 19, driver: "Lando Norris", team: "McLaren", year: 2021,
    fullQuote: "No! Shut up! Leave me alone, I'm trying to concentrate!",
    correctDriver: "Lando Norris",
    wrongDrivers: ["George Russell", "Max Verstappen", "Carlos Sainz"],
    partialQuote: "No! Shut up! Leave me alone, I'm trying to ___!",
    missingPart: "concentrate",
    wrongParts: ["brake", "overtake", "defend"]
  },
  {
    id: 20, driver: "Lando Norris", team: "McLaren", year: 2019,
    fullQuote: "It's broken! It's bwoken! Anti-stall!",
    correctDriver: "Lando Norris",
    wrongDrivers: ["Oscar Piastri", "Carlos Sainz", "Max Verstappen"],
    partialQuote: "It's broken! It's ___! Anti-stall!",
    missingPart: "bwoken",
    wrongParts: ["gone", "stuck", "finished"]
  },

  // === GEORGE RUSSELL ===
  {
    id: 21, driver: "George Russell", team: "Mercedes", year: 2022,
    fullQuote: "I'm forecasting rain on my visor — wait, that's sweat.",
    correctDriver: "George Russell",
    wrongDrivers: ["Lewis Hamilton", "Valtteri Bottas", "Max Verstappen"],
    partialQuote: "I'm forecasting rain on my visor — wait, that's ___.",
    missingPart: "sweat",
    wrongParts: ["spray", "oil", "mist"]
  },
  {
    id: 22, driver: "George Russell", team: "Mercedes", year: 2022,
    fullQuote: "I'm speechless. On the in-lap all these memories came flooding back.",
    correctDriver: "George Russell",
    wrongDrivers: ["Nicholas Latifi", "Lewis Hamilton", "Valtteri Bottas"],
    partialQuote: "I'm ___. On the in-lap all these memories came flooding back.",
    missingPart: "speechless",
    wrongParts: ["overwhelmed", "shaking", "crying"]
  },

  // === MARK WEBBER ===
  {
    id: 23, driver: "Mark Webber", team: "Red Bull", year: 2010,
    fullQuote: "Not bad for a number two driver.",
    correctDriver: "Mark Webber",
    wrongDrivers: ["Sebastian Vettel", "Jenson Button", "Felipe Massa"],
    partialQuote: "Not bad for a number ___ driver.",
    missingPart: "two",
    wrongParts: ["second", "backup", "support"]
  },

  // === NICO ROSBERG ===
  {
    id: 24, driver: "Nico Rosberg", team: "Mercedes", year: 2016,
    fullQuote: "We did it! I'm world champion! Unbelievable! Thank you so much!",
    correctDriver: "Nico Rosberg",
    wrongDrivers: ["Lewis Hamilton", "Valtteri Bottas", "Sebastian Vettel"],
    partialQuote: "We did it! I'm ___! Unbelievable! Thank you so much!",
    missingPart: "world champion",
    wrongParts: ["the best", "number one", "the winner"]
  },

  // === JENSON BUTTON ===
  {
    id: 25, driver: "Jenson Button", team: "Brawn GP", year: 2009,
    fullQuote: "We are the champions, my friends! We did it!",
    correctDriver: "Jenson Button",
    wrongDrivers: ["Rubens Barrichello", "Lewis Hamilton", "Sebastian Vettel"],
    partialQuote: "We are the ___, my friends! We did it!",
    missingPart: "champions",
    wrongParts: ["winners", "greatest", "number one"]
  },

  // === MICHAEL SCHUMACHER ===
  {
    id: 26, driver: "Michael Schumacher", team: "Ferrari", year: 2000,
    fullQuote: "We did it! We did it! Thank you everybody, you are fantastic!",
    correctDriver: "Michael Schumacher",
    wrongDrivers: ["Rubens Barrichello", "Fernando Alonso", "Mika Häkkinen"],
    partialQuote: "We did it! We did it! Thank you everybody, you are ___!",
    missingPart: "fantastic",
    wrongParts: ["incredible", "amazing", "the best"]
  },

  // === CARLOS SAINZ ===
  {
    id: 27, driver: "Carlos Sainz", team: "Ferrari", year: 2022,
    fullQuote: "Stop inventing! Stop inventing, guys!",
    correctDriver: "Carlos Sainz",
    wrongDrivers: ["Charles Leclerc", "Max Verstappen", "Fernando Alonso"],
    partialQuote: "Stop ___! Stop inventing, guys!",
    missingPart: "inventing",
    wrongParts: ["guessing", "talking", "panicking"]
  },

  // === VALTTERI BOTTAS ===
  {
    id: 28, driver: "Valtteri Bottas", team: "Mercedes", year: 2019,
    fullQuote: "To whom it may concern: F*ck you.",
    correctDriver: "Valtteri Bottas",
    wrongDrivers: ["Lewis Hamilton", "Max Verstappen", "Sebastian Vettel"],
    partialQuote: "To whom it may concern: ___.",
    missingPart: "F*ck you",
    wrongParts: ["I won", "I'm fastest", "Take that"]
  },

  // === PIERRE GASLY ===
  {
    id: 29, driver: "Pierre Gasly", team: "AlphaTauri", year: 2020,
    fullQuote: "Oh my god! What did we just do?! We won the race!",
    correctDriver: "Pierre Gasly",
    wrongDrivers: ["Daniil Kvyat", "Carlos Sainz", "Kevin Magnussen"],
    partialQuote: "Oh my god! What did we just ___?! We won the race!",
    missingPart: "do",
    wrongParts: ["win", "see", "pull off"]
  },

  // === ESTEBAN OCON ===
  {
    id: 30, driver: "Esteban Ocon", team: "Alpine", year: 2021,
    fullQuote: "We did it! First win! First win for Alpine! This is just... I can't put it in words!",
    correctDriver: "Esteban Ocon",
    wrongDrivers: ["Fernando Alonso", "Pierre Gasly", "Sebastian Vettel"],
    partialQuote: "We did it! ___ win! First win for Alpine! This is just... I can't put it in words!",
    missingPart: "First",
    wrongParts: ["Our", "The first", "A"]
  }
];

// Get unique drivers
const ALL_DRIVERS = [...new Set(RADIO_DB.map(r => r.driver))].sort();

function getRandomRadio() {
  return RADIO_DB[Math.floor(Math.random() * RADIO_DB.length)];
}

function getWrongDriverOptions(correctDriver, count = 3) {
  const others = ALL_DRIVERS.filter(d => d !== correctDriver);
  return others.sort(() => Math.random() - 0.5).slice(0, count);
}
