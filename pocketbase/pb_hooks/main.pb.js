/// <reference path="../pb_data/types.d.ts" />

// PocketBase hooks for document upload functionality

const MAIN_MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB
const MAIN_ALLOWED_MIME_TYPES = ['application/pdf']

// Documents collection hooks
onModelBeforeCreate((e) => {
  if (e.model.tableName() !== 'documents') return
  
  
  const fileField = e.model.get('file')
  if (!fileField) {
    throw new BadRequestError('File is required')
  }
  
  const originalFilename = e.model.get('filename')
  if (originalFilename) {
    e.model.set('originalFilename', originalFilename)
  }
  
  const now = new Date()
  const timestamp = now.getFullYear() + 
    String(now.getMonth() + 1).padStart(2, '0') + 
    String(now.getDate()).padStart(2, '0') + '_' +
    String(now.getHours()).padStart(2, '0') + 
    String(now.getMinutes()).padStart(2, '0') + 
    String(now.getSeconds()).padStart(2, '0')
  
  const creator = e.model.get('creator')
  const creatorShort = creator ? creator.substring(2, 8) : 'unknown'
  
  const originalBase = originalFilename ? 
    originalFilename.replace(/\.pdf$/i, '').replace(/[^a-zA-Z0-9_-]/g, '_') : 
    'document'
  
  const newFilename = `doc_${timestamp}_${creatorShort}_${originalBase}.pdf`
  e.model.set('filename', newFilename)
  
  e.model.set('status', 'draft')
  e.model.set('signerCount', 0)
  e.model.set('isComplete', false)
  
}, 'documents')

onModelAfterCreate((e) => {
  if (e.model.tableName() !== 'documents') return
  
}, 'documents')

// Signature Fields collection hooks
onModelBeforeCreate((e) => {
  if (e.model.tableName() !== 'signature_fields') return
  
  
  e.model.set('required', true)
  e.model.set('signed', false)
}, 'signature_fields')

// Signatures collection hooks
onModelBeforeCreate((e) => {
  if (e.model.tableName() !== 'signatures') return
  
  
  // Basic validation
  const fieldId = e.model.get('fieldId')
  const signerAddress = e.model.get('signerAddress')
  const signatureText = e.model.get('signatureText')
  
  if (!fieldId) {
    throw new BadRequestError('Field ID is required')
  }
  
  if (!signatureText || signatureText.trim().length === 0) {
    throw new BadRequestError('Signature text is required')
  }
  
  e.model.set('timestamp', new Date().toISOString())
  
}, 'signatures')

onModelAfterCreate((e) => {
  if (e.model.tableName() !== 'signatures') return
  
}, 'signatures')

// API endpoints
routerAdd('GET', '/api/documents/:id', (c) => {
  try {
    const documentId = c.pathParam('id')
    
    if (!documentId) {
      return c.json(400, {
        success: false,
        error: 'Document ID is required'
      })
    }
    
    const document = $app.dao().findRecordById('documents', documentId)
    
    if (!document) {
      return c.json(404, {
        success: false,
        error: 'Document not found'
      })
    }
    
    return c.json(200, {
      success: true,
      data: {
        id: document.getId(),
        title: document.get('title'),
        filename: document.get('filename'),
        status: document.get('status'),
        creator: document.get('creator'),
        createdAt: document.get('created'),
        updatedAt: document.get('updated')
      }
    })
    
  } catch (error) {
    return c.json(500, {
      success: false,
      error: error.message || 'Internal server error'
    })
  }
})

// Health check endpoint
routerAdd('GET', '/api/health', (c) => {
  return c.json(200, {
    success: true,
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '1.0.0-simple'
  })
})

// Wallet-based authentication endpoint
routerAdd('POST', '/api/auth/wallet', (c) => {
  try {
    const data = $apis.requestInfo(c).data
    const walletAddress = data.walletAddress
    const signature = data.signature
    const message = data.message

    if (!walletAddress || !walletAddress.match(/^0x[a-fA-F0-9]{40}$/)) {
      return c.json(400, {
        success: false,
        error: 'Valid wallet address is required'
      })
    }

    // In production, you'd want to verify the signature
    let user
    try {
      user = $app.dao().findAuthRecordByEmail('users', walletAddress)
    } catch (error) {
      const collection = $app.dao().findCollectionByNameOrId('users')
      const record = new Record(collection)
      
      record.set('walletAddress', walletAddress)
      record.set('email', `${walletAddress.toLowerCase()}@wallet.local`) // Dummy email for auth
      record.set('password', walletAddress) // Use wallet address as password for simplicity
      record.set('passwordConfirm', walletAddress)
      record.set('verified', true)
      
      $app.dao().saveRecord(record)
      user = record
    }

    // Generate auth token
    const token = $security.createJWT({
      'id': user.getId(),
      'type': 'authRecord',
      'collectionId': user.collection().getId(),
    }, (user.tokenKey() + $app.settings().recordAuthToken.secret))

    return c.json(200, {
      success: true,
      token: token,
      record: {
        id: user.getId(),
        walletAddress: user.get('walletAddress'),
        created: user.get('created'),
        updated: user.get('updated')
      }
    })

  } catch (error) {
    return c.json(500, {
      success: false,
      error: error.message || 'Authentication failed'
    })
  }
})

// Collection rules initialization
onAfterBootstrap((e) => {
  
  try {
    const dao = $app.dao()
    const documentsCollection = dao.findCollectionByNameOrId('documents')
    
    documentsCollection.listRule = 'creator != "" || status = "pending"'
    documentsCollection.viewRule = 'creator != "" || status = "pending"'
    documentsCollection.createRule = 'creator != ""'
    documentsCollection.updateRule = 'creator != ""'
    documentsCollection.deleteRule = 'creator != ""'
    
    dao.saveCollection(documentsCollection)
    
  } catch (error) {
  }
})

