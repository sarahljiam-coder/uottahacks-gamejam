// js/data/levels.js
// All level definitions. Shape is defined in docs/CONTRACT.md (section 7).
// timeTarget = seconds for full points. passScore = minimum score to pass.
// These numbers are first guesses. We tune them in P2-10 after playtesting.

// Helper: pick one random item from a list
function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

// Each inner array holds the possible versions of that level.
// The game picks ONE version per level when the page loads.
// A level with only one version always uses that version.
const levelVariants = [
  // LEVEL 1: one simple toy, very clear wishlist
  [
    // Version A
    {
      id: 1,
      wishlistText:
        'I want a teddy bear. Wrap it in a green wrapper with polka dots and a red ribbon.',
      toys: [
        { id: 'teddy', parts: ['body', 'head', 'arms', 'legs'] },
      ],
      wrapRequirements: {
        wrapper: { color: 'green', pattern: 'polka-dot' },
        ribbon: { color: 'red' },
      },
      timeTarget: 90,
      passScore: 600,
    },
    // Version B 
    {
      id: 1,
      wishlistText:
        'I want a teddy bear. Wrap it in a blue wrapper with stripes and a yellow ribbon.',
      toys: [
        { id: 'teddy', parts: ['body', 'head', 'arms', 'legs'] },
      ],
      wrapRequirements: {
        wrapper: { color: 'blue', pattern: 'striped' },
        ribbon: { color: 'yellow' },
      },
      timeTarget: 90,
      passScore: 600,
    },
    // Version C 
    {
      id: 1,
      wishlistText:
        'I want a toy train. Wrap it in a purple wrapper with stripes and a white ribbon.',
      toys: [
        { id: 'train', parts: ['engine', 'car', 'wheels', 'chimney'] },
      ],
      wrapRequirements: {
        wrapper: { color: 'purple', pattern: 'striped' },
        ribbon: { color: 'white' },
      },
      timeTarget: 90,
      passScore: 600,
    },
  ],

  // LEVEL 2: two toys, wording is a little indirect
  [
    // Version A
    {
      id: 2,
      wishlistText:
        'I want a toy train and a robot! Please wrap them in something the color of the sky, with stripes, and tie it with a yellow ribbon.',
      toys: [
        { id: 'train', parts: ['engine', 'car', 'wheels', 'chimney'] },
        { id: 'robot', parts: ['body', 'head', 'arms', 'legs', 'antenna'] },
      ],
      wrapRequirements: {
        wrapper: { color: 'blue', pattern: 'striped' },
        ribbon: { color: 'yellow' },
      },
      timeTarget: 150,
      passScore: 600,
    },
    // Version B
    {
      id: 2,
      wishlistText:
        'I want a toy train and a teddy bear! Please wrap them in grass-colour, with stripes, and tie it with a a ribbon the colour of sand.',
      toys: [
        { id: 'train', parts: ['engine', 'car', 'wheels', 'chimney'] },
        { id: 'teddy', parts: ['body', 'hands', 'arms', 'legs'] },
      ],
      wrapRequirements: {
        wrapper: { color: 'green', pattern: 'striped' },
        ribbon: { color: 'yellow' },
      },
      timeTarget: 150,
      passScore: 600,
    },
    // Version C
    {
      id: 2,
      wishlistText:
        'I want two robots! Please wrap them in something the color of the sky and tie it with a red ribbon. I want a stripy wrapping.',
      toys: [
        { id: 'robot', parts: ['body', 'head', 'arms', 'legs', 'antenna'] },
        { id: 'robot', parts: ['body', 'head', 'arms', 'legs', 'antenna'] },
      ],
      wrapRequirements: {
        wrapper: { color: 'blue', pattern: 'striped' },
        ribbon: { color: 'red' },
      },
      timeTarget: 150,
      passScore: 600,
    },
  ],

  // LEVEL 3: three toys, vague wording that needs thought
  [
    // Version A
    {
      id: 3,
      wishlistText:
        "I'd like a doll, a toy car and a spinning top. My wrapper should be the color of a pine tree. I want a winter-themed wrapping design. My ribbon has to be bold and make Christmas colors with my wrapper.",
      toys: [
        { id: 'doll', parts: ['body', 'head', 'arms', 'legs', 'dress', 'hair'] },
        { id: 'car', parts: ['body', 'wheels', 'windows', 'bumper'] },
        { id: 'top', parts: ['base', 'point', 'handle', 'stripe'] },
      ],
      wrapRequirements: {
        wrapper: { color: 'green', pattern: 'polka-dot' },
        ribbon: { color: 'red' },
      },
      timeTarget: 210,
      passScore: 600,
    },
    // Version B
    {
      id: 3,
      wishlistText:
        "I'd like two teddy bears and two toy cars. My wrapper should be the color of the sky and have patterns of things that fall from the sky. I want a yellow ribbon.",
      toys: [
        { id: 'teddy', parts: ['body', 'hands', 'arms', 'legs'] },
        { id: 'teddy', parts: ['body', 'hands', 'arms', 'legs'] },
        { id: 'car', parts: ['body', 'wheels', 'windows', 'bumper'] },
        { id: 'car', parts: ['body', 'wheels', 'windows', 'bumper'] },
          ],
      wrapRequirements: {
        wrapper: { color: 'blue', pattern: 'snowflake' },
        ribbon: { color: 'yellow' },
      },
      timeTarget: 210,
      passScore: 600,
    },
    // Version C
    {
      id: 3,
      wishlistText:
        "I'd like a doll, a toy car and a spinning top. My wrapper should be a warm colour with polka dots. Not orange. My ribbon has to be the colour of snow. No yellow! I hate yellow.",
      toys: [
        { id: 'doll', parts: ['body', 'head', 'arms', 'legs', 'dress', 'hair'] },
        { id: 'car', parts: ['body', 'wheels', 'windows', 'bumper'] },
        { id: 'top', parts: ['base', 'point', 'handle', 'stripe'] },
      ],
      wrapRequirements: {
        wrapper: { color: 'red', pattern: 'polka-dot' },
        ribbon: { color: 'white' },
      },
      timeTarget: 210,
      passScore: 600,
    },
  ],
];

// Still exports a plain array of 3 level objects, same as before.
// map() runs pickRandom on each inner array and collects the winners.
export const levels = levelVariants.map(pickRandom);