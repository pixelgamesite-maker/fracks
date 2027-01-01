// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Ownable} from "lib/openzeppelin-contracts/contracts/access/Ownable.sol";
import {IERC20} from "lib/openzeppelin-contracts/contracts/token/ERC20/IERC20.sol";

/**
 * @title FracksForge
 * @notice The Forge: burn 1,000 $FRACKS tokens to activate your NFT and start earning points.
 * @dev Handles:
 *      - Token burning for NFT activation
 *      - Points distribution to activated NFTs
 *      - Leaderboard tracking
 */
contract FracksForge is Ownable {
    uint256 public constant ACTIVATION_COST = 1_000 * 1e18;

    address public nftContract;
    address public tokenContract;

    // Points distribution
    uint256 public pointsPerDay = 10; // Base points per day for activated NFTs
    bool public pointsActive;

    // Track last claim time per NFT
    mapping(uint256 => uint256) public lastClaimTime;

    // Leaderboard: top NFTs by points
    uint256[] public leaderboardIds;
    uint256 public leaderboardSize = 100;

    // Stats
    uint256 public totalActivations;
    uint256 public totalTokensBurned;
    uint256 public totalPointsDistributed;

    event Activated(uint256 indexed tokenId, address indexed owner, uint256 tokensBurned);
    event PointsClaimed(uint256 indexed tokenId, address indexed owner, uint256 points);
    event PointsRateUpdated(uint256 newRate);

    error NotNFTOwner();
    error NFTNotUnactivated();
    error NFTNotActivated();
    error InsufficientTokenBalance();
    error PointsNotActive();
    error ZeroAddress();
    error NothingToClaim();

    constructor() Ownable(msg.sender) {}

    // =========================================================================
    // Admin
    // =========================================================================

    function setContracts(address _nftContract, address _tokenContract) external onlyOwner {
        if (_nftContract == address(0) || _tokenContract == address(0)) revert ZeroAddress();
        nftContract = _nftContract;
        tokenContract = _tokenContract;
    }

    function setPointsPerDay(uint256 _pointsPerDay) external onlyOwner {
        pointsPerDay = _pointsPerDay;
        emit PointsRateUpdated(_pointsPerDay);
    }

    function setPointsActive(bool _active) external onlyOwner {
        pointsActive = _active;
    }

    // =========================================================================
    // Activation
    // =========================================================================

    /**
     * @notice Burn 1,000 $FRACKS tokens to activate your NFT.
     * @param tokenId The NFT ID to activate
     */
    function activate(uint256 tokenId) external {
        IFracksNFT nft = IFracksNFT(nftContract);
        IERC20 token = IERC20(tokenContract);

        // Verify ownership
        if (nft.ownerOf(tokenId) != msg.sender) revert NotNFTOwner();

        // Verify NFT is unactivated
        if (uint8(nft.getStatus(tokenId)) != 0) revert NFTNotUnactivated(); // 0 = UNACTIVATED

        // Verify token balance
        if (token.balanceOf(msg.sender) < ACTIVATION_COST) revert InsufficientTokenBalance();

        // Burn the tokens (requires prior approval from user)
        IFracksTokenBurnable(tokenContract).burnFrom(msg.sender, ACTIVATION_COST);

        // Activate the NFT
        nft.activate(tokenId);

        // Set initial claim time
        lastClaimTime[tokenId] = block.timestamp;

        // Update stats
        totalActivations++;
        totalTokensBurned += ACTIVATION_COST;

        emit Activated(tokenId, msg.sender, ACTIVATION_COST);
    }

    /**
     * @notice Activate multiple NFTs in a single transaction.
     */
    function batchActivate(uint256[] calldata tokenIds) external {
        IFracksNFT nft = IFracksNFT(nftContract);
        IERC20 token = IERC20(tokenContract);

        uint256 totalCost = ACTIVATION_COST * tokenIds.length;
        if (token.balanceOf(msg.sender) < totalCost) revert InsufficientTokenBalance();

        // Burn all tokens at once
        IFracksTokenBurnable(tokenContract).burnFrom(msg.sender, totalCost);

        for (uint256 i = 0; i < tokenIds.length; i++) {
            uint256 tokenId = tokenIds[i];
            if (nft.ownerOf(tokenId) != msg.sender) revert NotNFTOwner();
            if (uint8(nft.getStatus(tokenId)) != 0) revert NFTNotUnactivated();

            nft.activate(tokenId);
            lastClaimTime[tokenId] = block.timestamp;
            totalActivations++;

            emit Activated(tokenId, msg.sender, ACTIVATION_COST);
        }

        totalTokensBurned += totalCost;
    }

    // =========================================================================
    // Points
    // =========================================================================

    /**
     * @notice Calculate pending points for an activated NFT.
     */
    function pendingPoints(uint256 tokenId) public view returns (uint256) {
        if (lastClaimTime[tokenId] == 0) return 0;

        uint256 elapsed = block.timestamp - lastClaimTime[tokenId];
        return (elapsed * pointsPerDay) / 1 days;
    }

    /**
     * @notice Claim accumulated points for an activated NFT.
     * @param tokenId The NFT ID to claim points for
     */
    function claimPoints(uint256 tokenId) external {
        if (!pointsActive) revert PointsNotActive();

        IFracksNFT nft = IFracksNFT(nftContract);

        // Verify ownership
        if (nft.ownerOf(tokenId) != msg.sender) revert NotNFTOwner();

        // Verify NFT is activated
        if (uint8(nft.getStatus(tokenId)) != 1) revert NFTNotActivated(); // 1 = ACTIVATED

        uint256 points = pendingPoints(tokenId);
        if (points == 0) revert NothingToClaim();

        // Reset claim timer
        lastClaimTime[tokenId] = block.timestamp;

        // Add points to NFT
        nft.addPoints(tokenId, points);

        totalPointsDistributed += points;

        emit PointsClaimed(tokenId, msg.sender, points);
    }

    /**
     * @notice Batch claim points for multiple NFTs.
     * @param tokenIds Array of NFT IDs to claim points for
     */
    function batchClaimPoints(uint256[] calldata tokenIds) external {
        if (!pointsActive) revert PointsNotActive();

        IFracksNFT nft = IFracksNFT(nftContract);

        for (uint256 i = 0; i < tokenIds.length; i++) {
            uint256 tokenId = tokenIds[i];

            if (nft.ownerOf(tokenId) != msg.sender) continue;
            if (uint8(nft.getStatus(tokenId)) != 1) continue;

            uint256 points = pendingPoints(tokenId);
            if (points == 0) continue;

            lastClaimTime[tokenId] = block.timestamp;
            nft.addPoints(tokenId, points);
            totalPointsDistributed += points;

            emit PointsClaimed(tokenId, msg.sender, points);
        }
    }

    /**
     * @notice Admin: manually distribute bonus points to an NFT (airdrops, events, etc.)
     */
    function distributePoints(uint256 tokenId, uint256 points) external onlyOwner {
        IFracksNFT nft = IFracksNFT(nftContract);
        if (uint8(nft.getStatus(tokenId)) != 1) revert NFTNotActivated();

        nft.addPoints(tokenId, points);
        totalPointsDistributed += points;

        emit PointsClaimed(tokenId, address(0), points);
    }

    // =========================================================================
    // View Functions
    // =========================================================================

    function getStats()
        external
        view
        returns (
            uint256 _totalActivations,
            uint256 _totalTokensBurned,
            uint256 _totalPointsDistributed,
            uint256 _pointsPerDay,
            bool _pointsActive
        )
    {
        return (
            totalActivations,
            totalTokensBurned,
            totalPointsDistributed,
            pointsPerDay,
            pointsActive
        );
    }
}

interface IFracksNFT {
    enum NFTStatus { UNACTIVATED, ACTIVATED, RETIRED }

    function ownerOf(uint256 tokenId) external view returns (address);
    function getStatus(uint256 tokenId) external view returns (NFTStatus);
    function activate(uint256 tokenId) external;
    function addPoints(uint256 tokenId, uint256 points) external;
}

interface IFracksTokenBurnable {
    function burnFrom(address account, uint256 amount) external;
}
