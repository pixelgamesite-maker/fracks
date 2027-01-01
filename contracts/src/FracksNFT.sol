// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC721} from "lib/openzeppelin-contracts/contracts/token/ERC721/ERC721.sol";
import {ERC721Enumerable} from "lib/openzeppelin-contracts/contracts/token/ERC721/extensions/ERC721Enumerable.sol";
import {Ownable} from "lib/openzeppelin-contracts/contracts/access/Ownable.sol";
import {Strings} from "lib/openzeppelin-contracts/contracts/utils/Strings.sol";

/**
 * @title FracksNFT
 * @notice NFT collection linked to $FRACKS tokens (unlimited on testnet, 888 on mainnet)
 * @dev Each NFT has three lifecycle states:
 *      - UNACTIVATED: Freshly minted, holder has 1,000 $FRACKS tokens
 *      - ACTIVATED: Holder burned 1,000 tokens via the Forge, earning points
 *      - RETIRED: NFT was burned (holder sold their tokens)
 *
 *      Selling an unactivated NFT transfers NFT + tokens together.
 *      Selling tokens below 1,000 threshold burns the unactivated NFT.
 *      Selling an activated NFT transfers activation status + points.
 */
contract FracksNFT is ERC721, ERC721Enumerable, Ownable {
    using Strings for uint256;

    enum NFTStatus {
        UNACTIVATED,
        ACTIVATED,
        RETIRED
    }

    struct NFTData {
        NFTStatus status;
        uint256 points;
        uint256 activatedAt;
        uint256 mintedAt;
    }

    uint256 public constant MAX_SUPPLY = type(uint256).max; // Unlimited for testnet (888 on mainnet)
    uint256 public constant MAX_PER_WALLET = 3; // 3 per wallet on testnet and mainnet
    uint256 public constant TOKENS_PER_NFT = 1_000 * 1e18;

    address public tokenContract;
    address public forgeContract;
    string public baseURI;

    uint256 private _nextTokenId = 1;
    bool public mintActive;

    // NFT ID => data
    mapping(uint256 => NFTData) public nftData;

    // Owner => total mints (never decreases, prevents race condition)
    mapping(address => uint256) public mintCount;

    // Owner => list of their NFT IDs (for quick lookup)
    mapping(address => uint256[]) private _ownedTokensList;

    event Minted(address indexed to, uint256 indexed tokenId);
    event Activated(uint256 indexed tokenId, address indexed owner);
    event NFTBurned(uint256 indexed tokenId, address indexed owner, string reason);
    event PointsAdded(uint256 indexed tokenId, uint256 points);

    error MaxSupplyReached();
    error MaxPerWalletReached();
    error MintNotActive();
    error NotTokenContract();
    error NotForgeContract();
    error NotAuthorized();
    error NFTNotUnactivated(uint256 tokenId);
    error NFTNotActivated(uint256 tokenId);
    error ZeroAddress();

    constructor() ERC721("Fracks", "FRACKS") Ownable(msg.sender) {}

    // =========================================================================
    // Admin
    // =========================================================================

    function setTokenContract(address _tokenContract) external onlyOwner {
        if (_tokenContract == address(0)) revert ZeroAddress();
        tokenContract = _tokenContract;
    }

    function setForgeContract(address _forgeContract) external onlyOwner {
        if (_forgeContract == address(0)) revert ZeroAddress();
        forgeContract = _forgeContract;
    }

    function setBaseURI(string calldata _baseURI) external onlyOwner {
        baseURI = _baseURI;
    }

    function setMintActive(bool _active) external onlyOwner {
        mintActive = _active;
    }

    // =========================================================================
    // Minting
    // =========================================================================

    /**
     * @notice Mint NFTs. Each mint also distributes 1,000 $FRACKS tokens.
     * @param quantity Number of NFTs to mint (1-5)
     */
    function mint(uint256 quantity) external {
        if (!mintActive) revert MintNotActive();
        if (_nextTokenId + quantity - 1 > MAX_SUPPLY) revert MaxSupplyReached();
        if (mintCount[msg.sender] + quantity > MAX_PER_WALLET) revert MaxPerWalletReached();

        mintCount[msg.sender] += quantity;

        for (uint256 i = 0; i < quantity; i++) {
            uint256 tokenId = _nextTokenId++;

            _safeMint(msg.sender, tokenId);

            nftData[tokenId] = NFTData({
                status: NFTStatus.UNACTIVATED,
                points: 0,
                activatedAt: 0,
                mintedAt: block.timestamp
            });

            emit Minted(msg.sender, tokenId);
        }

        // Mint tokens to the minter (1,000 per NFT)
        if (tokenContract != address(0)) {
            IFracksToken(tokenContract).mintForNFT(
                msg.sender,
                quantity * TOKENS_PER_NFT
            );
        }
    }

    // =========================================================================
    // Token Balance Hook
    // =========================================================================

    /**
     * @notice Called by the token contract when a holder's balance drops below 1,000.
     *         Burns any UNACTIVATED NFTs owned by that holder.
     *         Activated NFTs are not affected.
     */
    function onTokenBalanceDropped(address holder) external {
        if (msg.sender != tokenContract) revert NotTokenContract();

        uint256 balance = balanceOf(holder);
        if (balance == 0) return;

        // Check each NFT owned by this holder
        // Iterate backwards to handle removals safely
        for (uint256 i = balance; i > 0; i--) {
            uint256 tokenId = tokenOfOwnerByIndex(holder, i - 1);

            if (nftData[tokenId].status == NFTStatus.UNACTIVATED) {
                // Burn the unactivated NFT
                nftData[tokenId].status = NFTStatus.RETIRED;
                _burn(tokenId);
                emit NFTBurned(tokenId, holder, "token_balance_dropped");
            }
        }
    }

    // =========================================================================
    // Forge Integration
    // =========================================================================

    /**
     * @notice Called by the Forge contract to mark an NFT as activated.
     */
    function activate(uint256 tokenId) external {
        if (msg.sender != forgeContract) revert NotForgeContract();
        if (nftData[tokenId].status != NFTStatus.UNACTIVATED) {
            revert NFTNotUnactivated(tokenId);
        }

        nftData[tokenId].status = NFTStatus.ACTIVATED;
        nftData[tokenId].activatedAt = block.timestamp;

        emit Activated(tokenId, ownerOf(tokenId));
    }

    /**
     * @notice Called by the Forge contract to add points to an activated NFT.
     */
    function addPoints(uint256 tokenId, uint256 points) external {
        if (msg.sender != forgeContract) revert NotForgeContract();
        if (nftData[tokenId].status != NFTStatus.ACTIVATED) {
            revert NFTNotActivated(tokenId);
        }

        nftData[tokenId].points += points;
        emit PointsAdded(tokenId, points);
    }

    // =========================================================================
    // View Functions
    // =========================================================================

    function getStatus(uint256 tokenId) external view returns (NFTStatus) {
        return nftData[tokenId].status;
    }

    function getPoints(uint256 tokenId) external view returns (uint256) {
        return nftData[tokenId].points;
    }

    function getNFTData(uint256 tokenId) external view returns (NFTData memory) {
        return nftData[tokenId];
    }

    /**
     * @notice Get all NFT IDs and their data for a given owner.
     */
    function getNFTsByOwner(address owner)
        external
        view
        returns (uint256[] memory tokenIds, NFTData[] memory data)
    {
        uint256 balance = balanceOf(owner);
        tokenIds = new uint256[](balance);
        data = new NFTData[](balance);

        for (uint256 i = 0; i < balance; i++) {
            uint256 tokenId = tokenOfOwnerByIndex(owner, i);
            tokenIds[i] = tokenId;
            data[i] = nftData[tokenId];
        }
    }

    function totalMinted() external view returns (uint256) {
        return _nextTokenId - 1;
    }

    function tokenURI(uint256 tokenId) public view override returns (string memory) {
        _requireOwned(tokenId);

        string memory base = baseURI;
        if (bytes(base).length == 0) {
            return "";
        }

        return string.concat(base, tokenId.toString());
    }

    // =========================================================================
    // Required Overrides
    // =========================================================================

    function _update(address to, uint256 tokenId, address auth)
        internal
        override(ERC721, ERC721Enumerable)
        returns (address)
    {
        return super._update(to, tokenId, auth);
    }

    function _increaseBalance(address account, uint128 value)
        internal
        override(ERC721, ERC721Enumerable)
    {
        super._increaseBalance(account, value);
    }

    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC721Enumerable)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}

interface IFracksToken {
    function mintForNFT(address to, uint256 amount) external;
}
