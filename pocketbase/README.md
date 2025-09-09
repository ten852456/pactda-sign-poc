# PocketBase Backend for DocuSign POC

This directory contains the complete PocketBase backend implementation for the decentralized document signing platform.

## Quick Start

### Development
```bash
# Windows
start-dev.bat

# Linux/Mac  
./pocketbase serve --http="0.0.0.0:8090" --dev
```

### Production
```bash
# Windows
start-prod.bat

# Linux/Mac
./pocketbase serve --http="0.0.0.0:8090"
```

## Directory Structure

```
pocketbase/
├── pocketbase.exe          # PocketBase executable (Windows)
├── pb_data/                # Database and storage data
├── pb_migrations/          # Database migrations
├── pb_hooks/               # Custom server hooks
├── start-dev.bat           # Development startup script
├── start-prod.bat          # Production startup script
├── .env                    # Environment configuration
└── README.md               # This file
```

## Environment Configuration

Update `.env` file with your specific configuration:
- Set `CONTRACT_ADDRESS` from your deployed smart contract
- Configure `MONAD_RPC_URL` for blockchain access
- Update `CORS_ORIGINS` for your frontend domain

## Admin Interface

Access the PocketBase admin interface at:
- **Development**: http://localhost:8090/_/
- **Production**: http://localhost:8090/_/

## Collections

### documents
- File uploads with PDF validation
- Creator tracking with wallet addresses
- Document status management
- Blockchain integration fields

### signature_fields  
- PDF coordinate positioning
- Page-based field placement
- Signer assignment and tracking
- Completion status monitoring

### signatures
- Blockchain transaction recording
- Timestamp verification
- Signer authentication
- Document completion tracking

## API Endpoints

### Standard REST API
- `GET/POST /api/collections/documents/records`
- `GET/POST /api/collections/signature_fields/records`
- `GET/POST /api/collections/signatures/records`

### Custom Blockchain API
- `POST /api/custom/blockchain/create-document`
- `POST /api/custom/blockchain/submit-signature`
- `GET /api/custom/blockchain/verify/:documentId`

## Real-time Updates

WebSocket subscriptions available for:
- Document status changes
- Signature field updates  
- New signatures added
- Document completion events

## Security Features

- PDF file validation (5MB max)
- CORS protection
- Rate limiting
- Input sanitization
- SQL injection prevention
- Wallet address validation

## Integration

Frontend integration via `NEXT_PUBLIC_USE_MOCK_DATA=false` environment variable.