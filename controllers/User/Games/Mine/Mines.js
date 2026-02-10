const _ = require("underscore");
const crypto = require("crypto");

function generateHmac(seed, update) {
  return crypto
    .createHmac("sha256", update)
    .update(seed)
    .digest("hex");
}

function saltWithClientSeed(seed, update) {
  return crypto
    .createHmac("sha512", seed)
    .update(update)
    .digest("hex");
}

//Takes in a groupSize (like the number of cards in a deck) and
//a hash generated from the module that calls this function.
function buildGroup(groupSize, hash) {
  let randomNumbers = [];
  let shuffleNonce = 0;

  do {
    const newHash = generateHmac(hash, shuffleNonce.toString());

    const tempArr = seedToBytes(newHash);
    const randomArr = randomNumbers.concat(
      bytesToNumbers(tempArr, groupSize, newHash.length * 4)
    );
    randomNumbers = randomArr;
    shuffleNonce += 1;
  } while (randomNumbers.length < groupSize);

  if (randomNumbers.length > groupSize) {
    randomNumbers = randomNumbers.slice(0, groupSize);
  }

  const shuffled = shuffleGroup(randomNumbers, groupSize);
  return shuffled;
}

//Expects a SHA256 or SHA512 hash as the seed.
function seedToBytes(hash) {
  const chunkierBoy = _.chunk(hash.split(""), 2).map(bytePair => {
    const twoBytes = bytePair.join("");
    return parseInt(twoBytes, 16);
  });
  return chunkierBoy;
}

//Expects an array of bytes from seedToBytes function and either 256 or 512
//for the hashLength (character length of either SHA256 or SHA512 hash).
function bytesToNumbers(byteArr, groupSize, hashLength) {
  const chunkyBoy = _.chunk(byteArr, 4).map(numArr => {
    const numA = numArr[0] / Math.pow(hashLength, 1);
    const numB = numArr[1] / Math.pow(hashLength, 2);
    const numC = numArr[2] / Math.pow(hashLength, 3);
    const numD = numArr[3] / Math.pow(hashLength, 4);
    return numA + numB + numC + numD;
  });
  return chunkyBoy;
}

//Utilizes the Fisher-Yates-Durstenfeld shuffle algorithm, but we generate
//a random number using the functions above instead of something like
//Math.rand(). This ensures provably fair.
function shuffleGroup(randomNumbers, groupSize) {
  const shuffledNumbers = _.range(groupSize);

  let randIndex = 0;
  for (let i = groupSize - 1; i > 0; i--) {
    const j = Math.floor(randomNumbers[randIndex] * (i + 1));

    const tmp = shuffledNumbers[j];
    shuffledNumbers[j] = shuffledNumbers[i];
    shuffledNumbers[i] = tmp;
    randIndex += 1;
  }
  return shuffledNumbers;
}

function setOrderedGroup(minesCount, shuffledGroup) {
  const orderedGroup = [];

  if (minesCount < 1) {
    minesCount = 1;
  }

  if (minesCount > 24) {
    minesCount = 24;
  }

  shuffledGroup.map((card, i) => {
    if (i < minesCount) {
      orderedGroup[i] = card;
    }

    // if (i >= minesCount) {
    //   orderedGroup[card] = "diamond";
    // }
  });

  return orderedGroup.sort();
}

function randomString(length) {
  const availableChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let randomString = '';
  for (let i = 0; i < length; i++) {
    randomString += availableChars[Math.floor(Math.random() * availableChars.length)];
  }
  return randomString;
}

exports.verifyCrash = (user_game_select, gameLogCount) => {

  const revealedSeed = crypto.randomBytes(256).toString('hex'); /*YOUR SERVER SEED*/
  const clientSeed = randomString(32); /*YOUR CLIENT SEED*/
  const gameNonce = gameLogCount; /*YOUR GAME'S NONCE*/
  const noncedSeed = `${clientSeed} - ${gameNonce}`;

  const hash = saltWithClientSeed(revealedSeed, noncedSeed);
  const shuffledGroup = buildGroup(25, hash);
  return setOrderedGroup(user_game_select, shuffledGroup);
}
