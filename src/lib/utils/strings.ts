interface PasswordOptions {
  length?: number;
  withUppercase?: boolean;
  withLowercase?: boolean;
  withDigit?: boolean;
  withUnderscore?: boolean;
}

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

function createAuthName(username: string, length = 25) {
  return `${username}.${createPassword({
    length,
    withUnderscore: false
  })}`;
}

function createPassword({
  length = 50,
  withUppercase = true,
  withLowercase = true,
  withDigit = true,
  withUnderscore = true
}: PasswordOptions) {
  // A class is satisfied when it occurs more than `minCount` times
  // See: https://wiki.pbi.online/passwortrichtlinie/
  const classes = [
    {
      enabled: withUppercase,
      characters: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
      regex: /[A-Z]/,
      minCount: 1
    },
    {
      enabled: withLowercase,
      characters: "abcdefghijklmnopqrstuvwxyz",
      regex: /[a-z]/,
      minCount: 2
    },
    { enabled: withDigit, characters: "0123456789", regex: /[0-9]/, minCount: 2 },
    { enabled: withUnderscore, characters: "_", regex: /_/, minCount: 1 }
  ].filter((characterClass) => characterClass.enabled);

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

export { createUuid, createAuthName, createPassword };
