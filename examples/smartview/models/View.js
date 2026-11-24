/**File: models/View.js
 * Model for a saved user query over an entity.
 */
import store from './store.js';
import Entity from './Entity.js';
import User from './User.js';

const View = store.entity('View', model => {
  model.source('view_t');
  model.label('name');

  model.string('name');
  model.string('description');
  // private, shared or public
  model.string('visibility');
  // JSON text with the filter definition
  model.string('filters');
  // JSON text with sorting and grouping
  model.string('sorting');
  model.string('grouping');

  model.objectLink(User, 'owner').source('owner_id');
  model.objectLink(Entity, 'entity').source('entity_id');
});

export default View;
