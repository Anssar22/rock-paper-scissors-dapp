import { ethers } from "https://cdnjs.cloudflare.com/ajax/libs/ethers/6.7.0/ethers.min.js";

const contractAddress = "0xd6dAD948Efb9aB482CdBDb5e9DE4F79d86A18736";

const ABI = [
  {
    "inputs": [],
    "stateMutability": "nonpayable",
    "type": "constructor"
  },
  {
    "inputs": [],
    "name": "BetMustBeGreaterThanZero",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "InsufficientContractBalance",
    "type": "error"
  },
  {
    "inputs": [],
    "name": "NotAnOwner",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "enum RockPaperScissors.Choice",
        "name": "_playerChoice",
        "type": "uint8"
      }
    ],
    "name": "play",
    "outputs": [],
    "stateMutability": "payable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "TransferFailed",
    "type": "error"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "player",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "enum RockPaperScissors.Choice",
        "name": "playerChoice",
        "type": "uint8"
      },
      {
        "indexed": false,
        "internalType": "enum RockPaperScissors.Choice",
        "name": "computerChoice",
        "type": "uint8"
      },
      {
        "indexed": false,
        "internalType": "string",
        "name": "result",
        "type": "string"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "payout",
        "type": "uint256"
      }
    ],
    "name": "GamePlayed",
    "type": "event"
  },
  {
    "inputs": [],
    "name": "withdraw",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "stateMutability": "payable",
    "type": "receive"
  },
  {
    "inputs": [],
    "name": "getContractBalance",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "owner",
    "outputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  }
];

let provider;
let signer;
let contract;
let selectedChoice = null;

function choiceToText(choice) {
  const value = Number(choice);
  if (value === 0) return "Rock";
  if (value === 1) return "Scissors";
  if (value === 2) return "Paper";
  return "Unknown";
}

function showError(error, fallbackText) {
  console.error(error);

  if (error?.shortMessage) {
    alert(error.shortMessage);
  } else if (error?.reason) {
    alert(error.reason);
  } else if (error?.message) {
    alert(error.message);
  } else {
    alert(fallbackText);
  }
}

function setStatus(text, visible = true) {
  const statusBox = document.getElementById("statusBox");
  if (!statusBox) return;

  statusBox.innerText = text;
  statusBox.classList.toggle("hidden", !visible);
}

function playTone(frequency, duration) {
  try {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    gainNode.gain.setValueAtTime(0.08, audioContext.currentTime);
    oscillator.start();

    setTimeout(() => {
      oscillator.stop();
      audioContext.close();
    }, duration);
  } catch (_) {
  }
}

function playWinSound() {
  playTone(700, 120);
  setTimeout(() => playTone(900, 140), 120);
}

function playLoseSound() {
  playTone(260, 180);
}

function playDrawSound() {
  playTone(500, 150);
}

function getStats() {
  return JSON.parse(localStorage.getItem("rpsStats") || '{"wins":0,"losses":0,"draws":0}');
}

function saveStats(stats) {
  localStorage.setItem("rpsStats", JSON.stringify(stats));
}

function renderStats() {
  const stats = getStats();
  document.getElementById("winsCount").innerText = stats.wins;
  document.getElementById("lossesCount").innerText = stats.losses;
  document.getElementById("drawsCount").innerText = stats.draws;
}

function updateStats(resultText) {
  const stats = getStats();
  const normalized = String(resultText).toLowerCase();

  if (normalized.includes("win")) {
    stats.wins += 1;
    playWinSound();
  } else if (normalized.includes("lose")) {
    stats.losses += 1;
    playLoseSound();
  } else if (normalized.includes("draw")) {
    stats.draws += 1;
    playDrawSound();
  }

  saveStats(stats);
  renderStats();
}

function setResultStyle(resultText) {
  const resultCard = document.getElementById("resultCard");
  resultCard.classList.remove("win", "lose", "draw");

  const normalized = String(resultText).toLowerCase();

  if (normalized.includes("win")) {
    resultCard.classList.add("win");
  } else if (normalized.includes("lose")) {
    resultCard.classList.add("lose");
  } else if (normalized.includes("draw")) {
    resultCard.classList.add("draw");
  }
}

function setActiveChoice(choice) {
  selectedChoice = choice;

  document.getElementById("rock").classList.toggle("active", choice === 0);
  document.getElementById("scissors").classList.toggle("active", choice === 1);
  document.getElementById("paper").classList.toggle("active", choice === 2);
}

async function init() {
  try {
    if (!window.ethereum) {
      alert("MetaMask is not installed");
      return;
    }

    provider = new ethers.BrowserProvider(window.ethereum);
    await provider.send("eth_requestAccounts", []);

    signer = await provider.getSigner();
    contract = new ethers.Contract(contractAddress, ABI, signer);

    const address = await signer.getAddress();
    document.getElementById("walletAddress").innerText = address;

    const savedResult = localStorage.getItem("lastGameResult");
    if (savedResult) {
      document.getElementById("result").innerText = savedResult;
      setResultStyle(savedResult);
    }

    renderStats();
    console.log("Wallet:", address);
  } catch (error) {
    showError(error, "Wallet connection error");
  }
}

async function play(choice) {
  try {
    setActiveChoice(choice);
    setStatus("Waiting for transaction confirmation...", true);

    const amount = ethers.parseEther("0.0001");

    await contract.play.staticCall(choice, { value: amount });

    setStatus("Transaction sent. Waiting for blockchain confirmation...", true);

    const tx = await contract.play(choice, { value: amount });
    const receipt = await tx.wait();

    let gameResultText = "Transaction success, but event not found";

    for (const log of receipt.logs) {
      if (!log.address || log.address.toLowerCase() !== contractAddress.toLowerCase()) {
        continue;
      }

      try {
        const parsedLog = contract.interface.parseLog(log);

        if (parsedLog && parsedLog.name === "GamePlayed") {
          const player = parsedLog.args.player;
          const playerChoice = choiceToText(parsedLog.args.playerChoice);
          const computerChoice = choiceToText(parsedLog.args.computerChoice);
          const result = parsedLog.args.result;
          const payout = ethers.formatEther(parsedLog.args.payout);

          gameResultText =
`Player: ${player}
Your choice: ${playerChoice}
Computer choice: ${computerChoice}
Result: ${result}
Payout: ${payout} BNB`;

          break;
        }
      } catch (_) {
      }
    }

    localStorage.setItem("lastGameResult", gameResultText);
    document.getElementById("result").innerText = gameResultText;
    setResultStyle(gameResultText);
    updateStats(gameResultText);

    setStatus("Transaction confirmed successfully!", true);
    setTimeout(() => setStatus("", false), 1800);
  } catch (error) {
    setStatus("", false);
    showError(error, "Transaction failed");
  }
}

async function getGamePlayed() {
  const savedResult = localStorage.getItem("lastGameResult");

  if (savedResult) {
    document.getElementById("result").innerText = savedResult;
    setResultStyle(savedResult);
  } else {
    document.getElementById("result").innerText = "No saved result yet. Play first.";
    setResultStyle("");
  }
}

function resetStats() {
  localStorage.removeItem("rpsStats");
  renderStats();
}

async function startApp() {
  await init();

  document.getElementById("rock").addEventListener("click", () => play(0));
  document.getElementById("scissors").addEventListener("click", () => play(1));
  document.getElementById("paper").addEventListener("click", () => play(2));
  document.getElementById("getGamePlayed").addEventListener("click", getGamePlayed);
  document.getElementById("resetStats").addEventListener("click", resetStats);
}

startApp().catch(console.error);