// CarLess - Lap Times & Circuits Database for LapLess
// All car photos and track maps are stored locally in images/cars/ and images/tracks/

const TRACKS_INFO = {
  "Nürburgring Nordschleife": {
    localImage: "images/tracks/nurburgring.png",
    length: "20.832 km",
    turns: "73 turns",
    country: "Germany"
  },
  "Top Gear Test Track": {
    localImage: "images/tracks/topgear.png",
    length: "2.82 km",
    turns: "12 turns",
    country: "United Kingdom"
  },
  "Laguna Seca": {
    localImage: "images/tracks/lagunaseca.png",
    length: "3.602 km",
    turns: "11 turns",
    country: "USA"
  },
  "Spa-Francorchamps": {
    localImage: "images/tracks/spa.png",
    length: "7.004 km",
    turns: "19 turns",
    country: "Belgium"
  }
};

const LAPS_DB = [
  // ============================================================
  // HYPERCARS (Nürburgring Nordschleife)
  // ============================================================
  { id: 1,  make: "Mercedes-AMG", model: "One",               year: 2022, category: "hypercar", track: "Nürburgring Nordschleife", timeSec: 389.09, timeStr: "6:29.09", localImage: "images/cars/lap_mercedes_amg_one.jpg" },
  { id: 2,  make: "Porsche",      model: "918 Spyder",        year: 2013, category: "hypercar", track: "Nürburgring Nordschleife", timeSec: 417.00, timeStr: "6:57.00", localImage: "images/cars/car_16.jpg" },
  { id: 3,  make: "Rimac",        model: "Nevera",            year: 2023, category: "hypercar", track: "Nürburgring Nordschleife", timeSec: 425.30, timeStr: "7:05.30", localImage: "images/cars/car_68.jpg" },
  { id: 4,  make: "McLaren",      model: "P1",                year: 2013, category: "hypercar", track: "Nürburgring Nordschleife", timeSec: 407.00, timeStr: "6:47.00", localImage: "images/cars/car_53.jpg" },
  { id: 5,  make: "Ferrari",      model: "SF90 Stradale",     year: 2019, category: "hypercar", track: "Nürburgring Nordschleife", timeSec: 427.00, timeStr: "7:07.00", localImage: "images/cars/car_5.jpg" },
  { id: 6,  make: "NIO",          model: "EP9",               year: 2017, category: "hypercar", track: "Nürburgring Nordschleife", timeSec: 405.90, timeStr: "6:45.90", localImage: "images/cars/lap_nio_ep9.jpg" },
  { id: 7,  make: "Porsche",      model: "Carrera GT",        year: 2004, category: "hypercar", track: "Nürburgring Nordschleife", timeSec: 432.69, timeStr: "7:12.69", localImage: "images/cars/car_15.jpg" },
  { id: 8,  make: "Bugatti",      model: "Veyron 16.4",       year: 2005, category: "hypercar", track: "Nürburgring Nordschleife", timeSec: 460.00, timeStr: "7:40.00", localImage: "images/cars/car_57.jpg" },
  { id: 9,  make: "Pagani",       model: "Zonda F Clubsport", year: 2007, category: "hypercar", track: "Nürburgring Nordschleife", timeSec: 447.82, timeStr: "7:27.82", localImage: "images/cars/lap_pagani_zonda_f_clubsport.jpg" },
  { id: 10, make: "Koenigsegg",   model: "CCR",               year: 2004, category: "hypercar", track: "Nürburgring Nordschleife", timeSec: 454.00, timeStr: "7:34.00", localImage: "images/cars/lap_koenigsegg_ccr.jpg" },

  // HYPERCARS (Top Gear Test Track)
  { id: 11, make: "Ferrari",      model: "SF90 Stradale",     year: 2019, category: "hypercar", track: "Top Gear Test Track", timeSec: 71.30, timeStr: "1:11.30", localImage: "images/cars/car_5.jpg" },
  { id: 12, make: "McLaren",      model: "Senna",             year: 2018, category: "hypercar", track: "Top Gear Test Track", timeSec: 72.90, timeStr: "1:12.90", localImage: "images/cars/car_54.jpg" },
  { id: 13, make: "Ferrari",      model: "LaFerrari",         year: 2013, category: "hypercar", track: "Top Gear Test Track", timeSec: 74.20, timeStr: "1:14.20", localImage: "images/cars/car_3.jpg" },
  { id: 14, make: "Pagani",       model: "Huayra",            year: 2012, category: "hypercar", track: "Top Gear Test Track", timeSec: 73.80, timeStr: "1:13.80", localImage: "images/cars/car_86.jpg" },
  { id: 15, make: "Bugatti",      model: "Veyron Super Sport",year: 2010, category: "hypercar", track: "Top Gear Test Track", timeSec: 76.80, timeStr: "1:16.80", localImage: "images/cars/car_57.jpg" },
  { id: 16, make: "Koenigsegg",   model: "CCX",               year: 2006, category: "hypercar", track: "Top Gear Test Track", timeSec: 77.60, timeStr: "1:17.60", localImage: "images/cars/lap_koenigsegg_ccx.jpg" },
  { id: 17, make: "Aston Martin", model: "Valkyrie",          year: 2022, category: "hypercar", track: "Top Gear Test Track", timeSec: 69.60, timeStr: "1:09.60", localImage: "images/cars/car_69.jpg" },
  { id: 18, make: "Porsche",      model: "918 Spyder",        year: 2013, category: "hypercar", track: "Top Gear Test Track", timeSec: 73.40, timeStr: "1:13.40", localImage: "images/cars/car_16.jpg" },

  // ============================================================
  // STREET LEGAL / SPORTS CARS (Nürburgring Nordschleife)
  // ============================================================
  { id: 21, make: "Mercedes-AMG", model: "GT Black Series",   year: 2020, category: "street", track: "Nürburgring Nordschleife", timeSec: 403.62, timeStr: "6:43.62", localImage: "images/cars/car_23.jpg" },
  { id: 22, make: "Lamborghini",  model: "Aventador SVJ",     year: 2018, category: "street", track: "Nürburgring Nordschleife", timeSec: 404.97, timeStr: "6:44.97", localImage: "images/cars/car_7.jpg" },
  { id: 23, make: "Porsche",      model: "911 GT3 RS (992)",  year: 2022, category: "street", track: "Nürburgring Nordschleife", timeSec: 409.33, timeStr: "6:49.33", localImage: "images/cars/car_12.jpg" },
  { id: 24, make: "Porsche",      model: "911 GT2 RS",        year: 2017, category: "street", track: "Nürburgring Nordschleife", timeSec: 407.25, timeStr: "6:47.25", localImage: "images/cars/lap_porsche_911_gt2_rs.jpg" },
  { id: 25, make: "Lamborghini",  model: "Huracán Performante",year:2017, category: "street", track: "Nürburgring Nordschleife", timeSec: 412.01, timeStr: "6:52.01", localImage: "images/cars/lap_lamborghini_hurac_n_performante.jpg" },
  { id: 26, make: "Ferrari",      model: "488 Pista",         year: 2018, category: "street", track: "Nürburgring Nordschleife", timeSec: 420.03, timeStr: "7:00.03", localImage: "images/cars/lap_ferrari_488_pista.jpg" },
  { id: 27, make: "Dodge",        model: "Viper ACR",         year: 2016, category: "street", track: "Nürburgring Nordschleife", timeSec: 421.30, timeStr: "7:01.30", localImage: "images/cars/car_49.jpg" },
  { id: 28, make: "Nissan",       model: "GT-R Nismo",        year: 2014, category: "street", track: "Nürburgring Nordschleife", timeSec: 428.68, timeStr: "7:08.68", localImage: "images/cars/lap_nissan_gt_r_nismo.jpg" },
  { id: 29, make: "McLaren",      model: "720S",              year: 2017, category: "street", track: "Nürburgring Nordschleife", timeSec: 428.34, timeStr: "7:08.34", localImage: "images/cars/car_52.jpg" },
  { id: 30, make: "BMW",          model: "M4 CSL",            year: 2022, category: "street", track: "Nürburgring Nordschleife", timeSec: 435.67, timeStr: "7:15.67", localImage: "images/cars/lap_bmw_m4_csl.jpg" },
  { id: 31, make: "Chevrolet",    model: "Corvette Z06 (C7)", year: 2015, category: "street", track: "Nürburgring Nordschleife", timeSec: 433.90, timeStr: "7:13.90", localImage: "images/cars/lap_chevrolet_corvette_z06_c7.jpg" },
  { id: 32, make: "Honda",        model: "Civic Type R",      year: 2023, category: "street", track: "Nürburgring Nordschleife", timeSec: 464.88, timeStr: "7:44.88", localImage: "images/cars/car_40.jpg" },
  { id: 33, make: "Alfa Romeo",   model: "Giulia Quadrifoglio",year:2016, category: "street", track: "Nürburgring Nordschleife", timeSec: 452.00, timeStr: "7:32.00", localImage: "images/cars/car_77.jpg" },
  { id: 34, make: "Audi",         model: "R8 V10 Plus",       year: 2016, category: "street", track: "Nürburgring Nordschleife", timeSec: 452.00, timeStr: "7:32.00", localImage: "images/cars/car_28.jpg" },
  { id: 35, make: "Ford",         model: "Mustang GTD",       year: 2024, category: "street", track: "Nürburgring Nordschleife", timeSec: 412.07, timeStr: "6:52.07", localImage: "images/cars/lap_ford_mustang_gtd.jpg" },

  // STREET LEGAL (Laguna Seca)
  { id: 36, make: "McLaren",      model: "Senna",             year: 2018, category: "street", track: "Laguna Seca", timeSec: 87.62, timeStr: "1:27.62", localImage: "images/cars/car_54.jpg" },
  { id: 37, make: "Porsche",      model: "911 GT2 RS",        year: 2017, category: "street", track: "Laguna Seca", timeSec: 88.30, timeStr: "1:28.30", localImage: "images/cars/lap_porsche_911_gt2_rs.jpg" },
  { id: 38, make: "Dodge",        model: "Viper ACR",         year: 2016, category: "street", track: "Laguna Seca", timeSec: 88.65, timeStr: "1:28.65", localImage: "images/cars/car_49.jpg" },
  { id: 39, make: "McLaren",      model: "720S",              year: 2017, category: "street", track: "Laguna Seca", timeSec: 89.78, timeStr: "1:29.78", localImage: "images/cars/car_52.jpg" },
  { id: 40, make: "Chevrolet",    model: "Corvette Z06 (C8)", year: 2023, category: "street", track: "Laguna Seca", timeSec: 91.00, timeStr: "1:31.00", localImage: "images/cars/lap_chevrolet_corvette_z06_c8.jpg" },
  { id: 41, make: "Ferrari",      model: "488 GTB",           year: 2015, category: "street", track: "Laguna Seca", timeSec: 92.80, timeStr: "1:32.80", localImage: "images/cars/car_2.jpg" },
  { id: 42, make: "Nissan",       model: "GT-R Nismo",        year: 2015, category: "street", track: "Laguna Seca", timeSec: 93.10, timeStr: "1:33.10", localImage: "images/cars/lap_nissan_gt_r_nismo.jpg" },
  { id: 43, make: "Porsche",      model: "Cayman GT4",        year: 2016, category: "street", track: "Laguna Seca", timeSec: 97.43, timeStr: "1:37.43", localImage: "images/cars/lap_porsche_cayman_gt4.jpg" },

  // ============================================================
  // TRACK & RACE CARS (Nürburgring Nordschleife)
  // ============================================================
  { id: 51, make: "Porsche",      model: "919 Hybrid Evo",    year: 2018, category: "track", track: "Nürburgring Nordschleife", timeSec: 319.55, timeStr: "5:19.55", localImage: "images/cars/lap_porsche_919_hybrid_evo.jpg" },
  { id: 52, make: "Volkswagen",   model: "ID.R",              year: 2019, category: "track", track: "Nürburgring Nordschleife", timeSec: 365.34, timeStr: "6:05.34", localImage: "images/cars/lap_volkswagen_id_r.jpg" },
  { id: 53, make: "Porsche",      model: "956 C (Group C)",   year: 1983, category: "track", track: "Nürburgring Nordschleife", timeSec: 371.13, timeStr: "6:11.13", localImage: "images/cars/lap_porsche_956_c_group_c.jpg" },
  { id: 54, make: "Pagani",       model: "Zonda R",           year: 2010, category: "track", track: "Nürburgring Nordschleife", timeSec: 407.50, timeStr: "6:47.50", localImage: "images/cars/car_87.jpg" },
  { id: 55, make: "Radical",      model: "SR8 LM",            year: 2009, category: "track", track: "Nürburgring Nordschleife", timeSec: 408.00, timeStr: "6:48.00", localImage: "images/cars/lap_radical_sr8_lm.jpg" },
  { id: 56, make: "Ferrari",      model: "599XX",             year: 2010, category: "track", track: "Nürburgring Nordschleife", timeSec: 418.16, timeStr: "6:58.16", localImage: "images/cars/lap_ferrari_599xx.jpg" },
  { id: 57, make: "McLaren",      model: "P1 LM",             year: 2017, category: "track", track: "Nürburgring Nordschleife", timeSec: 403.22, timeStr: "6:43.22", localImage: "images/cars/lap_mclaren_p1_lm.jpg" },
  { id: 58, make: "Lynk & Co",    model: "03 Cyan Concept",   year: 2019, category: "track", track: "Nürburgring Nordschleife", timeSec: 440.14, timeStr: "7:20.14", localImage: "images/cars/lap_lynk_co_03_cyan_concept.jpg" },

  // TRACK & RACE CARS (Spa-Francorchamps)
  { id: 59, make: "Mercedes-AMG", model: "F1 W11 (F1)",       year: 2020, category: "track", track: "Spa-Francorchamps", timeSec: 101.25, timeStr: "1:41.25", localImage: "images/cars/lap_mercedes_amg_f1_w11_f1.jpg" },
  { id: 60, make: "Porsche",      model: "919 Hybrid Evo",    year: 2018, category: "track", track: "Spa-Francorchamps", timeSec: 101.77, timeStr: "1:41.77", localImage: "images/cars/lap_porsche_919_hybrid_evo.jpg" },
  { id: 61, make: "Toyota",       model: "GR010 Hybrid (LMH)",year: 2023, category: "track", track: "Spa-Francorchamps", timeSec: 120.81, timeStr: "2:00.81", localImage: "images/cars/lap_toyota_gr010_hybrid_lmh.jpg" },
  { id: 62, make: "Porsche",      model: "911 GT3 R (GT3)",   year: 2023, category: "track", track: "Spa-Francorchamps", timeSec: 136.40, timeStr: "2:16.40", localImage: "images/cars/lap_porsche_911_gt3_r.jpg" },
  { id: 63, make: "Ferrari",      model: "488 GTE",           year: 2019, category: "track", track: "Spa-Francorchamps", timeSec: 132.90, timeStr: "2:12.90", localImage: "images/cars/lap_ferrari_488_gte.jpg" },
  { id: 64, make: "McLaren",      model: "720S GT3",          year: 2022, category: "track", track: "Spa-Francorchamps", timeSec: 135.80, timeStr: "2:15.80", localImage: "images/cars/lap_mclaren_720s_gt3.jpg" }
];
