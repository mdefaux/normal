/**File: models/User.js
 * Model for an application user, linked to a Microsoft Entra ID identity.
 */
import store from './store.js';
import Role from './Role.js';

const User = store.entity('User', model => {
  model.source('user_t');
  model.label('email');

  model.string('entraObjectId').source('entra_object_id');
  model.string('tenantId').source('tenant_id');
  model.string('name');
  model.string('email');

  model.objectLink(Role, 'role').source('role_id');
});

export default User;
