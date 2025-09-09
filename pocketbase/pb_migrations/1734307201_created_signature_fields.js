/// <reference path="../pb_data/types.d.ts" />

/**
 * MIGRATION: CREATE_signatures_fields_collection_schema
 * TYPE: CREATE - Creating new collection
 * DOMAIN: signatures - Signature functionality
 * PURPOSE: Creates signature_fields collection for PDF signature placement coordinates
 * FIELDS: documentId, pageNumber, x, y, width, height, required, signed, signerAddress, signatureText
 */
migrate((db) => {
  const collection = new Collection({
    "id": "signature_fields",
    "created": "2024-12-16 01:00:01.000Z",
    "updated": "2024-12-16 01:00:01.000Z",
    "name": "signature_fields",
    "type": "base",
    "system": false,
    "schema": [
      {
        "system": false,
        "id": "documentId",
        "name": "documentId",
        "type": "relation",
        "required": true,
        "presentable": false,
        "unique": false,
        "options": {
          "collectionId": "documents",
          "cascadeDelete": true,
          "minSelect": null,
          "maxSelect": 1,
          "displayFields": ["title"]
        }
      },
      {
        "system": false,
        "id": "pageNumber",
        "name": "pageNumber",
        "type": "number",
        "required": true,
        "presentable": false,
        "unique": false,
        "options": {
          "min": 1,
          "max": null,
          "noDecimal": true
        }
      },
      {
        "system": false,
        "id": "x",
        "name": "x",
        "type": "number",
        "required": true,
        "presentable": false,
        "unique": false,
        "options": {
          "min": 0,
          "max": null,
          "noDecimal": false
        }
      },
      {
        "system": false,
        "id": "y",
        "name": "y",
        "type": "number",
        "required": true,
        "presentable": false,
        "unique": false,
        "options": {
          "min": 0,
          "max": null,
          "noDecimal": false
        }
      },
      {
        "system": false,
        "id": "width",
        "name": "width",
        "type": "number",
        "required": true,
        "presentable": false,
        "unique": false,
        "options": {
          "min": 30,
          "max": 400,
          "noDecimal": false
        }
      },
      {
        "system": false,
        "id": "height",
        "name": "height",
        "type": "number",
        "required": true,
        "presentable": false,
        "unique": false,
        "options": {
          "min": 20,
          "max": 100,
          "noDecimal": false
        }
      },
      {
        "system": false,
        "id": "signerEmail",
        "name": "signerEmail",
        "type": "email",
        "required": false,
        "presentable": false,
        "unique": false,
        "options": {
          "exceptDomains": [],
          "onlyDomains": []
        }
      },
      {
        "system": false,
        "id": "signerAddress",
        "name": "signerAddress",
        "type": "text",
        "required": false,
        "presentable": false,
        "unique": false,
        "options": {
          "min": null,
          "max": 42,
          "pattern": "^0x[a-fA-F0-9]{40}$"
        }
      },
      {
        "system": false,
        "id": "required",
        "name": "required",
        "type": "bool",
        "required": false,
        "presentable": false,
        "unique": false,
        "options": {}
      },
      {
        "system": false,
        "id": "signed",
        "name": "signed",
        "type": "bool",
        "required": false,
        "presentable": false,
        "unique": false,
        "options": {}
      },
      {
        "system": false,
        "id": "signedAt",
        "name": "signedAt",
        "type": "date",
        "required": false,
        "presentable": false,
        "unique": false,
        "options": {
          "min": "",
          "max": ""
        }
      },
      {
        "system": false,
        "id": "signatureText",
        "name": "signatureText",
        "type": "text",
        "required": false,
        "presentable": false,
        "unique": false,
        "options": {
          "min": null,
          "max": 500,
          "pattern": ""
        }
      }
    ],
    "indexes": [
      "CREATE INDEX `idx_signature_fields_document` ON `signature_fields` (`documentId`)",
      "CREATE INDEX `idx_signature_fields_page` ON `signature_fields` (`pageNumber`)",
      "CREATE INDEX `idx_signature_fields_signer` ON `signature_fields` (`signerAddress`)",
      "CREATE INDEX `idx_signature_fields_signed` ON `signature_fields` (`signed`)"
    ],
    "listRule": "@request.auth.id != ''",
    "viewRule": "@request.auth.id != ''",
    "createRule": "@request.auth.id != ''",
    "updateRule": "@request.auth.id != '' && (documentId.creator = @request.auth.id || signerAddress = @request.auth.id)",
    "deleteRule": "@request.auth.id != '' && documentId.creator = @request.auth.id",
    "options": {}
  })

  return Dao(db).saveCollection(collection)
}, (db) => {
  return Dao(db).deleteCollection("signature_fields")
})