# PocketBase Backend Deployment Guide

This guide covers deploying the DocuSign POC PocketBase backend for development, staging, and production environments.

## Quick Start

### Development Setup
```bash
# 1. Navigate to pocketbase directory
cd pocketbase

# 2. Install Node.js dependencies (for testing)
npm install

# 3. Start PocketBase in development mode
start-dev.bat  # Windows
# OR
./pocketbase serve --http="0.0.0.0:8090" --dev  # Linux/Mac

# 4. Run validation tests
npm test

# 5. Configure environment variables in .env
# Update CONTRACT_ADDRESS and MONAD_RPC_URL

# 6. Access admin UI at http://localhost:8090/_/
```

### Production Setup
```bash
# 1. Configure production environment
cp .env .env.production
# Update .env.production with production values

# 2. Start in production mode
start-prod.bat  # Windows
# OR
./pocketbase serve --http="0.0.0.0:8090"  # Linux/Mac

# 3. Set up reverse proxy (nginx/apache)
# 4. Configure SSL certificates
# 5. Set up monitoring and logging
```

## Environment Configuration

### Required Environment Variables

```bash
# Blockchain Configuration
MONAD_RPC_URL=https://testnet1.monad.xyz
MONAD_CHAIN_ID=41454
CONTRACT_ADDRESS=0xYourDeployedContractAddress
PRIVATE_KEY=YourPrivateKeyForBlockchainOperations

# Security Configuration
JWT_SECRET=your-super-secret-jwt-key-minimum-32-characters
DB_ENCRYPTION_KEY=your-32-character-database-encryption-key
CORS_ORIGINS=http://localhost:3000,https://your-frontend-domain.com

# File Upload Configuration
MAX_FILE_SIZE=5242880
ALLOWED_FILE_TYPES=application/pdf

# Logging Configuration
LOG_LEVEL=info
LOG_FILE=logs/pocketbase.log
```

### Optional Configuration

```bash
# Rate Limiting
RATE_LIMIT_REQUESTS_PER_MINUTE=100
RATE_LIMIT_FILE_UPLOADS_PER_HOUR=10

# Circuit Breaker Configuration
CIRCUIT_BREAKER_THRESHOLD_BLOCKCHAIN=3
CIRCUIT_BREAKER_THRESHOLD_DATABASE=10
CIRCUIT_BREAKER_RESET_TIME=60000

# Storage Configuration
STORAGE_CLEANUP_INTERVAL=86400000
STORAGE_MAX_RETENTION_DAYS=30
```

## Database Setup and Migrations

### Initial Setup
```bash
# PocketBase will automatically run migrations on first startup
# Migrations are located in pb_migrations/

# Check migration status
GET http://localhost:8090/api/admin/collections

# Manual migration (if needed)
# Access admin UI -> Collections -> Import/Export
```

### Backup and Restore
```bash
# Backup database
cp pb_data/data.db backups/data_$(date +%Y%m%d_%H%M%S).db

# Backup entire data directory
tar -czf backups/pb_data_$(date +%Y%m%d_%H%M%S).tar.gz pb_data/

# Restore from backup
# 1. Stop PocketBase
# 2. Replace pb_data/data.db with backup
# 3. Restart PocketBase
```

## Production Deployment Options

### 1. VPS/Dedicated Server

```bash
# Install dependencies
sudo apt update
sudo apt install -y nginx certbot python3-certbot-nginx

# Create system user
sudo useradd -m -s /bin/bash pocketbase
sudo su - pocketbase

# Download and setup PocketBase
wget https://github.com/pocketbase/pocketbase/releases/download/v0.22.20/pocketbase_0.22.20_linux_amd64.zip
unzip pocketbase_0.22.20_linux_amd64.zip
chmod +x pocketbase

# Create systemd service
sudo tee /etc/systemd/system/pocketbase.service << EOF
[Unit]
Description=PocketBase DocuSign Backend
After=network.target

[Service]
Type=simple
User=pocketbase
Group=pocketbase
WorkingDirectory=/home/pocketbase
ExecStart=/home/pocketbase/pocketbase serve --http="127.0.0.1:8090"
Restart=on-failure
RestartSec=5
StandardOutput=append:/var/log/pocketbase.log
StandardError=append:/var/log/pocketbase.log

[Install]
WantedBy=multi-user.target
EOF

# Enable and start service
sudo systemctl daemon-reload
sudo systemctl enable pocketbase
sudo systemctl start pocketbase
```

