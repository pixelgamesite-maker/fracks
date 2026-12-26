// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC20} from "lib/openzeppelin-contracts/contracts/token/ERC20/ERC20.sol";
import {ERC20Burnable} from "lib/openzeppelin-contracts/contracts/token/ERC20/extensions/ERC20Burnable.sol";
import {Ownable} from "lib/openzeppelin-contracts/contracts/access/Ownable.sol";

/**
 * @title FracksToken ($FRACKS)
 * @notice ERC-20 token for the Fracks NFT ecosystem
 * @dev 1,000,000 total supply. 888,000 distributed via NFT mints (1,000 per NFT).
 *      112,000 split between LP and treasury.
 *
 *      Key mechanic: If an unactivated NFT holder's token balance drops below 1,000,
 *      the linked NFT contract can burn their NFT. The Forge contract burns tokens
 *      to activate NFTs.
 */
contract FracksToken is ERC20, ERC20Burnable, Ownable {
    uint256 public constant MAX_SUPPLY = 1_000_000 * 1e18;
    uint256 public constant TOKENS_PER_NFT = 1_000 * 1e18;
    uint256 public constant MINTER_ALLOCATION = 888_000 * 1e18;
    uint256 public constant LP_ALLOCATION = 56_000 * 1e18;
    uint256 public constant TREASURY_ALLOCATION = 56_000 * 1e18;

    address public nftContract;
    address public forgeContract;
    address public lpWallet;
    address public treasuryWallet;

    uint256 public mintedAllocation;

    bool public initialized;

    // Addresses exempt from transfer hooks (NFT contract, Forge, LP, treasury)
    mapping(address => bool) public exempt;

    event NFTContractSet(address indexed nftContract);
    event ForgeContractSet(address indexed forgeContract);
    event TokensMintedForNFT(address indexed to, uint256 amount);

    error AlreadyInitialized();
    error NotNFTContract();
    error NotForgeContract();
    error MinterAllocationExceeded();
    error ZeroAddress();

    constructor() ERC20("Fracks", "FRACKS") Ownable(msg.sender) {}

    /**
     * @notice Initialize token distribution. Can only be called once.
     * @param _lpWallet Address for LP allocation
     * @param _treasuryWallet Address for treasury allocation
     */
    function initialize(address _lpWallet, address _treasuryWallet) external onlyOwner {
        if (initialized) revert AlreadyInitialized();
        if (_lpWallet == address(0) || _treasuryWallet == address(0)) revert ZeroAddress();

        initialized = true;
        lpWallet = _lpWallet;
        treasuryWallet = _treasuryWallet;

        // Mint LP and treasury allocations
        _mint(_lpWallet, LP_ALLOCATION);
        _mint(_treasuryWallet, TREASURY_ALLOCATION);

        // Mark as exempt from transfer hooks
        exempt[_lpWallet] = true;
        exempt[_treasuryWallet] = true;
    }

    /**
     * @notice Set the NFT contract address
     */
    function setNFTContract(address _nftContract) external onlyOwner {
        if (_nftContract == address(0)) revert ZeroAddress();
        nftContract = _nftContract;
        exempt[_nftContract] = true;
        emit NFTContractSet(_nftContract);
    }

    /**
     * @notice Set the Forge contract address
     */
    function setForgeContract(address _forgeContract) external onlyOwner {
        if (_forgeContract == address(0)) revert ZeroAddress();
        forgeContract = _forgeContract;
        exempt[_forgeContract] = true;
        emit ForgeContractSet(_forgeContract);
    }

    /**
     * @notice Mint tokens for an NFT holder (called by NFT contract on mint)
     * @param to Address to receive tokens
     * @param amount Amount of tokens to mint
     */
    function mintForNFT(address to, uint256 amount) external {
        if (msg.sender != nftContract) revert NotNFTContract();
        if (mintedAllocation + amount > MINTER_ALLOCATION) revert MinterAllocationExceeded();

        mintedAllocation += amount;
        _mint(to, amount);
        emit TokensMintedForNFT(to, amount);
    }

    /**
     * @notice Override transfer to notify NFT contract when non-exempt holders
     *         transfer tokens (potential NFT burn trigger)
     */
    function _update(address from, address to, uint256 value) internal override {
        super._update(from, to, value);

        // After transfer, check if sender's balance dropped below threshold
        // Skip for mints (from == 0), exempt addresses, and zero-value transfers
        if (
            from != address(0) &&
            to != address(0) &&
            !exempt[from] &&
            nftContract != address(0) &&
            value > 0
        ) {
            uint256 newBalance = balanceOf(from);
            if (newBalance < TOKENS_PER_NFT) {
                // Notify NFT contract to check and potentially burn the NFT
                IFracksNFT(nftContract).onTokenBalanceDropped(from);
            }
        }
    }

    /**
     * @notice Set an address as exempt from transfer hooks
     */
    function setExempt(address account, bool status) external onlyOwner {
        exempt[account] = status;
    }
}

interface IFracksNFT {
    function onTokenBalanceDropped(address holder) external;
}
