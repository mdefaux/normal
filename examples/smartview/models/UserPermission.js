/**File: models/UserPermission.js
 * Junction model for the many-to-many relation between User and Permission.
 */
import store from './store.js';
import User from './User.js';
import Permission from './Permission.js';

const UserPermission = store.entity('UserPermission', model => {
  model.source('user_permission_t');

  model.objectLink(User, 'user').source('user_id');
  model.objectLink(Permission, 'permission').source('permission_id');
});

export default UserPermission;
