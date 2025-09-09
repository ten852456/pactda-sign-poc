// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/**
 * @title DocumentSigner
 * @dev A secure smart contract for decentralized document signing on Monad blockchain
 * @notice This contract allows users to create documents, collect signatures, and verify document integrity
 * @author Smart Contract Architect
 */
contract DocumentSigner {
    /*//////////////////////////////////////////////////////////////
                                ERRORS
    //////////////////////////////////////////////////////////////*/
    
    error InvalidDocumentHash();
    error DocumentNotFound();
    error DocumentAlreadySigned();
    error DocumentNotComplete();
    error UnauthorizedAccess();
    error InvalidSignerAddress();
    error DocumentHashMismatch();
    error ZeroAddress();
    
    /*//////////////////////////////////////////////////////////////
                                EVENTS
    //////////////////////////////////////////////////////////////*/
    
    /// @notice Emitted when a new document is created
    /// @param documentId The unique identifier for the document
    /// @param creator The address of the document creator
    /// @param documentHash The hash of the document content
    event DocumentCreated(
        uint256 indexed documentId,
        address indexed creator,
        bytes32 indexed documentHash
    );
    
    /// @notice Emitted when a document is signed
    /// @param documentId The unique identifier for the document
    /// @param signer The address of the signer
    /// @param timestamp The timestamp when the signature was made
    event DocumentSigned(
        uint256 indexed documentId,
        address indexed signer,
        uint256 timestamp
    );
    
    /// @notice Emitted when a document is marked as complete
    /// @param documentId The unique identifier for the document
    /// @param completedBy The address that marked the document as complete
    event DocumentCompleted(
        uint256 indexed documentId,
        address indexed completedBy
    );
    
    /*//////////////////////////////////////////////////////////////
                            STATE VARIABLES
    //////////////////////////////////////////////////////////////*/
    
    /// @notice Structure representing a document
    struct Document {
        bytes32 documentHash;    // Hash of the document content
        address creator;         // Address of the document creator
        uint256 createdAt;      // Timestamp when document was created
        bool isComplete;        // Whether the document signing is complete
        uint256 signerCount;    // Number of signers for this document
    }
    
    /// @notice Counter for generating unique document IDs
    uint256 private _documentIdCounter;
    
    /// @notice Mapping from document ID to Document struct
    mapping(uint256 => Document) public documents;
    
    /// @notice Mapping to track if an address has signed a specific document
    /// @dev documentId => signer address => has signed
    mapping(uint256 => mapping(address => bool)) public hasSigned;
    
    /// @notice Mapping to track all signers of a document
    /// @dev documentId => array of signer addresses
    mapping(uint256 => address[]) public documentSigners;
    
    /// @notice Mapping to track signature timestamps
    /// @dev documentId => signer address => timestamp
    mapping(uint256 => mapping(address => uint256)) public signatureTimestamps;
    
    /*//////////////////////////////////////////////////////////////
                                MODIFIERS
    //////////////////////////////////////////////////////////////*/
    
    /// @notice Ensures the document exists
    /// @param documentId The ID of the document to check
    modifier documentExists(uint256 documentId) {
        if (documentId == 0 || documentId > _documentIdCounter) {
            revert DocumentNotFound();
        }
        _;
    }
    
    /// @notice Ensures only the document creator can perform the action
    /// @param documentId The ID of the document
    modifier onlyCreator(uint256 documentId) {
        if (documents[documentId].creator != msg.sender) {
            revert UnauthorizedAccess();
        }
        _;
    }
    
    /// @notice Prevents actions on completed documents
    /// @param documentId The ID of the document
    modifier notCompleted(uint256 documentId) {
        if (documents[documentId].isComplete) {
            revert DocumentNotComplete();
        }
        _;
    }
    
    /*//////////////////////////////////////////////////////////////
                            CONSTRUCTOR
    //////////////////////////////////////////////////////////////*/
    
    /// @notice Initializes the contract
    /// @dev Sets the initial document counter to 0
    constructor() {
        _documentIdCounter = 0;
    }
    
    /*//////////////////////////////////////////////////////////////
                        EXTERNAL FUNCTIONS
    //////////////////////////////////////////////////////////////*/
    
    /**
     * @notice Creates a new document with the given hash
     * @param _documentHash The hash of the document content
     * @return documentId The unique identifier for the created document
     * @dev Reverts if documentHash is zero
     */
    function createDocument(bytes32 _documentHash) external returns (uint256 documentId) {
        if (_documentHash == bytes32(0)) {
            revert InvalidDocumentHash();
        }
        
        // Increment counter to generate new document ID
        documentId = ++_documentIdCounter;
        
        // Store document information
        documents[documentId] = Document({
            documentHash: _documentHash,
            creator: msg.sender,
            createdAt: block.timestamp,
            isComplete: false,
            signerCount: 0
        });
        
        emit DocumentCreated(documentId, msg.sender, _documentHash);
        
        return documentId;
    }
    
    /**
     * @notice Signs a document by recording the signer's address and timestamp
     * @param _documentId The ID of the document to sign
     * @dev Reverts if document doesn't exist, is already completed, or signer has already signed
     */
    function signDocument(uint256 _documentId) 
        external 
        documentExists(_documentId)
        notCompleted(_documentId)
    {
        // Check if the signer has already signed this document
        if (hasSigned[_documentId][msg.sender]) {
            revert DocumentAlreadySigned();
        }
        
        // Record the signature
        hasSigned[_documentId][msg.sender] = true;
        signatureTimestamps[_documentId][msg.sender] = block.timestamp;
        documentSigners[_documentId].push(msg.sender);
        
        // Increment signer count
        documents[_documentId].signerCount++;
        
        emit DocumentSigned(_documentId, msg.sender, block.timestamp);
    }
    
    /**
     * @notice Marks a document as complete (only callable by document creator)
     * @param _documentId The ID of the document to mark as complete
     * @dev Only the document creator can mark a document as complete
     */
    function completeDocument(uint256 _documentId) 
        external 
        documentExists(_documentId)
        onlyCreator(_documentId)
        notCompleted(_documentId)
    {
        documents[_documentId].isComplete = true;
        emit DocumentCompleted(_documentId, msg.sender);
    }
    
    /**
     * @notice Verifies document integrity by comparing current hash with stored hash
     * @param _documentId The ID of the document to verify
     * @param _currentHash The current hash of the document to verify against
     * @return isValid Whether the document hash matches the stored hash
     * @dev Returns false if hashes don't match or document doesn't exist
     */
    function verifyDocument(uint256 _documentId, bytes32 _currentHash) 
        external 
        view 
        documentExists(_documentId)
        returns (bool isValid) 
    {
        if (_currentHash == bytes32(0)) {
            revert InvalidDocumentHash();
        }
        
        return documents[_documentId].documentHash == _currentHash;
    }
    
    /*//////////////////////////////////////////////////////////////
                            VIEW FUNCTIONS
    //////////////////////////////////////////////////////////////*/
    
    /**
     * @notice Gets detailed information about a document
     * @param _documentId The ID of the document
     * @return document The complete document information
     */
    function getDocument(uint256 _documentId) 
        external 
        view 
        documentExists(_documentId)
        returns (Document memory document) 
    {
        return documents[_documentId];
    }
    
    /**
     * @notice Gets all signers of a specific document
     * @param _documentId The ID of the document
     * @return signers Array of addresses that have signed the document
     */
    function getDocumentSigners(uint256 _documentId) 
        external 
        view 
        documentExists(_documentId)
        returns (address[] memory signers) 
    {
        return documentSigners[_documentId];
    }
    
    /**
     * @notice Checks if a specific address has signed a document
     * @param _documentId The ID of the document
     * @param _signer The address to check
     * @return signed Whether the address has signed the document
     */
    function hasSignedDocument(uint256 _documentId, address _signer) 
        external 
        view 
        documentExists(_documentId)
        returns (bool signed) 
    {
        if (_signer == address(0)) {
            revert ZeroAddress();
        }
        return hasSigned[_documentId][_signer];
    }
    
    /**
     * @notice Gets the timestamp when a specific address signed a document
     * @param _documentId The ID of the document
     * @param _signer The address of the signer
     * @return timestamp The timestamp when the signature was made (0 if not signed)
     */
    function getSignatureTimestamp(uint256 _documentId, address _signer) 
        external 
        view 
        documentExists(_documentId)
        returns (uint256 timestamp) 
    {
        if (_signer == address(0)) {
            revert ZeroAddress();
        }
        return signatureTimestamps[_documentId][_signer];
    }
    
    /**
     * @notice Gets the current document ID counter
     * @return count The current number of documents created
     */
    function getTotalDocuments() external view returns (uint256 count) {
        return _documentIdCounter;
    }
    
    /**
     * @notice Gets the number of signers for a specific document
     * @param _documentId The ID of the document
     * @return count The number of signers
     */
    function getSignerCount(uint256 _documentId) 
        external 
        view 
        documentExists(_documentId)
        returns (uint256 count) 
    {
        return documents[_documentId].signerCount;
    }
}
