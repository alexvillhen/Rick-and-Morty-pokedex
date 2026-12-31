// URL base de la Rick and Morty API
const API = "https://rickandmortyapi.com/api/character";

// Nombres de las estadísticas, en el mismo orden que los arreglos de valores
const STATS = ["Fuerza", "Inteligencia", "Velocidad", "Resistencia", "Carisma"];

// Valores inferidos a partir de wikis y del comportamiento en la serie.
// Orden: [Fuerza, Inteligencia, Velocidad, Resistencia, Carisma]
// Son estimaciones propias, no valores oficiales.
const TABLA = {
  "Rick Sanchez":        [60, 98, 55, 45, 40],
  "Morty Smith":         [35, 45, 50, 40, 30],
  "Summer Smith":        [30, 50, 45, 35, 60],
  "Beth Smith":          [40, 65, 40, 50, 55],
  "Jerry Smith":         [20, 25, 25, 35, 10],
  "Birdperson":          [75, 80, 70, 70, 60],
  "Squanchy":            [50, 30, 55, 60, 55],
  "Mr. Meeseeks":        [25, 40, 90, 20, 65],
  "Evil Morty":          [55, 95, 60, 55, 50],
  "Scary Terry":         [60, 40, 30, 80, 85],
  "Abradolf Lincler":    [45, 20, 40, 60, 25],
  "Unity":               [35, 75, 50, 40, 70],
  "Mr. Poopybutthole":   [30, 35, 40, 50, 55],
  "Noob-Noob":           [45, 20, 40, 60, 10],
  "Krombopulos Michael": [70, 60, 50, 55, 35],
  "Tammy Guetermann":    [55, 70, 55, 45, 65],
  "Tinkles":             [10, 10, 15, 10, 30],
  "Adjudicator Rick":    [65, 90, 40, 50, 60],
  "Alan Rails":          [70, 60, 35, 50, 45],
  "Mr. Goldenfold":      [40, 50, 30, 50, 75],
  "Antenna Morty":       [25, 45, 30, 30, 40]
};
