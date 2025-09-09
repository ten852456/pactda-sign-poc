/// <reference path="../pb_data/types.d.ts" />

/**
 * MIGRATION: FIX_signature_fields_rules
 * TYPE: UPDATE - Fixing collection rules
 * DOMAIN: signatures - Signature functionality
 * PURPOSE: Fix signature_fields collection rules to work with wallet-based authentication
 * ISSUE: Original rules expected PocketBase auth but we use wallet-based auth
 * SOLUTION: Allow creation based on valid document reference and proper field validation
 */
migrate((db) => {
  const dao = Dao(db)
  const collection = dao.findCollectionByNameOrId("signature_fields")

  collection.listRule = "documentId != ''"
  collection.viewRule = "documentId != ''"
  collection.createRule = "documentId != '' && pageNumber > 0 && x >= 0 && y >= 0 && width >= 30 && height >= 20"
  collection.updateRule = "signed = false || (signerAddress != '' && signatureText != '')"
  collection.deleteRule = ""

  return dao.saveCollection(collection)
}, (db) => {
  const dao = Dao(db)
  const collection = dao.findCollectionByNameOrId("signature_fields")

  collection.listRule = "@request.auth.id != ''"
  collection.viewRule = "@request.auth.id != ''"
  collection.createRule = "@request.auth.id != ''"
  collection.updateRule = "@request.auth.id != '' && (documentId.creator = @request.auth.id || signerAddress = @request.auth.id)"
  collection.deleteRule = "@request.auth.id != '' && documentId.creator = @request.auth.id"

  return dao.saveCollection(collection)
})