### 2. Docker Deployment

```dockerfile
# Dockerfile
FROM alpine:latest

RUN apk add --no-cache \
    ca-certificates \
    curl \
    unzip

WORKDIR /app

# Download PocketBase
RUN curl -L https://github.com/pocketbase/pocketbase/releases/download/v0.22.20/pocketbase_0.22.20_linux_amd64.zip -o pocketbase.zip \
    && unzip pocketbase.zip \
    && chmod +x pocketbase \
    && rm pocketbase.zip

# Copy configuration files
COPY pb_hooks/ ./pb_hooks/
COPY pb_migrations/ ./pb_migrations/
COPY .env ./

# Create data directory
RUN mkdir -p pb_data

EXPOSE 8090

CMD ["./pocketbase", "serve", "--http=0.0.0.0:8090"]
```

```yaml
# docker-compose.yml
version: '3.8'

services:
  pocketbase:
    build: .
    ports:
      - "8090:8090"
    volumes:
      - ./pb_data:/app/pb_data
      - ./logs:/app/logs
    environment:
      - MONAD_RPC_URL=${MONAD_RPC_URL}
      - CONTRACT_ADDRESS=${CONTRACT_ADDRESS}
      - PRIVATE_KEY=${PRIVATE_KEY}
    restart: unless-stopped
    
  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - pocketbase
    restart: unless-stopped
```

### 3. Cloud Platform Deployment

#### Railway
```bash
# Install Railway CLI
npm install -g @railway/cli

# Login and deploy
railway login
railway init
railway up
```

#### Render
```bash
# Create render.yaml
services:
  - type: web
    name: pocketbase-backend
    env: docker
    dockerfilePath: ./Dockerfile
    plan: starter
    envVars:
      - key: MONAD_RPC_URL
        value: https://testnet1.monad.xyz
      - key: CONTRACT_ADDRESS
        sync: false
```

#### DigitalOcean App Platform
```yaml
# .do/app.yaml
name: pocketbase-docusign
services:
- name: pocketbase
  source_dir: /
  github:
    repo: your-username/pactda-sign-poc
    branch: main
  run_command: ./pocketbase serve --http=0.0.0.0:8090
  environment_slug: ubuntu-18
  instance_count: 1
  instance_size_slug: basic-xxs
  routes:
  - path: /
  envs:
  - key: MONAD_RPC_URL
    value: https://testnet1.monad.xyz
  - key: CONTRACT_ADDRESS
    value: YOUR_CONTRACT_ADDRESS
```

## Nginx Configuration

```nginx
# /etc/nginx/sites-available/pocketbase
server {
    listen 80;
    server_name api.your-domain.com;

    # Redirect HTTP to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name api.your-domain.com;

    # SSL Configuration
    ssl_certificate /etc/letsencrypt/live/api.your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api.your-domain.com/privkey.pem;
    
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512:ECDHE-RSA-AES256-GCM-SHA384:DHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers off;
    ssl_session_cache shared:SSL:10m;

    # Security Headers
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;

    # File Upload Limits
    client_max_body_size 10M;

    # Proxy to PocketBase
    location / {
        proxy_pass http://127.0.0.1:8090;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        # WebSocket support for real-time features
        proxy_set_header Connection "upgrade";
        proxy_read_timeout 86400;
    }

    # Static file caching
    location /api/files/ {
        proxy_pass http://127.0.0.1:8090;
        proxy_cache_valid 200 1h;
        add_header Cache-Control "public, max-age=3600";
    }
}
```

## Monitoring and Logging

### Health Checks
```bash
# Add to monitoring system (Uptime Robot, Pingdom, etc.)
curl -f http://localhost:8090/api/health || exit 1

# Advanced health check script
#!/bin/bash
HEALTH_URL="http://localhost:8090/api/health"
RESPONSE=$(curl -s "$HEALTH_URL")
STATUS=$(echo "$RESPONSE" | grep -o '"status":"[^"]*"' | cut -d'"' -f4)

if [ "$STATUS" != "healthy" ]; then
    echo "PocketBase health check failed: $RESPONSE"
    exit 1
fi

echo "PocketBase is healthy"
```

