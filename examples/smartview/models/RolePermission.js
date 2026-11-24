/**File: models/RolePermission.js
 * Junction model for the many-to-many relation between Role and Permission.
 */
import store from './store.js';
import Role from './Role.js';
import Permission from './Permission.js';

const RolePermission = store.entity('RolePermission', model => {
  model.source('role_permission_t');

  model.objectLink(Role, 'role').source('role_id');
  model.objectLink(Permission, 'permission').source('permission_id');
});

export default RolePermission;
