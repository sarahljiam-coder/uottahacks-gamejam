export function playSoundEffect(source) {
  const sound = new Audio(source);
  sound.play().catch((error) => {
    console.error(`Unable to play sound effect "${source}".`, error);
  });
}
