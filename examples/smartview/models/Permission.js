/**File: models/Permission.js
 * Model for a capability to perform a specific task, for example view.share or data.export.
 */
import store from './store.js';
import Entity from './Entity.js';

const Permission = store.entity('Permission', model => {
  model.source('permission_t');
  model.label('code');

  // unique name used by the service and MCP tools, for example data.read
  model.string('code');
  model.string('description');

  // optional: limits the permission to one entity
  model.objectLink(Entity, 'entity').source('entity_id');
});

export default Permission;
