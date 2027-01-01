// Deployed contract addresses on Ink Sepolia (Chain ID: 763373)
// Redeployed: 2027-01-01, Block: 69810652 (MAX_PER_WALLET = 3 enforced on-chain)

export const CONTRACTS = {
  token: "0x367B51eF61e61e2972cBacE138E9Bd8bdc7e4e9e" as const,
  nft: "0x6aA6D5AAf87Df7387CffeC5B326E8b4424031915" as const,
  forge: "0xAAAF2DAeE6a3a1c7e949550759B5ba9e0188f90E" as const,
} as const;

// ABIs (minimal interfaces for frontend interaction)
export const FRACKS_NFT_ABI = [
  {
    name: "mint",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [{ name: "quantity", type: "uint256" }],
    outputs: [],
  },
  {
    name: "totalSupply",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "uint256" }],
  },
  {
    name: "balanceOf",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "owner", type: "address" }],
    outputs: [{ type: "uint256" }],
  },
  {
    name: "getNFTsByOwner",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "owner", type: "address" }],
    outputs: [
      { name: "tokenIds", type: "uint256[]" },
      {
        name: "data",
        type: "tuple[]",
        components: [
          { name: "status", type: "uint8" },
          { name: "points", type: "uint256" },
          { name: "activatedAt", type: "uint256" },
          { name: "mintedAt", type: "uint256" },
        ],
      },
    ],
  },
  {
    name: "mintActive",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "bool" }],
  },
  {
    name: "tokenByIndex",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "index", type: "uint256" }],
    outputs: [{ type: "uint256" }],
  },
  {
    name: "ownerOf",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "tokenId", type: "uint256" }],
    outputs: [{ type: "address" }],
  },
  {
    name: "getNFTData",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "tokenId", type: "uint256" }],
    outputs: [
      {
        name: "",
        type: "tuple",
        components: [
          { name: "status", type: "uint8" },
          { name: "points", type: "uint256" },
          { name: "activatedAt", type: "uint256" },
          { name: "mintedAt", type: "uint256" },
        ],
      },
    ],
  },
] as const;

export const FRACKS_TOKEN_ABI = [
  {
    name: "balanceOf",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "account", type: "address" }],
    outputs: [{ type: "uint256" }],
  },
  {
    name: "approve",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      { name: "spender", type: "address" },
      { name: "amount", type: "uint256" },
    ],
    outputs: [{ type: "bool" }],
  },
  {
    name: "allowance",
    type: "function",
    stateMutability: "view",
    inputs: [
      { name: "owner", type: "address" },
      { name: "spender", type: "address" },
    ],
    outputs: [{ type: "uint256" }],
  },
  {
    name: "totalSupply",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "uint256" }],
  },
] as const;

export const FRACKS_FORGE_ABI = [
  {
    name: "activate",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [{ name: "tokenId", type: "uint256" }],
    outputs: [],
  },
  {
    name: "claimPoints",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [{ name: "tokenId", type: "uint256" }],
    outputs: [],
  },
  {
    name: "batchClaimPoints",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [{ name: "tokenIds", type: "uint256[]" }],
    outputs: [],
  },
  {
    name: "pendingPoints",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "tokenId", type: "uint256" }],
    outputs: [{ type: "uint256" }],
  },
  {
    name: "pointsPerDay",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "uint256" }],
  },
  {
    name: "lastClaimTime",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "tokenId", type: "uint256" }],
    outputs: [{ type: "uint256" }],
  },
  {
    name: "ACTIVATION_COST",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "uint256" }],
  },
  {
    name: "getStats",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [
      { name: "_totalActivations", type: "uint256" },
      { name: "_totalTokensBurned", type: "uint256" },
      { name: "_totalPointsDistributed", type: "uint256" },
      { name: "_pointsPerDay", type: "uint256" },
      { name: "_pointsActive", type: "bool" },
    ],
  },
] as const;