### Log Management
```bash
# Rotate logs with logrotate
sudo tee /etc/logrotate.d/pocketbase << EOF
/var/log/pocketbase.log {
    daily
    rotate 30
    compress
    delaycompress
    missingok
    create 644 pocketbase pocketbase
    postrotate
        systemctl reload pocketbase
    endscript
}
EOF
```

### Monitoring Endpoints
- Health: `GET /api/health`
- Storage Stats: `GET /api/storage/stats`
- Error Tracking: `GET /api/admin/errors/failed-operations`
- Circuit Breakers: `GET /api/admin/errors/circuit-breakers`
- Real-time Sessions: `GET /api/realtime/analytics/active-sessions`

## Security Hardwall

### Database Security
```bash
# Set proper file permissions
chmod 600 pb_data/data.db
chmod 700 pb_data/

# Enable database encryption (in production)
# Set DB_ENCRYPTION_KEY in environment
```

### Network Security
```bash
# Firewall rules (UFW)
sudo ufw allow ssh
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw deny 8090/tcp  # Block direct access
sudo ufw enable
```

### Application Security
- JWT tokens for authentication
- Rate limiting enabled
- Input validation and sanitization
- File upload restrictions
- CORS properly configured
- SQL injection prevention
- XSS protection headers

## Performance Optimization

### Database Optimization
```sql
-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_documents_creator_status ON documents(creator, status);
CREATE INDEX IF NOT EXISTS idx_signatures_document_timestamp ON signatures(documentId, timestamp);
```

### Caching Strategy
- Static file caching (nginx)
- API response caching for read-only endpoints
- CDN for file downloads in production

### Scaling Considerations
- Database connection pooling
- File storage scaling (S3, CloudFlare R2)
- Load balancing for high availability
- Horizontal scaling with read replicas

## Troubleshooting

### Common Issues

1. **Database Locked Error**
   ```bash
   # Stop all PocketBase instances
   sudo systemctl stop pocketbase
   # Check for stuck processes
   ps aux | grep pocketbase
   # Restart
   sudo systemctl start pocketbase
   ```

2. **File Upload Failures**
   ```bash
   # Check disk space
   df -h
   # Check permissions
   ls -la pb_data/
   # Check file size limits in nginx
   ```

3. **Blockchain Connection Issues**
   ```bash
   # Test RPC connectivity
   curl -X POST -H "Content-Type: application/json" \
        -d '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}' \
        $MONAD_RPC_URL
   ```

4. **Memory Issues**
   ```bash
   # Monitor memory usage
   htop
   # Check PocketBase logs
   journalctl -u pocketbase -f
   ```

### Debug Mode
```bash
# Start with debug logging
./pocketbase serve --http="0.0.0.0:8090" --dev --debug

# Check specific logs
tail -f /var/log/pocketbase.log | grep ERROR
```

## Integration Testing

```bash
# Frontend integration test
NEXT_PUBLIC_USE_MOCK_DATA=false npm run test

# Backend API test
npm run test

# End-to-end test
npm run test:e2e
```

## Backup Strategy

### Automated Backups
```bash
#!/bin/bash
# backup-pocketbase.sh
BACKUP_DIR="/backups/pocketbase"
DATE=$(date +%Y%m%d_%H%M%S)

mkdir -p "$BACKUP_DIR"

# Backup database
cp pb_data/data.db "$BACKUP_DIR/data_$DATE.db"

# Backup file storage
tar -czf "$BACKUP_DIR/files_$DATE.tar.gz" pb_data/storage/

# Cleanup old backups (keep 30 days)
find "$BACKUP_DIR" -name "*.db" -mtime +30 -delete
find "$BACKUP_DIR" -name "*.tar.gz" -mtime +30 -delete

echo "Backup completed: $DATE"
```

Add to crontab:
```bash
# Daily backup at 2 AM
0 2 * * * /home/pocketbase/backup-pocketbase.sh
```

Your PocketBase backend is now ready for production deployment! 🚀