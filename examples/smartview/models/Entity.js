/**File: models/Entity.js
 * Model for a data entity (table) exposed by the service.
 */
import store from './store.js';
import DataSource from './DataSource.js';

const Entity = store.entity('Entity', model => {
  model.source('entity_t');
  model.label('name');

  model.string('name');
  model.string('sourceTable').source('source_table');
  model.string('description');
  model.boolean('hidden');

  model.objectLink(DataSource, 'dataSource').source('data_source_id');
});

export default Entity;
