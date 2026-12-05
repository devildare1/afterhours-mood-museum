/**
 * Curated from The Metropolitan Museum of Art Collection API.
 * Metadata and images verified against object records on 2026-11-14.
 * Every work had isPublicDomain=true and a non-empty primaryImageSmall.
 * Images: The Metropolitan Museum of Art, Open Access (CC0).
 * Full source URLs and collection credit lines: /art/credits.json.
 * Mood tags are Afterhours editorial interpretations, not museum metadata.
 */
export type Artwork = {
  id?: string;
  source?: "met" | "personal";
  objectId: number;
  title: string;
  artist: string;
  date: string;
  image: string;
  url: string;
  medium: string;
  moods: string[];
};

export const collection: Artwork[] = [
  {
    objectId: 436535,
    title: "Wheat Field with Cypresses",
    artist: "Vincent van Gogh",
    date: "1889",
    image: "/art/436535.jpg",
    url: "https://www.metmuseum.org/art/collection/search/436535",
    medium: "Oil on canvas",
    moods: ["Wanderlust", "Joy"],
  },
  {
    objectId: 45434,
    title:
      "Under the Wave off Kanagawa (Kanagawa oki nami ura), also known as The Great Wave, from the series Thirty-six Views of Mount Fuji (Fugaku sanjūrokkei)",
    artist: "Katsushika Hokusai",
    date: "ca. 1830–32",
    image: "/art/45434.jpg",
    url: "https://www.metmuseum.org/art/collection/search/45434",
    medium: "Woodblock print; ink and color on paper",
    moods: ["Wonder", "Wanderlust"],
  },
  {
    objectId: 10497,
    title:
      "View from Mount Holyoke, Northampton, Massachusetts, after a Thunderstorm—The Oxbow",
    artist: "Thomas Cole",
    date: "1836",
    image: "/art/10497.jpg",
    url: "https://www.metmuseum.org/art/collection/search/10497",
    medium: "Oil on canvas",
    moods: ["Stillness", "Wanderlust"],
  },
  {
    objectId: 436528,
    title: "Irises",
    artist: "Vincent van Gogh",
    date: "1890",
    image: "/art/436528.jpg",
    url: "https://www.metmuseum.org/art/collection/search/436528",
    medium: "Oil on canvas",
    moods: ["Joy", "Stillness"],
  },
  {
    objectId: 10154,
    title: "The Rocky Mountains, Lander's Peak",
    artist: "Albert Bierstadt",
    date: "1863",
    image: "/art/10154.jpg",
    url: "https://www.metmuseum.org/art/collection/search/10154",
    medium: "Oil on canvas",
    moods: ["Wonder", "Wanderlust"],
  },
  {
    objectId: 437998,
    title: "Olive Trees",
    artist: "Vincent van Gogh",
    date: "1889",
    image: "/art/437998.jpg",
    url: "https://www.metmuseum.org/art/collection/search/437998",
    medium: "Oil on canvas",
    moods: ["Stillness", "Melancholy"],
  },
  {
    objectId: 436534,
    title: "Roses",
    artist: "Vincent van Gogh",
    date: "1890",
    image: "/art/436534.jpg",
    url: "https://www.metmuseum.org/art/collection/search/436534",
    medium: "Oil on canvas",
    moods: ["Joy", "Stillness"],
  },
  {
    objectId: 10481,
    title: "Heart of the Andes",
    artist: "Frederic Edwin Church",
    date: "1859",
    image: "/art/10481.jpg",
    url: "https://www.metmuseum.org/art/collection/search/10481",
    medium: "Oil on canvas",
    moods: ["Wonder", "Wanderlust"],
  },
  {
    objectId: 11122,
    title: "The Gulf Stream",
    artist: "Winslow Homer",
    date: "1899; reworked by 1906",
    image: "/art/11122.jpg",
    url: "https://www.metmuseum.org/art/collection/search/11122",
    medium: "Oil on canvas",
    moods: ["Melancholy", "Wonder"],
  },
  {
    objectId: 435809,
    title: "The Harvesters",
    artist: "Pieter Bruegel the Elder",
    date: "1565",
    image: "/art/435809.jpg",
    url: "https://www.metmuseum.org/art/collection/search/435809",
    medium: "Oil on oak",
    moods: ["Stillness", "Joy"],
  },
  {
    objectId: 437980,
    title: "Cypresses",
    artist: "Vincent van Gogh",
    date: "1889",
    image: "/art/437980.jpg",
    url: "https://www.metmuseum.org/art/collection/search/437980",
    medium: "Oil on canvas",
    moods: ["Melancholy", "Stillness"],
  },
  {
    objectId: 438817,
    title: "The Dance Class",
    artist: "Edgar Degas",
    date: "1874",
    image: "/art/438817.jpg",
    url: "https://www.metmuseum.org/art/collection/search/438817",
    medium: "Oil on canvas",
    moods: ["Joy", "Wonder"],
  },
  {
    objectId: 437326,
    title: "Blind Orion Searching for the Rising Sun",
    artist: "Nicolas Poussin",
    date: "1658",
    image: "/art/437326.jpg",
    url: "https://www.metmuseum.org/art/collection/search/437326",
    medium: "Oil on canvas",
    moods: ["Wonder", "Wanderlust"],
  },
  {
    objectId: 437382,
    title: "Vase of Flowers (Pink Background)",
    artist: "Odilon Redon",
    date: "ca. 1906",
    image: "/art/437382.jpg",
    url: "https://www.metmuseum.org/art/collection/search/437382",
    medium: "Oil on canvas",
    moods: ["Joy", "Stillness"],
  },
  {
    objectId: 435888,
    title: "Soap Bubbles",
    artist: "Jean Siméon Chardin",
    date: "ca. 1733–34",
    image: "/art/435888.jpg",
    url: "https://www.metmuseum.org/art/collection/search/435888",
    medium: "Oil on canvas",
    moods: ["Wonder", "Stillness"],
  },
  {
    objectId: 436121,
    title: "A Woman Seated beside a Vase of Flowers (Madame Paul Valpinçon?)",
    artist: "Edgar Degas",
    date: "1865",
    image: "/art/436121.jpg",
    url: "https://www.metmuseum.org/art/collection/search/436121",
    medium: "Oil on canvas",
    moods: ["Stillness", "Melancholy"],
  },
  {
    objectId: 36029,
    title: "Water-moon Avalokiteshvara",
    artist: "Unidentified artist",
    date: "first half of the 14th century",
    image: "/art/36029.jpg",
    url: "https://www.metmuseum.org/art/collection/search/36029",
    medium: "Hanging scroll; ink and color on silk",
    moods: ["Stillness", "Wonder"],
  },
  {
    objectId: 45431,
    title:
      'Scene from A Boat upon the Waters, a Chapter from "The Tale of Genji"',
    artist: "Japan",
    date: "19th century",
    image: "/art/45431.jpg",
    url: "https://www.metmuseum.org/art/collection/search/45431",
    medium: "Gold makie (sprinkled) design on black lacquer",
    moods: ["Stillness", "Wanderlust"],
  },
  {
    objectId: 436532,
    title: "Self-Portrait with a Straw Hat (obverse: The Potato Peeler)",
    artist: "Vincent van Gogh",
    date: "1887",
    image: "/art/436532.jpg",
    url: "https://www.metmuseum.org/art/collection/search/436532",
    medium: "Oil on canvas",
    moods: ["Melancholy", "Wonder"],
  },
  {
    objectId: 436105,
    title: "The Death of Socrates",
    artist: "Jacques Louis David",
    date: "1787",
    image: "/art/436105.jpg",
    url: "https://www.metmuseum.org/art/collection/search/436105",
    medium: "Oil on canvas",
    moods: ["Melancholy", "Wonder"],
  },
  {
    objectId: 437394,
    title: "Aristotle with a Bust of Homer",
    artist: "Rembrandt (Rembrandt van Rijn)",
    date: "1653",
    image: "/art/437394.jpg",
    url: "https://www.metmuseum.org/art/collection/search/437394",
    medium: "Oil on canvas",
    moods: ["Stillness", "Melancholy"],
  },
  {
    objectId: 436945,
    title: "Mademoiselle V. . . in the Costume of an Espada",
    artist: "Edouard Manet",
    date: "1862",
    image: "/art/436945.jpg",
    url: "https://www.metmuseum.org/art/collection/search/436945",
    medium: "Oil on canvas",
    moods: ["Wonder", "Joy"],
  },
  {
    objectId: 436530,
    title: "Oleanders",
    artist: "Vincent van Gogh",
    date: "1888",
    image: "/art/436530.jpg",
    url: "https://www.metmuseum.org/art/collection/search/436530",
    medium: "Oil on canvas",
    moods: ["Joy", "Stillness"],
  },
  {
    objectId: 45215,
    title:
      "Matching Shells (Kai-awase), “Kisen Hōshi,” from the series Modern Parodies of the Six Poetic Immortals (Yatsushi rokkasen: Kisen Hōshi)",
    artist: "Chōbunsai Eishi",
    date: "ca. 1796–98",
    image: "/art/45215.jpg",
    url: "https://www.metmuseum.org/art/collection/search/45215",
    medium: "Polychrome woodblock ōban print; ink and color on paper",
    moods: ["Stillness", "Joy"],
  },
];

export const featuredArtwork: Artwork = collection[0];
export const moods = [
  "Stillness",
  "Wanderlust",
  "Wonder",
  "Melancholy",
  "Joy",
] as const;
