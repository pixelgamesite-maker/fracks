// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script, console} from "forge-std/Script.sol";
import {FracksToken} from "../src/FracksToken.sol";
import {FracksNFT} from "../src/FracksNFT.sol";
import {FracksForge} from "../src/FracksForge.sol";

/**
 * @title Deploy
 * @notice Deploy all Fracks contracts to Ink Sepolia
 *
 * Usage:
 *   cd contracts
 *   source .env
 *   forge script script/Deploy.s.sol:Deploy --rpc-url $INK_SEPOLIA_RPC_URL --broadcast --verify -vvvv
 */
contract Deploy is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        address deployer = vm.addr(deployerPrivateKey);

        console.log("Deploying with address:", deployer);
        console.log("Deployer balance:", deployer.balance);

        vm.startBroadcast(deployerPrivateKey);

        // 1. Deploy Token
        FracksToken token = new FracksToken();
        console.log("FracksToken deployed at:", address(token));

        // 2. Deploy NFT
        FracksNFT nft = new FracksNFT();
        console.log("FracksNFT deployed at:", address(nft));

        // 3. Deploy Forge
        FracksForge forge = new FracksForge();
        console.log("FracksForge deployed at:", address(forge));

        // 4. Wire up contracts
        // Token <-> NFT
        token.setNFTContract(address(nft));
        nft.setTokenContract(address(token));

        // Token <-> Forge
        token.setForgeContract(address(forge));

        // NFT <-> Forge
        nft.setForgeContract(address(forge));
        forge.setContracts(address(nft), address(token));

        // 5. Initialize token distribution
        // For testnet, deployer acts as both LP and treasury
        token.initialize(deployer, deployer);

        // 6. Enable minting
        nft.setMintActive(true);

        // 7. Enable points
        forge.setPointsActive(true);

        vm.stopBroadcast();

        // Log summary
        console.log("\n=== DEPLOYMENT COMPLETE ===");
        console.log("FracksToken:", address(token));
        console.log("FracksNFT:", address(nft));
        console.log("FracksForge:", address(forge));
        console.log("Mint active: true");
        console.log("Points active: true");
        console.log("===========================\n");
    }
}
