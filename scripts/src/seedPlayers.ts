import { db, playersTable } from "@workspace/db";

const players = [
  // ===== MANCHESTER UNITED 1998-99 =====
  { name: "Peter Schmeichel", position: "GK", club: "Manchester United", season: "1998-99", overall: 91, pace: 52, shooting: 30, passing: 65, dribbling: 40, defending: 88, physical: 82, leadership: 92, clutch: 93, nationality: "Danish" },
  { name: "Gary Neville", position: "RB", club: "Manchester United", season: "1998-99", overall: 82, pace: 72, shooting: 45, passing: 75, dribbling: 65, defending: 83, physical: 76, leadership: 85, clutch: 82, nationality: "English" },
  { name: "Denis Irwin", position: "LB", club: "Manchester United", season: "1998-99", overall: 81, pace: 70, shooting: 58, passing: 76, dribbling: 64, defending: 81, physical: 73, leadership: 80, clutch: 84, nationality: "Irish" },
  { name: "Jaap Stam", position: "CB", club: "Manchester United", season: "1998-99", overall: 89, pace: 75, shooting: 35, passing: 68, dribbling: 55, defending: 92, physical: 90, leadership: 84, clutch: 87, nationality: "Dutch" },
  { name: "Ronny Johnsen", position: "CB", club: "Manchester United", season: "1998-99", overall: 78, pace: 70, shooting: 40, passing: 65, dribbling: 60, defending: 80, physical: 78, leadership: 75, clutch: 76, nationality: "Norwegian" },
  { name: "Roy Keane", position: "CDM", club: "Manchester United", season: "1998-99", overall: 91, pace: 72, shooting: 70, passing: 80, dribbling: 74, defending: 86, physical: 88, leadership: 96, clutch: 92, nationality: "Irish" },
  { name: "Paul Scholes", position: "CM", club: "Manchester United", season: "1998-99", overall: 87, pace: 65, shooting: 83, passing: 89, dribbling: 80, defending: 70, physical: 72, leadership: 82, clutch: 88, nationality: "English" },
  { name: "David Beckham", position: "RW", club: "Manchester United", season: "1998-99", overall: 86, pace: 74, shooting: 80, passing: 91, dribbling: 78, defending: 58, physical: 72, leadership: 84, clutch: 87, nationality: "English" },
  { name: "Ryan Giggs", position: "LW", club: "Manchester United", season: "1998-99", overall: 88, pace: 90, shooting: 76, passing: 83, dribbling: 90, defending: 54, physical: 75, leadership: 82, clutch: 89, nationality: "Welsh" },
  { name: "Andy Cole", position: "ST", club: "Manchester United", season: "1998-99", overall: 85, pace: 86, shooting: 86, passing: 68, dribbling: 78, defending: 35, physical: 74, leadership: 76, clutch: 84, nationality: "English" },
  { name: "Dwight Yorke", position: "ST", club: "Manchester United", season: "1998-99", overall: 86, pace: 82, shooting: 87, passing: 74, dribbling: 82, defending: 38, physical: 73, leadership: 78, clutch: 90, nationality: "Trinidadian" },
  { name: "Teddy Sheringham", position: "ST", club: "Manchester United", season: "1998-99", overall: 82, pace: 60, shooting: 82, passing: 78, dribbling: 72, defending: 40, physical: 70, leadership: 82, clutch: 93, nationality: "English" },
  { name: "Ole Gunnar Solskjaer", position: "ST", club: "Manchester United", season: "1998-99", overall: 80, pace: 80, shooting: 84, passing: 68, dribbling: 76, defending: 30, physical: 65, leadership: 75, clutch: 95, nationality: "Norwegian" },
  { name: "Nicky Butt", position: "CM", club: "Manchester United", season: "1998-99", overall: 78, pace: 68, shooting: 60, passing: 74, dribbling: 68, defending: 78, physical: 78, leadership: 78, clutch: 78, nationality: "English" },
  { name: "Phil Neville", position: "LB", club: "Manchester United", season: "1998-99", overall: 76, pace: 74, shooting: 42, passing: 72, dribbling: 62, defending: 78, physical: 72, leadership: 74, clutch: 74, nationality: "English" },

  // ===== AC MILAN 2002-03 =====
  { name: "Dida", position: "GK", club: "AC Milan", season: "2002-03", overall: 86, pace: 48, shooting: 25, passing: 60, dribbling: 35, defending: 85, physical: 78, leadership: 82, clutch: 86, nationality: "Brazilian" },
  { name: "Cafu", position: "RB", club: "AC Milan", season: "2002-03", overall: 87, pace: 88, shooting: 62, passing: 78, dribbling: 78, defending: 82, physical: 80, leadership: 84, clutch: 85, nationality: "Brazilian" },
  { name: "Paolo Maldini", position: "LB", club: "AC Milan", season: "2002-03", overall: 91, pace: 76, shooting: 45, passing: 80, dribbling: 72, defending: 94, physical: 82, leadership: 93, clutch: 90, nationality: "Italian" },
  { name: "Alessandro Nesta", position: "CB", club: "AC Milan", season: "2002-03", overall: 91, pace: 72, shooting: 38, passing: 72, dribbling: 60, defending: 94, physical: 84, leadership: 88, clutch: 88, nationality: "Italian" },
  { name: "Costacurta", position: "CB", club: "AC Milan", season: "2002-03", overall: 82, pace: 65, shooting: 35, passing: 68, dribbling: 55, defending: 85, physical: 78, leadership: 82, clutch: 82, nationality: "Italian" },
  { name: "Gennaro Gattuso", position: "CDM", club: "AC Milan", season: "2002-03", overall: 84, pace: 70, shooting: 52, passing: 72, dribbling: 68, defending: 87, physical: 88, leadership: 87, clutch: 85, nationality: "Italian" },
  { name: "Andrea Pirlo", position: "CM", club: "AC Milan", season: "2002-03", overall: 88, pace: 60, shooting: 72, passing: 93, dribbling: 78, defending: 62, physical: 65, leadership: 85, clutch: 90, nationality: "Italian" },
  { name: "Clarence Seedorf", position: "CM", club: "AC Milan", season: "2002-03", overall: 86, pace: 75, shooting: 78, passing: 84, dribbling: 82, defending: 68, physical: 76, leadership: 84, clutch: 86, nationality: "Dutch" },
  { name: "Kaka", position: "RW", club: "AC Milan", season: "2002-03", overall: 87, pace: 85, shooting: 84, passing: 87, dribbling: 88, defending: 38, physical: 70, leadership: 80, clutch: 88, nationality: "Brazilian" },
  { name: "Jon Dahl Tomasson", position: "ST", club: "AC Milan", season: "2002-03", overall: 79, pace: 76, shooting: 82, passing: 68, dribbling: 72, defending: 32, physical: 70, leadership: 75, clutch: 82, nationality: "Danish" },
  { name: "Andriy Shevchenko", position: "ST", club: "AC Milan", season: "2002-03", overall: 93, pace: 88, shooting: 93, passing: 72, dribbling: 84, defending: 36, physical: 78, leadership: 82, clutch: 91, nationality: "Ukrainian" },
  { name: "Filippo Inzaghi", position: "ST", club: "AC Milan", season: "2002-03", overall: 85, pace: 78, shooting: 88, passing: 62, dribbling: 70, defending: 28, physical: 68, leadership: 78, clutch: 92, nationality: "Italian" },
  { name: "Rivaldo", position: "LW", club: "AC Milan", season: "2002-03", overall: 84, pace: 78, shooting: 86, passing: 80, dribbling: 88, defending: 38, physical: 68, leadership: 78, clutch: 86, nationality: "Brazilian" },
  { name: "Rui Costa", position: "CM", club: "AC Milan", season: "2002-03", overall: 86, pace: 65, shooting: 78, passing: 90, dribbling: 84, defending: 48, physical: 65, leadership: 82, clutch: 85, nationality: "Portuguese" },
  { name: "Manuel Rui Costa", position: "CM", club: "AC Milan", season: "2002-03", overall: 85, pace: 63, shooting: 76, passing: 89, dribbling: 83, defending: 46, physical: 63, leadership: 81, clutch: 84, nationality: "Portuguese" },

  // ===== LIVERPOOL 2004-05 =====
  { name: "Jerzy Dudek", position: "GK", club: "Liverpool", season: "2004-05", overall: 82, pace: 45, shooting: 20, passing: 58, dribbling: 32, defending: 82, physical: 74, leadership: 78, clutch: 95, nationality: "Polish" },
  { name: "Steve Finnan", position: "RB", club: "Liverpool", season: "2004-05", overall: 78, pace: 76, shooting: 48, passing: 72, dribbling: 66, defending: 79, physical: 72, leadership: 72, clutch: 76, nationality: "Irish" },
  { name: "Djimi Traore", position: "LB", club: "Liverpool", season: "2004-05", overall: 74, pace: 72, shooting: 38, passing: 65, dribbling: 58, defending: 75, physical: 70, leadership: 68, clutch: 72, nationality: "French" },
  { name: "Sami Hyypia", position: "CB", club: "Liverpool", season: "2004-05", overall: 84, pace: 68, shooting: 55, passing: 72, dribbling: 58, defending: 86, physical: 82, leadership: 86, clutch: 84, nationality: "Finnish" },
  { name: "Jamie Carragher", position: "CB", club: "Liverpool", season: "2004-05", overall: 84, pace: 68, shooting: 38, passing: 68, dribbling: 54, defending: 88, physical: 82, leadership: 86, clutch: 88, nationality: "English" },
  { name: "Didi Hamann", position: "CDM", club: "Liverpool", season: "2004-05", overall: 82, pace: 62, shooting: 60, passing: 80, dribbling: 66, defending: 83, physical: 74, leadership: 82, clutch: 90, nationality: "German" },
  { name: "Steven Gerrard", position: "CM", club: "Liverpool", season: "2004-05", overall: 90, pace: 78, shooting: 82, passing: 85, dribbling: 80, defending: 76, physical: 84, leadership: 90, clutch: 94, nationality: "English" },
  { name: "Xabi Alonso", position: "CM", club: "Liverpool", season: "2004-05", overall: 85, pace: 62, shooting: 74, passing: 92, dribbling: 72, defending: 72, physical: 72, leadership: 84, clutch: 86, nationality: "Spanish" },
  { name: "Luis Garcia", position: "RW", club: "Liverpool", season: "2004-05", overall: 82, pace: 80, shooting: 78, passing: 78, dribbling: 82, defending: 42, physical: 65, leadership: 74, clutch: 88, nationality: "Spanish" },
  { name: "John Arne Riise", position: "LB", club: "Liverpool", season: "2004-05", overall: 79, pace: 76, shooting: 72, passing: 72, dribbling: 62, defending: 78, physical: 78, leadership: 74, clutch: 78, nationality: "Norwegian" },
  { name: "Milan Baros", position: "ST", club: "Liverpool", season: "2004-05", overall: 81, pace: 86, shooting: 80, passing: 64, dribbling: 76, defending: 34, physical: 72, leadership: 70, clutch: 80, nationality: "Czech" },
  { name: "Djibril Cisse", position: "ST", club: "Liverpool", season: "2004-05", overall: 80, pace: 90, shooting: 78, passing: 60, dribbling: 74, defending: 30, physical: 72, leadership: 68, clutch: 78, nationality: "French" },
  { name: "Vladimir Smicer", position: "RW", club: "Liverpool", season: "2004-05", overall: 76, pace: 74, shooting: 72, passing: 74, dribbling: 74, defending: 38, physical: 62, leadership: 68, clutch: 84, nationality: "Czech" },
  { name: "Harry Kewell", position: "LW", club: "Liverpool", season: "2004-05", overall: 78, pace: 80, shooting: 74, passing: 74, dribbling: 78, defending: 38, physical: 65, leadership: 70, clutch: 75, nationality: "Australian" },

  // ===== BARCELONA 2008-09 =====
  { name: "Victor Valdes", position: "GK", club: "Barcelona", season: "2008-09", overall: 85, pace: 50, shooting: 22, passing: 68, dribbling: 42, defending: 84, physical: 75, leadership: 80, clutch: 84, nationality: "Spanish" },
  { name: "Dani Alves", position: "RB", club: "Barcelona", season: "2008-09", overall: 90, pace: 88, shooting: 70, passing: 84, dribbling: 84, defending: 82, physical: 78, leadership: 82, clutch: 88, nationality: "Brazilian" },
  { name: "Eric Abidal", position: "LB", club: "Barcelona", season: "2008-09", overall: 84, pace: 82, shooting: 45, passing: 74, dribbling: 68, defending: 86, physical: 78, leadership: 78, clutch: 80, nationality: "French" },
  { name: "Gerard Pique", position: "CB", club: "Barcelona", season: "2008-09", overall: 85, pace: 74, shooting: 58, passing: 78, dribbling: 66, defending: 87, physical: 84, leadership: 82, clutch: 84, nationality: "Spanish" },
  { name: "Carles Puyol", position: "CB", club: "Barcelona", season: "2008-09", overall: 87, pace: 70, shooting: 45, passing: 72, dribbling: 62, defending: 91, physical: 87, leadership: 91, clutch: 90, nationality: "Spanish" },
  { name: "Sergio Busquets", position: "CDM", club: "Barcelona", season: "2008-09", overall: 86, pace: 62, shooting: 52, passing: 86, dribbling: 74, defending: 84, physical: 72, leadership: 82, clutch: 86, nationality: "Spanish" },
  { name: "Xavi Hernandez", position: "CM", club: "Barcelona", season: "2008-09", overall: 93, pace: 68, shooting: 70, passing: 96, dribbling: 85, defending: 72, physical: 68, leadership: 90, clutch: 92, nationality: "Spanish" },
  { name: "Andres Iniesta", position: "CM", club: "Barcelona", season: "2008-09", overall: 91, pace: 78, shooting: 74, passing: 90, dribbling: 93, defending: 58, physical: 65, leadership: 84, clutch: 94, nationality: "Spanish" },
  { name: "Thierry Henry", position: "LW", club: "Barcelona", season: "2008-09", overall: 88, pace: 92, shooting: 88, passing: 80, dribbling: 88, defending: 38, physical: 74, leadership: 84, clutch: 88, nationality: "French" },
  { name: "Lionel Messi", position: "RW", club: "Barcelona", season: "2008-09", overall: 94, pace: 92, shooting: 93, passing: 88, dribbling: 97, defending: 38, physical: 68, leadership: 82, clutch: 95, nationality: "Argentine" },
  { name: "Samuel Etoo", position: "ST", club: "Barcelona", season: "2008-09", overall: 90, pace: 94, shooting: 89, passing: 72, dribbling: 82, defending: 38, physical: 78, leadership: 80, clutch: 88, nationality: "Cameroonian" },
  { name: "Pedro Rodriguez", position: "RW", club: "Barcelona", season: "2008-09", overall: 82, pace: 88, shooting: 80, passing: 74, dribbling: 80, defending: 42, physical: 68, leadership: 72, clutch: 80, nationality: "Spanish" },
  { name: "Sylvinho", position: "LB", club: "Barcelona", season: "2008-09", overall: 76, pace: 78, shooting: 48, passing: 70, dribbling: 66, defending: 76, physical: 72, leadership: 70, clutch: 74, nationality: "Brazilian" },
  { name: "Seydou Keita", position: "CM", club: "Barcelona", season: "2008-09", overall: 80, pace: 76, shooting: 65, passing: 78, dribbling: 76, defending: 64, physical: 74, leadership: 74, clutch: 78, nationality: "Malian" },

  // ===== BARCELONA 2010-11 =====
  { name: "Victor Valdes", position: "GK", club: "Barcelona", season: "2010-11", overall: 86, pace: 50, shooting: 22, passing: 70, dribbling: 44, defending: 85, physical: 76, leadership: 82, clutch: 85, nationality: "Spanish" },
  { name: "Dani Alves", position: "RB", club: "Barcelona", season: "2010-11", overall: 91, pace: 89, shooting: 72, passing: 86, dribbling: 86, defending: 83, physical: 80, leadership: 84, clutch: 90, nationality: "Brazilian" },
  { name: "Eric Abidal", position: "LB", club: "Barcelona", season: "2010-11", overall: 85, pace: 83, shooting: 46, passing: 75, dribbling: 70, defending: 87, physical: 79, leadership: 79, clutch: 81, nationality: "French" },
  { name: "Gerard Pique", position: "CB", club: "Barcelona", season: "2010-11", overall: 87, pace: 76, shooting: 60, passing: 80, dribbling: 68, defending: 89, physical: 86, leadership: 84, clutch: 86, nationality: "Spanish" },
  { name: "Carles Puyol", position: "CB", club: "Barcelona", season: "2010-11", overall: 88, pace: 71, shooting: 46, passing: 73, dribbling: 63, defending: 92, physical: 88, leadership: 93, clutch: 91, nationality: "Spanish" },
  { name: "Sergio Busquets", position: "CDM", club: "Barcelona", season: "2010-11", overall: 88, pace: 63, shooting: 53, passing: 88, dribbling: 76, defending: 86, physical: 73, leadership: 84, clutch: 87, nationality: "Spanish" },
  { name: "Xavi Hernandez", position: "CM", club: "Barcelona", season: "2010-11", overall: 94, pace: 69, shooting: 71, passing: 97, dribbling: 86, defending: 73, physical: 69, leadership: 91, clutch: 93, nationality: "Spanish" },
  { name: "Andres Iniesta", position: "CM", club: "Barcelona", season: "2010-11", overall: 93, pace: 80, shooting: 76, passing: 92, dribbling: 95, defending: 59, physical: 66, leadership: 86, clutch: 96, nationality: "Spanish" },
  { name: "David Villa", position: "LW", club: "Barcelona", season: "2010-11", overall: 90, pace: 86, shooting: 91, passing: 78, dribbling: 82, defending: 38, physical: 74, leadership: 82, clutch: 88, nationality: "Spanish" },
  { name: "Lionel Messi", position: "ST", club: "Barcelona", season: "2010-11", overall: 96, pace: 91, shooting: 96, passing: 95, dribbling: 99, defending: 42, physical: 72, leadership: 88, clutch: 97, nationality: "Argentine" },
  { name: "Pedro Rodriguez", position: "RW", club: "Barcelona", season: "2010-11", overall: 84, pace: 89, shooting: 82, passing: 76, dribbling: 82, defending: 44, physical: 70, leadership: 74, clutch: 82, nationality: "Spanish" },
  { name: "Ibrahim Afellay", position: "RW", club: "Barcelona", season: "2010-11", overall: 78, pace: 80, shooting: 72, passing: 74, dribbling: 78, defending: 38, physical: 62, leadership: 68, clutch: 74, nationality: "Dutch" },
  { name: "Adriano", position: "LB", club: "Barcelona", season: "2010-11", overall: 79, pace: 82, shooting: 56, passing: 74, dribbling: 74, defending: 78, physical: 74, leadership: 72, clutch: 76, nationality: "Brazilian" },
  { name: "Maxwell", position: "LB", club: "Barcelona", season: "2010-11", overall: 77, pace: 80, shooting: 45, passing: 72, dribbling: 68, defending: 77, physical: 72, leadership: 70, clutch: 74, nationality: "Brazilian" },

  // ===== BAYERN MUNICH 2012-13 =====
  { name: "Manuel Neuer", position: "GK", club: "Bayern Munich", season: "2012-13", overall: 95, pace: 62, shooting: 32, passing: 76, dribbling: 50, defending: 94, physical: 84, leadership: 90, clutch: 94, nationality: "German" },
  { name: "Philipp Lahm", position: "RB", club: "Bayern Munich", season: "2012-13", overall: 90, pace: 80, shooting: 65, passing: 85, dribbling: 80, defending: 87, physical: 75, leadership: 90, clutch: 90, nationality: "German" },
  { name: "David Alaba", position: "LB", club: "Bayern Munich", season: "2012-13", overall: 85, pace: 82, shooting: 65, passing: 80, dribbling: 78, defending: 83, physical: 76, leadership: 80, clutch: 84, nationality: "Austrian" },
  { name: "Dante", position: "CB", club: "Bayern Munich", season: "2012-13", overall: 82, pace: 68, shooting: 40, passing: 70, dribbling: 58, defending: 84, physical: 83, leadership: 78, clutch: 80, nationality: "Brazilian" },
  { name: "Jerome Boateng", position: "CB", club: "Bayern Munich", season: "2012-13", overall: 86, pace: 74, shooting: 42, passing: 74, dribbling: 62, defending: 89, physical: 86, leadership: 80, clutch: 84, nationality: "German" },
  { name: "Bastian Schweinsteiger", position: "CDM", club: "Bayern Munich", season: "2012-13", overall: 89, pace: 68, shooting: 74, passing: 86, dribbling: 76, defending: 82, physical: 80, leadership: 88, clutch: 90, nationality: "German" },
  { name: "Toni Kroos", position: "CM", club: "Bayern Munich", season: "2012-13", overall: 88, pace: 68, shooting: 80, passing: 92, dribbling: 80, defending: 65, physical: 70, leadership: 82, clutch: 88, nationality: "German" },
  { name: "Thomas Mueller", position: "RW", club: "Bayern Munich", season: "2012-13", overall: 88, pace: 80, shooting: 84, passing: 80, dribbling: 74, defending: 52, physical: 76, leadership: 82, clutch: 90, nationality: "German" },
  { name: "Arjen Robben", position: "RW", club: "Bayern Munich", season: "2012-13", overall: 89, pace: 90, shooting: 87, passing: 78, dribbling: 90, defending: 40, physical: 68, leadership: 78, clutch: 88, nationality: "Dutch" },
  { name: "Franck Ribery", position: "LW", club: "Bayern Munich", season: "2012-13", overall: 90, pace: 88, shooting: 80, passing: 82, dribbling: 92, defending: 42, physical: 70, leadership: 78, clutch: 88, nationality: "French" },
  { name: "Mario Mandzukic", position: "ST", club: "Bayern Munich", season: "2012-13", overall: 83, pace: 78, shooting: 82, passing: 62, dribbling: 68, defending: 42, physical: 84, leadership: 76, clutch: 82, nationality: "Croatian" },
  { name: "Mario Gomez", position: "ST", club: "Bayern Munich", season: "2012-13", overall: 83, pace: 72, shooting: 87, passing: 60, dribbling: 62, defending: 34, physical: 80, leadership: 74, clutch: 80, nationality: "German" },
  { name: "Javi Martinez", position: "CDM", club: "Bayern Munich", season: "2012-13", overall: 83, pace: 65, shooting: 52, passing: 76, dribbling: 62, defending: 85, physical: 84, leadership: 78, clutch: 80, nationality: "Spanish" },
  { name: "Xherdan Shaqiri", position: "RW", club: "Bayern Munich", season: "2012-13", overall: 78, pace: 84, shooting: 76, passing: 72, dribbling: 82, defending: 38, physical: 68, leadership: 68, clutch: 74, nationality: "Swiss" },
  { name: "Hamit Altintop", position: "CM", club: "Bayern Munich", season: "2012-13", overall: 75, pace: 72, shooting: 68, passing: 74, dribbling: 72, defending: 55, physical: 66, leadership: 70, clutch: 72, nationality: "Turkish" },

  // ===== REAL MADRID 2013-14 =====
  { name: "Iker Casillas", position: "GK", club: "Real Madrid", season: "2013-14", overall: 90, pace: 50, shooting: 28, passing: 68, dribbling: 42, defending: 90, physical: 76, leadership: 90, clutch: 92, nationality: "Spanish" },
  { name: "Daniel Carvajal", position: "RB", club: "Real Madrid", season: "2013-14", overall: 82, pace: 84, shooting: 58, passing: 76, dribbling: 74, defending: 82, physical: 74, leadership: 78, clutch: 82, nationality: "Spanish" },
  { name: "Marcelo", position: "LB", club: "Real Madrid", season: "2013-14", overall: 88, pace: 84, shooting: 64, passing: 82, dribbling: 86, defending: 72, physical: 74, leadership: 80, clutch: 84, nationality: "Brazilian" },
  { name: "Sergio Ramos", position: "CB", club: "Real Madrid", season: "2013-14", overall: 90, pace: 76, shooting: 68, passing: 76, dribbling: 68, defending: 91, physical: 86, leadership: 90, clutch: 92, nationality: "Spanish" },
  { name: "Pepe", position: "CB", club: "Real Madrid", season: "2013-14", overall: 85, pace: 72, shooting: 50, passing: 68, dribbling: 60, defending: 88, physical: 88, leadership: 80, clutch: 82, nationality: "Portuguese" },
  { name: "Sami Khedira", position: "CDM", club: "Real Madrid", season: "2013-14", overall: 84, pace: 74, shooting: 66, passing: 78, dribbling: 70, defending: 84, physical: 82, leadership: 82, clutch: 82, nationality: "German" },
  { name: "Luka Modric", position: "CM", club: "Real Madrid", season: "2013-14", overall: 90, pace: 76, shooting: 74, passing: 90, dribbling: 88, defending: 68, physical: 68, leadership: 82, clutch: 90, nationality: "Croatian" },
  { name: "Angel Di Maria", position: "RW", club: "Real Madrid", season: "2013-14", overall: 88, pace: 92, shooting: 80, passing: 82, dribbling: 88, defending: 48, physical: 70, leadership: 74, clutch: 86, nationality: "Argentine" },
  { name: "Gareth Bale", position: "LW", club: "Real Madrid", season: "2013-14", overall: 89, pace: 94, shooting: 86, passing: 74, dribbling: 86, defending: 40, physical: 78, leadership: 76, clutch: 88, nationality: "Welsh" },
  { name: "Karim Benzema", position: "ST", club: "Real Madrid", season: "2013-14", overall: 88, pace: 78, shooting: 86, passing: 82, dribbling: 82, defending: 38, physical: 72, leadership: 78, clutch: 86, nationality: "French" },
  { name: "Cristiano Ronaldo", position: "LW", club: "Real Madrid", season: "2013-14", overall: 96, pace: 94, shooting: 95, passing: 82, dribbling: 94, defending: 40, physical: 80, leadership: 86, clutch: 95, nationality: "Portuguese" },
  { name: "Xabi Alonso", position: "CM", club: "Real Madrid", season: "2013-14", overall: 87, pace: 63, shooting: 76, passing: 93, dribbling: 74, defending: 73, physical: 73, leadership: 86, clutch: 87, nationality: "Spanish" },
  { name: "Fabio Coentrao", position: "LB", club: "Real Madrid", season: "2013-14", overall: 80, pace: 82, shooting: 52, passing: 72, dribbling: 72, defending: 79, physical: 74, leadership: 72, clutch: 76, nationality: "Portuguese" },
  { name: "Asier Illarramendi", position: "CDM", club: "Real Madrid", season: "2013-14", overall: 78, pace: 68, shooting: 60, passing: 80, dribbling: 68, defending: 78, physical: 74, leadership: 74, clutch: 74, nationality: "Spanish" },

  // ===== REAL MADRID 2016-17 =====
  { name: "Keylor Navas", position: "GK", club: "Real Madrid", season: "2016-17", overall: 88, pace: 52, shooting: 24, passing: 62, dribbling: 38, defending: 87, physical: 76, leadership: 84, clutch: 90, nationality: "Costa Rican" },
  { name: "Daniel Carvajal", position: "RB", club: "Real Madrid", season: "2016-17", overall: 85, pace: 85, shooting: 60, passing: 78, dribbling: 76, defending: 84, physical: 76, leadership: 80, clutch: 84, nationality: "Spanish" },
  { name: "Marcelo", position: "LB", club: "Real Madrid", season: "2016-17", overall: 89, pace: 85, shooting: 65, passing: 83, dribbling: 87, defending: 73, physical: 75, leadership: 82, clutch: 86, nationality: "Brazilian" },
  { name: "Sergio Ramos", position: "CB", club: "Real Madrid", season: "2016-17", overall: 92, pace: 77, shooting: 70, passing: 78, dribbling: 70, defending: 93, physical: 87, leadership: 94, clutch: 95, nationality: "Spanish" },
  { name: "Raphael Varane", position: "CB", club: "Real Madrid", season: "2016-17", overall: 87, pace: 82, shooting: 45, passing: 74, dribbling: 64, defending: 90, physical: 82, leadership: 82, clutch: 85, nationality: "French" },
  { name: "Casemiro", position: "CDM", club: "Real Madrid", season: "2016-17", overall: 86, pace: 68, shooting: 65, passing: 74, dribbling: 66, defending: 89, physical: 87, leadership: 84, clutch: 86, nationality: "Brazilian" },
  { name: "Luka Modric", position: "CM", club: "Real Madrid", season: "2016-17", overall: 92, pace: 78, shooting: 76, passing: 92, dribbling: 90, defending: 70, physical: 70, leadership: 85, clutch: 92, nationality: "Croatian" },
  { name: "Toni Kroos", position: "CM", club: "Real Madrid", season: "2016-17", overall: 91, pace: 70, shooting: 83, passing: 95, dribbling: 82, defending: 66, physical: 72, leadership: 84, clutch: 90, nationality: "German" },
  { name: "Isco", position: "CM", club: "Real Madrid", season: "2016-17", overall: 86, pace: 76, shooting: 78, passing: 86, dribbling: 90, defending: 52, physical: 66, leadership: 78, clutch: 84, nationality: "Spanish" },
  { name: "Karim Benzema", position: "ST", club: "Real Madrid", season: "2016-17", overall: 90, pace: 80, shooting: 88, passing: 84, dribbling: 84, defending: 40, physical: 74, leadership: 80, clutch: 88, nationality: "French" },
  { name: "Cristiano Ronaldo", position: "ST", club: "Real Madrid", season: "2016-17", overall: 97, pace: 95, shooting: 97, passing: 83, dribbling: 95, defending: 40, physical: 81, leadership: 88, clutch: 97, nationality: "Portuguese" },
  { name: "Gareth Bale", position: "RW", club: "Real Madrid", season: "2016-17", overall: 88, pace: 93, shooting: 85, passing: 75, dribbling: 85, defending: 40, physical: 78, leadership: 75, clutch: 86, nationality: "Welsh" },
  { name: "Lucas Vazquez", position: "RW", club: "Real Madrid", season: "2016-17", overall: 79, pace: 86, shooting: 72, passing: 72, dribbling: 78, defending: 56, physical: 68, leadership: 68, clutch: 76, nationality: "Spanish" },
  { name: "Marco Asensio", position: "LW", club: "Real Madrid", season: "2016-17", overall: 82, pace: 80, shooting: 80, passing: 78, dribbling: 82, defending: 38, physical: 65, leadership: 72, clutch: 82, nationality: "Spanish" },

  // ===== LIVERPOOL 2018-19 =====
  { name: "Alisson Becker", position: "GK", club: "Liverpool", season: "2018-19", overall: 92, pace: 58, shooting: 26, passing: 74, dribbling: 46, defending: 91, physical: 82, leadership: 86, clutch: 92, nationality: "Brazilian" },
  { name: "Trent Alexander-Arnold", position: "RB", club: "Liverpool", season: "2018-19", overall: 87, pace: 84, shooting: 74, passing: 90, dribbling: 80, defending: 80, physical: 74, leadership: 78, clutch: 86, nationality: "English" },
  { name: "Andrew Robertson", position: "LB", club: "Liverpool", season: "2018-19", overall: 87, pace: 86, shooting: 62, passing: 84, dribbling: 78, defending: 84, physical: 78, leadership: 82, clutch: 86, nationality: "Scottish" },
  { name: "Virgil van Dijk", position: "CB", club: "Liverpool", season: "2018-19", overall: 92, pace: 78, shooting: 55, passing: 80, dribbling: 64, defending: 93, physical: 90, leadership: 90, clutch: 90, nationality: "Dutch" },
  { name: "Joel Matip", position: "CB", club: "Liverpool", season: "2018-19", overall: 82, pace: 74, shooting: 45, passing: 70, dribbling: 60, defending: 84, physical: 80, leadership: 76, clutch: 80, nationality: "Cameroonian" },
  { name: "Fabinho", position: "CDM", club: "Liverpool", season: "2018-19", overall: 86, pace: 74, shooting: 62, passing: 80, dribbling: 70, defending: 87, physical: 84, leadership: 82, clutch: 84, nationality: "Brazilian" },
  { name: "Jordan Henderson", position: "CM", club: "Liverpool", season: "2018-19", overall: 84, pace: 74, shooting: 68, passing: 80, dribbling: 70, defending: 76, physical: 78, leadership: 88, clutch: 82, nationality: "English" },
  { name: "Georginio Wijnaldum", position: "CM", club: "Liverpool", season: "2018-19", overall: 83, pace: 78, shooting: 72, passing: 78, dribbling: 78, defending: 68, physical: 74, leadership: 78, clutch: 82, nationality: "Dutch" },
  { name: "Mohamed Salah", position: "RW", club: "Liverpool", season: "2018-19", overall: 93, pace: 95, shooting: 90, passing: 80, dribbling: 90, defending: 42, physical: 74, leadership: 82, clutch: 90, nationality: "Egyptian" },
  { name: "Roberto Firmino", position: "ST", club: "Liverpool", season: "2018-19", overall: 87, pace: 78, shooting: 82, passing: 84, dribbling: 84, defending: 62, physical: 72, leadership: 82, clutch: 84, nationality: "Brazilian" },
  { name: "Sadio Mane", position: "LW", club: "Liverpool", season: "2018-19", overall: 91, pace: 93, shooting: 86, passing: 76, dribbling: 90, defending: 44, physical: 76, leadership: 80, clutch: 88, nationality: "Senegalese" },
  { name: "Xherdan Shaqiri", position: "RW", club: "Liverpool", season: "2018-19", overall: 79, pace: 84, shooting: 78, passing: 74, dribbling: 82, defending: 38, physical: 70, leadership: 68, clutch: 76, nationality: "Swiss" },
  { name: "Divock Origi", position: "ST", club: "Liverpool", season: "2018-19", overall: 78, pace: 82, shooting: 76, passing: 64, dribbling: 72, defending: 30, physical: 72, leadership: 70, clutch: 88, nationality: "Belgian" },
  { name: "James Milner", position: "CM", club: "Liverpool", season: "2018-19", overall: 81, pace: 74, shooting: 68, passing: 78, dribbling: 70, defending: 72, physical: 76, leadership: 82, clutch: 80, nationality: "English" },

  // ===== BAYERN MUNICH 2019-20 =====
  { name: "Manuel Neuer", position: "GK", club: "Bayern Munich", season: "2019-20", overall: 93, pace: 58, shooting: 30, passing: 74, dribbling: 48, defending: 92, physical: 82, leadership: 90, clutch: 93, nationality: "German" },
  { name: "Benjamin Pavard", position: "RB", club: "Bayern Munich", season: "2019-20", overall: 83, pace: 80, shooting: 60, passing: 76, dribbling: 72, defending: 83, physical: 78, leadership: 76, clutch: 82, nationality: "French" },
  { name: "Alphonso Davies", position: "LB", club: "Bayern Munich", season: "2019-20", overall: 84, pace: 97, shooting: 54, passing: 76, dribbling: 82, defending: 78, physical: 74, leadership: 74, clutch: 80, nationality: "Canadian" },
  { name: "Jerome Boateng", position: "CB", club: "Bayern Munich", season: "2019-20", overall: 84, pace: 72, shooting: 42, passing: 72, dribbling: 60, defending: 87, physical: 84, leadership: 78, clutch: 82, nationality: "German" },
  { name: "David Alaba", position: "CB", club: "Bayern Munich", season: "2019-20", overall: 87, pace: 80, shooting: 66, passing: 82, dribbling: 80, defending: 85, physical: 78, leadership: 82, clutch: 86, nationality: "Austrian" },
  { name: "Joshua Kimmich", position: "CDM", club: "Bayern Munich", season: "2019-20", overall: 90, pace: 76, shooting: 74, passing: 88, dribbling: 82, defending: 86, physical: 76, leadership: 86, clutch: 90, nationality: "German" },
  { name: "Thiago Alcantara", position: "CM", club: "Bayern Munich", season: "2019-20", overall: 90, pace: 74, shooting: 76, passing: 92, dribbling: 90, defending: 68, physical: 68, leadership: 84, clutch: 88, nationality: "Spanish" },
  { name: "Leon Goretzka", position: "CM", club: "Bayern Munich", season: "2019-20", overall: 86, pace: 78, shooting: 78, passing: 82, dribbling: 76, defending: 76, physical: 84, leadership: 80, clutch: 84, nationality: "German" },
  { name: "Serge Gnabry", position: "RW", club: "Bayern Munich", season: "2019-20", overall: 86, pace: 88, shooting: 84, passing: 74, dribbling: 84, defending: 42, physical: 70, leadership: 72, clutch: 84, nationality: "German" },
  { name: "Thomas Mueller", position: "RW", club: "Bayern Munich", season: "2019-20", overall: 87, pace: 78, shooting: 83, passing: 82, dribbling: 74, defending: 52, physical: 74, leadership: 84, clutch: 90, nationality: "German" },
  { name: "Robert Lewandowski", position: "ST", club: "Bayern Munich", season: "2019-20", overall: 95, pace: 82, shooting: 96, passing: 80, dribbling: 82, defending: 42, physical: 82, leadership: 86, clutch: 94, nationality: "Polish" },
  { name: "Kingsley Coman", position: "LW", club: "Bayern Munich", season: "2019-20", overall: 84, pace: 92, shooting: 76, passing: 72, dribbling: 86, defending: 38, physical: 68, leadership: 70, clutch: 88, nationality: "French" },
  { name: "Ivan Perisic", position: "LW", club: "Bayern Munich", season: "2019-20", overall: 82, pace: 82, shooting: 78, passing: 74, dribbling: 78, defending: 52, physical: 74, leadership: 72, clutch: 78, nationality: "Croatian" },
  { name: "Philippe Coutinho", position: "CM", club: "Bayern Munich", season: "2019-20", overall: 83, pace: 76, shooting: 80, passing: 82, dribbling: 86, defending: 44, physical: 66, leadership: 72, clutch: 80, nationality: "Brazilian" },
];

async function seed() {
  console.log(`Seeding ${players.length} players...`);
  
  // Clear existing players
  await db.delete(playersTable);
  
  // Insert in batches
  const batchSize = 50;
  for (let i = 0; i < players.length; i += batchSize) {
    const batch = players.slice(i, i + batchSize);
    await db.insert(playersTable).values(batch);
    console.log(`Inserted batch ${Math.floor(i / batchSize) + 1}`);
  }
  
  console.log(`Done! Seeded ${players.length} players.`);
  process.exit(0);
}

seed().catch(err => {
  console.error("Seed failed:", err);
  process.exit(1);
});
