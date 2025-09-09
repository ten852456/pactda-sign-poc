/// <reference path="../pb_data/types.d.ts" />
migrate((db) => {
  const collection = new Collection({
    "id": "signatures",
    "created": "2024-12-16 01:00:02.000Z",
    "updated": "2024-12-16 01:00:02.000Z",
    "name": "signatures",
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
        "id": "fieldId",
        "name": "fieldId",
        "type": "relation",
        "required": true,
        "presentable": false,
        "unique": false,
        "options": {
          "collectionId": "signature_fields",
          "cascadeDelete": true,
          "minSelect": null,
          "maxSelect": 1,
          "displayFields": ["signerAddress"]
        }
      },
      {
        "system": false,
        "id": "signerAddress",
        "name": "signerAddress",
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
        "id": "signatureText",
        "name": "signatureText",
        "type": "text",
        "required": true,
        "presentable": false,
        "unique": false,
        "options": {
          "min": 1,
          "max": 500,
          "pattern": ""
        }
      },
      {
        "system": false,
        "id": "timestamp",
        "name": "timestamp",
        "type": "date",
        "required": true,
        "presentable": false,
        "unique": false,
        "options": {
          "min": "",
          "max": ""
        }
      },
      {
        "system": false,
        "id": "blockchainTxHash",
        "name": "blockchainTxHash",
        "type": "text",
        "required": false,
        "presentable": false,
        "unique": false,
        "options": {
          "min": null,
          "max": 66,
          "pattern": "^0x[a-fA-F0-9]{64}$"
        }
      }
    ],
    "indexes": [
      "CREATE INDEX `idx_signatures_document` ON `signatures` (`documentId`)",
      "CREATE INDEX `idx_signatures_field` ON `signatures` (`fieldId`)",
      "CREATE INDEX `idx_signatures_signer` ON `signatures` (`signerAddress`)",
      "CREATE INDEX `idx_signatures_timestamp` ON `signatures` (`timestamp`)",
      "CREATE UNIQUE INDEX `idx_signatures_unique_field` ON `signatures` (`fieldId`)"
    ],
    "listRule": "@request.auth.id != ''",
    "viewRule": "@request.auth.id != ''",
    "createRule": "@request.auth.id != '' && signerAddress = @request.auth.id",
    "updateRule": "@request.auth.id != '' && signerAddress = @request.auth.id",
    "deleteRule": "@request.auth.id != '' && signerAddress = @request.auth.id",
    "options": {}
  })

  return Dao(db).saveCollection(collection)
}, (db) => {
  return Dao(db).deleteCollection("signatures")
})