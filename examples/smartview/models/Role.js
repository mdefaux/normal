/**File: models/Role.js
 * Model for a named role (for example admin, reader, editor).
 */
import store from './store.js';

const Role = store.entity('Role', model => {
  model.source('role_t');
  model.label('name');

  model.string('name');
  model.string('description');
});

export default Role;
