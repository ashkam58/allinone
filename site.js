/* ============================================================
   YOUR DETAILS. Change them here and every page updates.
   Class facts and prices come from learnfun.in. If you change
   them there, change them here too.
   ============================================================ */
window.SITE = {
  address: "https://learnfunlive.com",   // where this site lives. Google and shared links use it
  whatsapp: "918002416363",
  whatsappText: "+91 80024 16363",
  phone: "+918839694312",
  phoneText: "+91 88396 94312",
  website: "https://learnfun.in",
  instagram: "https://www.instagram.com/ashkam_ash_/",
  facebook: "https://www.facebook.com/profile.php?id=100081118906115",
  linkedin: "https://www.linkedin.com/in/ashkam-anwar-0a5400211/",
  // Price per live class in rupees, for each learner: [under 20 classes, 20 to 39, 40 or more]
  prices: {
    Foundation: { label: "Up to Class 8, Scratch, cube, chess", group: [299, 275, 263], one: [599, 551, 527] },
    Skills: { label: "Class 9 and 10, coding, AI, contests", group: [399, 367, 351], one: [799, 735, 703] },
    Advanced: { label: "Class 11 and 12", group: [549, 505, 483], one: [999, 919, 879] }
  },
  // Other countries: [name, symbol, number format, rupee price x this]. Same as learnfun.in
  countries: {
    IN: ["India", "₹", "en-IN", 1], AE: ["the UAE", "AED ", "en-AE", 0.13], US: ["the US", "$", "en-US", 0.0335], GB: ["the UK", "£", "en-GB", 0.027],
    CA: ["Canada", "C$", "en-CA", 0.0445], AU: ["Australia", "A$", "en-AU", 0.0475], SG: ["Singapore", "S$", "en-SG", 0.0435], SA: ["Saudi Arabia", "SAR ", "en-SA", 0.13],
    XX: ["another country", "$", "en-US", 0.0335]
  },

  // Choices in the booking sentence
  subjects: ["Maths", "Coding", "Olympiad maths", "AI", "Rubik's Cube", "Chess"],

  // Apps shown in the moving strip on the home page
  posters: ["glim", "loopquest", "galaxy", "grids", "density", "bus", "pip", "algorithms", "salami", "growing", "inequality", "hopper", "repeat", "frogjump", "constellation", "jungle"]
};
