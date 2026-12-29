// /api/api/v1/* alias: the AiAgent library hardcodes a double /api/api.
// Same handler as /api/v1, so the same billing applies.
export { GET, POST, PUT, PATCH, DELETE } from '../../../v1/[[...path]]/route';
