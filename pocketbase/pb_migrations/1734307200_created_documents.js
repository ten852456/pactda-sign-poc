/// <reference path="../pb_data/types.d.ts" />

/**
 * MIGRATION: CREATE_documents_collection_base_schema
 * TYPE: CREATE - Creating new collection
 * DOMAIN: documents - Document management  
 * PURPOSE: Creates main documents collection with base schema for PDF file uploads
 * FIELDS: title, filename, fileSize, creator, status, file, blockchainDocumentId, documentHash, signerCount, isComplete
 */
migrate((db) => {
  const collection = new Collection({
    "id": "documents",
    "created": "2024-12-16 01:00:00.000Z",
    "updated": "2024-12-16 01:00:00.000Z",
    "name": "documents",
    "type": "base",
    "system": false,
    "schema": [
      {
        "system": false,
        "id": "title",
        "name": "title",
        "type": "text",
        "required": true,
        "presentable": false,
        "unique": false,
        "options": {
          "min": 1,
          "max": 255,
          "pattern": ""
        }
      },
      {
        "system": false,
        "id": "filename",
        "name": "filename",
        "type": "text",
        "required": true,
        "presentable": false,
        "unique": false,
        "options": {
          "min": 1,
          "max": 255,
          "pattern": ""
        }
      },
      {
        "system": false,
        "id": "fileSize",
        "name": "fileSize",
        "type": "number",
        "required": true,
        "presentable": false,
        "unique": false,
        "options": {
          "min": 1,
          "max": 5242880,
          "noDecimal": true
        }
      },
      {
        "system": false,
        "id": "creator",
        "name": "creator",
        "type": "text",
        "required": true,
        "presentable": false,
        "unique": false,
        "options": {
          "min": 42,
          "max": 42,
          "pattern": "^0x[a-fA-F0-9]{40}$"
        }
      },
      {
        "system": false,
        "id": "status",
        "name": "status",
        "type": "select",
        "required": true,
        "presentable": false,
        "unique": false,
        "options": {
          "maxSelect": 1,
          "values": [
            "draft",
            "pending", 
            "completed"
          ]
        }
      },
      {
        "system": false,
        "id": "file",
        "name": "file",
        "type": "file",
        "required": true,
        "presentable": false,
        "unique": false,
        "options": {
          "maxSelect": 1,
          "maxSize": 5242880,
          "mimeTypes": [
            "application/pdf"
          ],
          "thumbs": [],
          "protected": false
        }
      },
      {
        "system": false,
        "id": "blockchainDocumentId",
        "name": "blockchainDocumentId",
        "type": "number",
        "required": false,
        "presentable": false,
        "unique": false,
        "options": {
          "min": null,
          "max": null,
          "noDecimal": true
        }
      },
      {
        "system": false,
        "id": "documentHash",
        "name": "documentHash",
        "type": "text",
        "required": false,
        "presentable": false,
        "unique": false,
        "options": {
          "min": null,
          "max": 66,
          "pattern": "^0x[a-fA-F0-9]{64}$"
        }
      },
      {
        "system": false,
        "id": "signerCount",
        "name": "signerCount",
        "type": "number",
        "required": false,
        "presentable": false,
        "unique": false,
        "options": {
          "min": 0,
          "max": null,
          "noDecimal": true
        }
      },
      {
        "system": false,
        "id": "isComplete",
        "name": "isComplete",
        "type": "bool",
        "required": false,
        "presentable": false,
        "unique": false,
        "options": {}
      }
    ],
    "indexes": [
      "CREATE INDEX `idx_documents_creator` ON `documents` (`creator`)",
      "CREATE INDEX `idx_documents_status` ON `documents` (`status`)",
      "CREATE INDEX `idx_documents_blockchain_id` ON `documents` (`blockchainDocumentId`)"
    ],
    "listRule": "@request.auth.id != '' || status = 'pending'",
    "viewRule": "@request.auth.id != '' || status = 'pending'", 
    "createRule": "@request.auth.id != ''",
    "updateRule": "@request.auth.id != '' && creator = @request.auth.id",
    "deleteRule": "@request.auth.id != '' && creator = @request.auth.id",
    "options": {}
  })

  return Dao(db).saveCollection(collection)
}, (db) => {
  return Dao(db).deleteCollection("documents")
})