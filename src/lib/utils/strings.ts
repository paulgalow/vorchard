function createUuid() {
  return crypto.randomUUID();
}

function createRandomIndex(max = 24) {
  for (;;) {
    const arr = new Uint8Array(1);
    const num = crypto.getRandomValues(arr)[0];

    if (num <= max) return num;
  }
}

const CHARACTER_CLASSES = [
  { characters: "ABCDEFGHIJKLMNOPQRSTUVWXYZ", regex: /[A-Z]/, minCount: 1 },
  { characters: "abcdefghijklmnopqrstuvwxyz", regex: /[a-z]/, minCount: 2 },
  { characters: "0123456789", regex: /[0-9]/, minCount: 2 }
];

const UNDERSCORE_CLASS = { characters: "_", regex: /_/, minCount: 1 };

function createEapIdentity(username: string) {
  return `${username}.${createRandomString(25, false)}`;
}

function createEapPassword() {
  return createRandomString(50, true);
}

function createRandomString(length: number, withUnderscore: boolean) {
  // A class is satisfied when it occurs more than `minCount` times
  // See: https://wiki.pbi.online/passwortrichtlinie/
  const classes = withUnderscore ? [...CHARACTER_CLASSES, UNDERSCORE_CLASS] : CHARACTER_CLASSES;
  const characters = classes.map((characterClass) => characterClass.characters).join("");

  for (;;) {
    const result = Array.from(
      { length },
      () => characters[createRandomIndex(characters.length - 1)]
    );

    const hasAllClasses = classes.every(
      ({ regex, minCount }) => result.filter((e) => e.match(regex)).length > minCount
    );

    if (hasAllClasses) return result.join("");
  }
}

export { createUuid, createEapIdentity, createEapPassword };
