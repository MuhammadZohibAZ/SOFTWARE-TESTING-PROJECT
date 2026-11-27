// =====================================================================
// JSON SCHEMA VALIDATOR (uses the AJV library)
// A JSON schema describes the expected SHAPE of a response:
// which fields exist, their data types and which are required.
// validateSchema() returns { valid, errors } so the test can assert it.
// =====================================================================
import Ajv from 'ajv';

const ajv = new Ajv({ allErrors: true, strict: false });

export function validateSchema(schema, data) {
  const validate = ajv.compile(schema);
  const valid = validate(data);
  return {
    valid,
    errors: valid ? [] : validate.errors.map((e) => `${e.instancePath || '(root)'} ${e.message}`),
  };
}
